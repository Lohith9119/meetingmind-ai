import { useState, useCallback } from 'react';
import TranscriptPanel from '../components/TranscriptPanel';
import AnalyticsPanel from '../components/AnalyticsPanel';
import { analyzeMeeting, transcribeAudio } from '../services/api';
import './Dashboard.css';

export default function Dashboard() {
  const [result, setResult] = useState(null);
  const [meetingId, setMeetingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = useCallback(async (transcript, file, inputType) => {
    // RESET previous result immediately — this fixes the "same output" bug
    setResult(null);
    setMeetingId(null);
    setError('');
    setLoading(true);

    try {
      let finalTranscript = transcript;

      if (file && inputType !== 'text') {
        const { data: tData } = await transcribeAudio(file);
        finalTranscript = tData.transcript;
      }

      if (!finalTranscript || finalTranscript.trim().length < 10) {
        setError('Please add more content to analyze.');
        setLoading(false);
        return;
      }

      const { data } = await analyzeMeeting(finalTranscript, inputType);
      setResult(data.data);
      setMeetingId(data.id);
    } catch (err) {
      setError(err?.response?.data?.error || 'Failed to analyze. Check your connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  function handleReset() {
    setResult(null);
    setMeetingId(null);
    setError('');
  }

  return (
    <div className="dashboard">
      {error && (
        <div className="error-banner">
          ⚠️ {error}
          <button onClick={() => setError('')}>✕</button>
        </div>
      )}
      <div className="dashboard-grid">
        <TranscriptPanel onAnalyze={handleAnalyze} loading={loading} />
        <AnalyticsPanel data={result} meetingId={meetingId} loading={loading} onReset={handleReset} />
      </div>
      <div className="footer-bar">
        <div className="footer-l"><span className="pulse-dot"/>Groq AI Engine Active</div>
        <div className="footer-r">MeetingMind v3.0 • Full Stack Edition 🏆</div>
      </div>
    </div>
  );
}
