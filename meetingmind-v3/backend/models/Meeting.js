import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema({
  task:     { type: String, required: true },
  assignee: { type: String, default: 'Unassigned' },
  deadline: { type: String, default: 'Not specified' },
  priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
  done:     { type: Boolean, default: false }
});

const MeetingSchema = new mongoose.Schema({
  title:        { type: String, default: 'Untitled Meeting' },
  transcript:   { type: String, required: true },
  inputType:    { type: String, enum: ['text', 'audio', 'recording', 'youtube'], default: 'text' },
  summary:      { type: String },
  sentiment:    { type: String, enum: ['positive', 'neutral', 'negative'], default: 'neutral' },
  sentimentScore: { type: Number, default: 50 },
  meetingType:  { type: String, default: 'general' },
  duration:     { type: String },
  tasks:        [TaskSchema],
  decisions:    [String],
  followups:    [String],
  keyTopics:    [String],
  risks:        [String],
  nextMeeting:  { type: String },
  createdAt:    { type: Date, default: Date.now }
});

export default mongoose.model('Meeting', MeetingSchema);
