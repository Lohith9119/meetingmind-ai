import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getMeeting, updateTask, deleteMeeting } from '../services/api';
import './MeetingDetail.css';

const typeEmoji = { standup:'☀️', planning:'🗺️', client:'🤝', review:'🔍', hr:'👥', general:'💼' };
const sentimentColor = { positive:'var(--green)', neutral:'var(--amber)', negative:'var(--red)' };

export default function MeetingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [toast, setToast] = useState('');

  useEffect(() => { fetchMeeting(); }, [id]);

  async function fetchMeeting() {
    try {
      const { data } = await getMeeting(id);
      setMeeting(data.data);
      setTasks(data.data.tasks || []);
    } catch { navigate('/history'); }
    finally { setLoading(false); }
  }

  async function toggleTask(idx) {
    const updated = [...tasks];
    updated[idx] = { ...updated[idx], done: !updated[idx].done };
    setTasks(updated);
    try { await updateTask(id, idx, updated[idx].done); } catch {}
    showToast(updated[idx].done ? '✅ Task completed!' : '↩️ Task reopened');
  }

  async function handleDelete() {
    if (!confirm('Delete this meeting permanently?')) return;
    try {
      await deleteMeeting(id);
      navigate('/history');
    } catch { alert('Delete failed.'); }
  }

  function copyAll() {
    let text = `MEETINGMIND REPORT\n${'─'.repeat(40)}\n`;
    text += `Title: ${meeting.title}\n`;
    text += `Date: ${new Date(meeting.createdAt).toLocaleString()}\n`;
    text += `Type: ${meeting.meetingType}\n\n`;
    text += `SUMMARY:\n${meeting.summary}\n\n`;
    text += `ACTION ITEMS:\n`;
    tasks.forEach((t,i) => { text += `${i+1}. ${t.task} — ${t.assignee} — ${t.deadline}\n`; });
    if (meeting.decisions?.length) {
      text += `\nDECISIONS:\n`;
      meeting.decisions.forEach(d => { text += `• ${d}\n`; });
    }
    if (meeting.followups?.length) {
      text += `\nFOLLOW-UPS:\n`;
      meeting.followups.forEach(f => { text += `• ${f}\n`; });
    }
    navigator.clipboard.writeText(text).then(() => showToast('📋 Copied to clipboard!'));
  }

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }

  function scheduleReminder(task) {
    if ('Notification' in window) {
      Notification.requestPermission().then(perm => {
        if (perm === 'granted') {
          new Notification('MeetingMind Reminder 🔔', {
            body: `Task: ${task.task}\nAssigned to: ${task.assignee}\nDeadline: ${task.deadline}`,
            icon: '/favicon.ico'
          });
          showToast('🔔 Reminder set for: ' + task.task.substring(0,30) + '...');
        } else {
          showToast('⚠️ Please allow notifications in browser settings');
        }
      });
    }
  }

  if (loading) return (
    <div className="detail-page">
      <div className="detail-loading">
        <div className="dots"><div className="dot"/><div className="dot"/><div className="dot"/></div>
        <p>Loading meeting details...</p>
      </div>
    </div>
  );

  if (!meeting) return null;

  const doneCount = tasks.filter(t => t.done).length;
  const sentColor = sentimentColor[meeting.sentiment] || 'var(--amber)';

  return (
    <div className="detail-page">

      {/* BACK + ACTIONS */}
      <div className="detail-topbar">
        <button className="back-btn" onClick={() => navigate('/history')}>
          ← Back to History
        </button>
        <div className="detail-actions">
          <button className="dact-btn" onClick={copyAll}>📋 Copy Report</button>
          <button className="dact-btn danger" onClick={handleDelete}>🗑️ Delete</button>
        </div>
      </div>

      {/* MEETING HEADER */}
      <div className="detail-header">
        <div className="dh-left">
          <div className="dh-emoji">{typeEmoji[meeting.meetingType] || '💼'}</div>
          <div>
            <h1 className="dh-title">{meeting.title || 'Untitled Meeting'}</h1>
            <div className="dh-meta">
              <span className="dh-tag">{meeting.meetingType || 'general'}</span>
              <span className="dh-date">
                📅 {new Date(meeting.createdAt).toLocaleDateString('en-IN', {
                  day:'numeric', month:'long', year:'numeric',
                  hour:'2-digit', minute:'2-digit'
                })}
              </span>
              {meeting.duration && <span className="dh-date">⏱️ {meeting.duration}</span>}
            </div>
          </div>
        </div>
        <div className="dh-sentiment" style={{borderColor: sentColor, color: sentColor}}>
          <div className="dhs-emoji">
            {meeting.sentiment === 'positive' ? '😊' : meeting.sentiment === 'negative' ? '😟' : '😐'}
          </div>
          <div>
            <div className="dhs-label">{meeting.sentiment || 'neutral'}</div>
            <div className="dhs-score">{meeting.sentimentScore || 50}% confidence</div>
          </div>
        </div>
      </div>

      {/* STATS ROW */}
      <div className="detail-stats">
        {[
          { n: tasks.length,              l: 'Tasks',      c: 'var(--green)' },
          { n: meeting.decisions?.length||0, l: 'Decisions', c: 'var(--amber)' },
          { n: meeting.followups?.length||0, l: 'Follow-ups', c: 'var(--blue)'  },
          { n: meeting.risks?.length||0,     l: 'Risks',      c: 'var(--red)'   },
          { n: meeting.keyTopics?.length||0, l: 'Topics',     c: 'var(--pink)'  },
        ].map(s => (
          <div key={s.l} className="ds-box">
            <div className="ds-n" style={{color: s.c}}>{s.n}</div>
            <div className="ds-l">{s.l}</div>
          </div>
        ))}
      </div>

      <div className="detail-grid">
        <div className="detail-left">

          {/* SUMMARY */}
          <div className="d-card">
            <div className="d-card-head">
              <span className="d-dot" style={{background:'var(--accent2)'}}/>
              📋 Meeting Summary
            </div>
            <div className="d-card-body">{meeting.summary}</div>
          </div>

          {/* TASKS */}
          {tasks.length > 0 && (
            <div className="d-card">
              <div className="d-card-head">
                <span className="d-dot" style={{background:'var(--green)'}}/>
                ✅ Action Items ({tasks.length})
                <div className="task-prog-wrap">
                  <div className="task-prog-fill" style={{width:`${tasks.length ? Math.round((doneCount/tasks.length)*100) : 0}%`}}/>
                </div>
                <span style={{fontSize:'11px', color:'var(--text3)', marginLeft:'4px'}}>{doneCount}/{tasks.length}</span>
              </div>
              {tasks.map((t,i) => (
                <div key={i} className={`d-task-row ${t.done?'done':''}`}>
                  <div className={`d-task-chk ${t.done?'checked':''}`} onClick={() => toggleTask(i)}>
                    {t.done ? '✓' : ''}
                  </div>
                  <div className="d-task-info">
                    <div className="d-task-text">{t.task}</div>
                    <div className="d-task-tags">
                      {t.assignee && t.assignee !== 'Not specified' &&
                        <span className="dtag purple">👤 {t.assignee}</span>}
                      {t.deadline && t.deadline !== 'Not specified' &&
                        <span className="dtag amber">📅 {t.deadline}</span>}
                      {t.priority &&
                        <span className={`dtag pri-${t.priority}`}>{t.priority}</span>}
                    </div>
                  </div>
                  <button className="d-remind-btn" onClick={() => scheduleReminder(t)} title="Set reminder">
                    🔔
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* DECISIONS */}
          {meeting.decisions?.length > 0 && (
            <div className="d-card">
              <div className="d-card-head">
                <span className="d-dot" style={{background:'var(--amber)'}}/>
                ⚡ Key Decisions
              </div>
              {meeting.decisions.map((d,i) => (
                <div key={i} className="d-list-item">
                  <div className="d-list-dot" style={{background:'var(--amber)'}}/>
                  {d}
                </div>
              ))}
            </div>
          )}

        </div>

        <div className="detail-right">

          {/* KEY TOPICS */}
          {meeting.keyTopics?.length > 0 && (
            <div className="d-card">
              <div className="d-card-head">
                <span className="d-dot" style={{background:'var(--blue)'}}/>
                🏷️ Key Topics
              </div>
              <div className="d-card-body" style={{display:'flex', gap:'6px', flexWrap:'wrap'}}>
                {meeting.keyTopics.map((t,i) => (
                  <span key={i} className="d-topic-pill">{t}</span>
                ))}
              </div>
            </div>
          )}

          {/* FOLLOW-UPS */}
          {meeting.followups?.length > 0 && (
            <div className="d-card">
              <div className="d-card-head">
                <span className="d-dot" style={{background:'var(--red)'}}/>
                📌 Follow-ups Needed
              </div>
              {meeting.followups.map((f,i) => (
                <div key={i} className="d-list-item">
                  <div className="d-list-dot" style={{background:'var(--red)'}}/>
                  {f}
                </div>
              ))}
            </div>
          )}

          {/* RISKS */}
          {meeting.risks?.length > 0 && (
            <div className="d-card">
              <div className="d-card-head">
                <span className="d-dot" style={{background:'var(--pink)'}}/>
                ⚠️ Risks Identified
              </div>
              {meeting.risks.map((r,i) => (
                <div key={i} className="d-list-item">
                  <div className="d-list-dot" style={{background:'var(--pink)'}}/>
                  {r}
                </div>
              ))}
            </div>
          )}

          {/* NEXT MEETING */}
          {meeting.nextMeeting && meeting.nextMeeting !== 'Not mentioned' && (
            <div className="d-card">
              <div className="d-card-head">
                <span className="d-dot" style={{background:'var(--blue)'}}/>
                📅 Next Meeting
              </div>
              <div className="d-card-body">{meeting.nextMeeting}</div>
            </div>
          )}

          {/* RAW TRANSCRIPT */}
          <div className="d-card">
            <div className="d-card-head">
              <span className="d-dot" style={{background:'var(--text3)'}}/>
              📝 Original Transcript
            </div>
            <div className="d-transcript">{meeting.transcript}</div>
          </div>

        </div>
      </div>

      {toast && <div className="detail-toast">{toast}</div>}
    </div>
  );
}
