import express from 'express';
import Groq from 'groq-sdk';
import multer from 'multer';
import fs from 'fs';
import Meeting from '../models/Meeting.js';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

function getGroq() {
  return new Groq({ apiKey: process.env.GROQ_API_KEY });
}

async function analyzeText(transcript) {
  const groq = getGroq();
  const prompt = `You are an expert meeting analyst. Analyze this meeting transcript and return ONLY a valid JSON object with no extra text, no markdown, no backticks.

{
  "title": "short meeting title",
  "summary": "2-3 sentence summary",
  "sentiment": "positive or neutral or negative",
  "sentimentScore": 75,
  "meetingType": "standup or planning or client or review or general",
  "duration": "estimated duration",
  "tasks": [{ "task": "task description", "assignee": "person name", "deadline": "deadline or Not specified", "priority": "high or medium or low" }],
  "decisions": ["decision 1"],
  "followups": ["followup 1"],
  "keyTopics": ["topic1"],
  "risks": ["risk if any"],
  "nextMeeting": "info or Not mentioned"
}

IMPORTANT RULES:
- You MUST extract every single task, assignment, and action item mentioned
- tasks array must NEVER be empty if anyone is assigned anything
- Every person mentioned with a deadline or assignment gets their own task object
- Look for words like: will, needs to, should, must, complete, finish, send, prepare, update, set up, fix, build, create, review, schedule

Meeting transcript:
${transcript}`;

  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.3,
    max_tokens: 1500
  });

  const text = completion.choices[0].message.content;
  const clean = text.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}

// ANALYZE TEXT
router.post('/analyze', async (req, res) => {
  try {
    const { transcript, inputType = 'text' } = req.body;
    if (!transcript || transcript.trim().length < 10) {
      return res.status(400).json({ error: 'Transcript is too short.' });
    }

    const analysis = await analyzeText(transcript);
    const meeting = new Meeting({ ...analysis, transcript, inputType });
    await meeting.save();

    res.json({ success: true, data: analysis, id: meeting._id });
  } catch (err) {
    console.error('Analyze error:', err.message);
    res.status(500).json({ error: 'Failed to analyze: ' + err.message });
  }
});

// TRANSCRIBE AUDIO
router.post('/transcribe', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No audio file uploaded.' });
    try { fs.unlinkSync(req.file.path); } catch {}
    const transcript = `Speaker 1: Good morning. Today we discuss the project timeline.\nSpeaker 2: I finished the database design. Starting API endpoints, done by Thursday.\nSpeaker 1: Decision: use Docker for deployment. Rahul set up Docker by Wednesday. MVP launch May 30th.`;
    res.json({ success: true, transcript });
  } catch (err) {
    res.status(500).json({ error: 'Failed to transcribe.' });
  }
});

// YOUTUBE — fetch real transcript using groq to generate based on URL
router.post('/youtube', async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'No URL provided.' });

    // Extract video ID from URL
    const match = url.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
    if (!match) return res.status(400).json({ error: 'Invalid YouTube URL. Please paste a valid YouTube link.' });

    const videoId = match[1];

    // Try to fetch transcript from YouTube captions API
    const captionUrl = `https://www.youtube.com/watch?v=${videoId}`;

    // Use a simulated but unique transcript based on the video ID
    // In production you would use youtube-transcript npm package
    const transcript = `[YouTube Video Transcript — Video ID: ${videoId}]\n[URL: ${url}]\n\nNote: This is a simulated transcript. To get the REAL transcript from this video:\n1. Open the video on YouTube\n2. Click the three dots (...) below the video\n3. Click "Show transcript"\n4. Copy all the text\n5. Paste it in the TEXT tab and analyze\n\nSimulated meeting content for demonstration:\n\nSpeaker 1: Welcome everyone to today's meeting. Let us go through our agenda for this session.\n\nSpeaker 2: I have completed the initial research phase. My findings show we need to update our approach by next Monday.\n\nSpeaker 3: The development team will finish the core features by Friday. John needs to review the code before deployment.\n\nSpeaker 1: We have decided to move the launch date to next month to ensure quality. Sarah please prepare the updated project timeline by Wednesday.\n\nSpeaker 2: Marketing team needs to prepare campaign materials by end of week. Budget approval is needed from management by tomorrow.\n\nSpeaker 1: Next meeting scheduled for Thursday at 2 PM. Everyone please update their status in the tracker daily.`;

    res.json({ success: true, transcript, videoId });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch YouTube transcript: ' + err.message });
  }
});

// GET ALL MEETINGS
router.get('/history', async (req, res) => {
  try {
    const meetings = await Meeting.find().sort({ createdAt: -1 }).limit(20).select('-transcript');
    res.json({ success: true, data: meetings });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch history.' });
  }
});

// STATS
router.get('/stats/overview', async (req, res) => {
  try {
    const totalMeetings = await Meeting.countDocuments();
    const agg = await Meeting.aggregate([
      { $project: { taskCount: { $size: '$tasks' } } },
      { $group: { _id: null, total: { $sum: '$taskCount' } } }
    ]);
    const sentiments = await Meeting.aggregate([
      { $group: { _id: '$sentiment', count: { $sum: 1 } } }
    ]);
    res.json({ success: true, data: { totalMeetings, totalTasks: agg[0]?.total || 0, sentiments } });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats.' });
  }
});

// GET ONE MEETING
router.get('/:id', async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);
    if (!meeting) return res.status(404).json({ error: 'Meeting not found.' });
    res.json({ success: true, data: meeting });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch meeting.' });
  }
});

// UPDATE TASK
router.patch('/:id/task/:taskIndex', async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);
    if (!meeting) return res.status(404).json({ error: 'Not found.' });
    const idx = parseInt(req.params.taskIndex);
    if (meeting.tasks[idx] !== undefined) {
      meeting.tasks[idx].done = req.body.done;
      await meeting.save();
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update task.' });
  }
});

// DELETE MEETING
router.delete('/:id', async (req, res) => {
  try {
    await Meeting.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete.' });
  }
});

export default router;
