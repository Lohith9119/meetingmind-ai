import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getHistory, deleteMeeting } from '../services/api';
import './History.css';

const sentimentColor = { positive:'var(--green)', neutral:'var(--amber)', negative:'var(--red)' };
const typeEmoji = { standup:'☀️', planning:'🗺️', client:'🤝', review:'🔍', hr:'👥', general:'💼' };

export default function History() {
  const [meetings, setMeetings]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [filter, setFilter]       = useState('all');
  const navigate = useNavigate();

  useEffect(() => { fetchHistory(); }, []);

  async function fetchHistory() {
    try {
      const { data } = await getHistory();
      setMeetings(data.data || []);
    } catch { setMeetings([]); }
    finally { setLoading(false); }
  }

  async function handleDelete(id, e) {
    e.stopPropagation();
    if (!confirm('Delete this meeting?')) return;
    try {
      await deleteMeeting(id);
      setMeetings(m => m.filter(x => x._id !== id));
    } catch { alert('Delete failed.'); }
  }

  function formatDate(d) {
    return new Date(d).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }

  // Filter + search
  const filtered = meetings.filter(m => {
    const matchSearch = !search ||
      m.title?.toLowerCase().includes(search.toLowerCase()) ||
      m.summary?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || m.meetingType === filter;
    return matchSearch && matchFilter;
  });

  if (loading) {
    return (
      <div className="history-page">
        <div className="hist-loading">
          <div className="dots"><div className="dot"/><div className="dot"/><div className="dot"/></div>
          <p>Loading from MongoDB Atlas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="history-page">

      {/* HEADER */}
      <div className="hist-header">
        <div className="hist-header-left">
          <div className="hist-page-icon">🕐</div>
          <div>
            <h1>Meeting History</h1>
            <p>{meetings.length} meetings saved in MongoDB Atlas</p>
          </div>
        </div>
        <button className="new-btn" onClick={() => navigate('/dashboard')}>
          ⚡ New Analysis
        </button>
      </div>

      {/* STATS */}
      <div className="hist-stats">
        <div className="hst-box">
          <div className="hst-n">{meetings.length}</div>
          <div className="hst-l">Total</div>
        </div>
        <div className="hst-box">
          <div className="hst-n" style={{color:'var(--green)'}}>
            {meetings.reduce((a,m) => a + (m.tasks?.length||0), 0)}
          </div>
          <div className="hst-l">Tasks</div>
        </div>
        <div className="hst-box">
          <div className="hst-n" style={{color:'var(--amber)'}}>
            {meetings.reduce((a,m) => a + (m.decisions?.length||0), 0)}
          </div>
          <div className="hst-l">Decisions</div>
        </div>
        <div className="hst-box">
          <div className="hst-n" style={{color:'var(--blue)'}}>
            {meetings.filter(m => m.sentiment === 'positive').length}
          </div>
          <div className="hst-l">Positive</div>
        </div>
      </div>

      {/* SEARCH + FILTER */}
      <div className="hist-controls">
        <div className="hist-search">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            placeholder="Search meetings..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="hist-filters">
          {['all','standup','planning','client','review','general'].map(f => (
            <button key={f} className={`hf-btn ${filter===f?'active':''}`} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : typeEmoji[f] + ' ' + f}
            </button>
          ))}
        </div>
      </div>

      {/* GRID */}
      {filtered.length === 0 ? (
        <div className="hist-empty">
          <div className="empty-icon">📭</div>
          <h3>{search ? 'No results found' : 'No meetings yet'}</h3>
          <p>{search ? 'Try a different search term' : 'Analyze your first meeting and it will appear here.'}</p>
          {!search && <button className="new-btn" onClick={() => navigate('/dashboard')}>Start Analyzing</button>}
        </div>
      ) : (
        <div className="hist-grid">
          {filtered.map(m => (
            <div
              key={m._id}
              className="hist-card"
              onClick={() => navigate(`/meeting/${m._id}`)}
            >
              <div className="hc-top">
                <div className="hc-emoji">{typeEmoji[m.meetingType] || '💼'}</div>
                <div className="hc-info">
                  <div className="hc-title">{m.title || 'Untitled Meeting'}</div>
                  <div className="hc-date">{formatDate(m.createdAt)}</div>
                </div>
                <button className="hc-del" onClick={e => handleDelete(m._id, e)} title="Delete">🗑️</button>
              </div>

              <div className="hc-summary">{m.summary}</div>

              <div className="hc-stats">
                <span className="hstat green">✅ {m.tasks?.length||0} tasks</span>
                <span className="hstat amber">⚡ {m.decisions?.length||0} decisions</span>
                <span className="hstat blue">📌 {m.followups?.length||0} follow-ups</span>
              </div>

              <div className="hc-bottom">
                <span className="htype">{m.meetingType || 'general'}</span>
                <span className="hsentiment" style={{color: sentimentColor[m.sentiment] || 'var(--text3)'}}>
                  ● {m.sentiment || 'neutral'} {m.sentimentScore||50}%
                </span>
              </div>

              <div className="hc-footer">
                <span className="hc-view-btn">View Full Details →</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
// CSS already exists — just add these new classes to History.css
