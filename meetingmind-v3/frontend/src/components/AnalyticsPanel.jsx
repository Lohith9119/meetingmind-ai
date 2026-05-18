import { useState, useEffect } from 'react';
import { updateTask, deleteMeeting } from '../services/api';
import './AnalyticsPanel.css';

function StatBox({ num, label, color }) {
  return (
    <div className="stat-box">
      <div className="stat-num" style={{ color }}>{num}</div>
      <div className="stat-lbl">{label}</div>
    </div>
  );
}

function TaskItem({ task, index, meetingId, onToggle }) {
  const [done, setDone] = useState(task.done || false);

  useEffect(() => { setDone(task.done || false); }, [task]);

  async function toggle() {
    const next = !done;
    setDone(next);
    onToggle(index, next);
    if (meetingId) {
      try { await updateTask(meetingId, index, next); } catch {}
    }
  }

  return (
    <div className={`task-row ${done ? 'done' : ''}`} onClick={toggle}>
      <div className={`task-chk ${done ? 'checked' : ''}`}>{done ? '✓' : ''}</div>
      <div className="task-info">
        <div className="task-text">{task.task}</div>
        <div className="task-tags">
          {task.assignee && task.assignee !== 'Not specified' && (
            <span className="ttag ttag-person">👤 {task.assignee}</span>
          )}
          {task.deadline && task.deadline !== 'Not specified' && (
            <span className="ttag ttag-deadline">📅 {task.deadline}</span>
          )}
          {task.priority && (
            <span className={`ttag ttag-pri pri-${task.priority}`}>{task.priority}</span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AnalyticsPanel({ data, meetingId, loading, onReset }) {

  const [tasks, setTasks] = useState([]);
  const [doneCount, setDoneCount] = useState(0);

  // KEY FIX: update tasks every time data changes
  useEffect(() => {
    if (data?.tasks) {
      setTasks(data.tasks);
      setDoneCount(data.tasks.filter(t => t.done).length);
    } else {
      setTasks([]);
      setDoneCount(0);
    }
  }, [data]);

  function handleToggle(idx, val) {
    const updated = [...tasks];
    updated[idx] = { ...updated[idx], done: val };
    setTasks(updated);
    setDoneCount(updated.filter(t => t.done).length);
  }

  async function handleDelete() {
    if (!meetingId) return;
    if (!confirm('Delete this meeting from database?')) return;
    try { await deleteMeeting(meetingId); onReset(); }
    catch { alert('Delete failed.'); }
  }

  function copyAll() {
    let text = `MEETINGMIND — EXTRACTED INTELLIGENCE\n\nSUMMARY:\n${data.summary}\n\nACTION ITEMS:\n`;
    tasks.forEach((t, i) => { text += `${i+1}. ${t.task} — ${t.assignee} — ${t.deadline}\n`; });
    if (data.decisions?.length) {
      text += '\nDECISIONS:\n';
      data.decisions.forEach(d => { text += `• ${d}\n`; });
    }
    navigator.clipboard.writeText(text).then(() => alert('Copied!'));
  }

  function exportJSON() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'meeting-data.json';
    a.click();
  }

  function exportMarkdown() {
    let md = `# ${data.title || 'Meeting Notes'}\n\n**Summary:** ${data.summary}\n\n## Action Items\n`;
    tasks.forEach((t,i) => md += `${i+1}. **${t.task}** — ${t.assignee} — ${t.deadline}\n`);
    if (data.decisions?.length) { md += `\n## Decisions\n`; data.decisions.forEach(d => md += `- ${d}\n`); }
    const blob = new Blob([md], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'meeting-notes.md';
    a.click();
  }

  // LOADING STATE
  if (loading) {
    return (
      <div className="analytics-panel">
        <div className="loading-state">
          <div className="dots">
            <div className="dot"/><div className="dot"/><div className="dot"/>
          </div>
          <div className="loading-label">Analyzing your meeting...</div>
          <div className="loading-steps">
            {['🔍 Reading transcript','✅ Extracting tasks','⚡ Finding decisions','📊 Generating insights']
              .map((s,i) => <div key={i} className="lstep">{s}</div>)}
          </div>
        </div>
      </div>
    );
  }

  // EMPTY STATE
  if (!data) {
    return (
      <div className="analytics-panel">
        <div className="empty-state">
          <div className="empty-icon">✨</div>
          <h3>Meeting Intelligence Engine</h3>
          <p>Upload transcripts, recordings, or videos to generate AI-powered summaries, tasks, decisions, risks, reminders, and follow-ups in real time.</p>
        </div>
      </div>
    );
  }

  const taskCount = tasks.length;
  const sentColor = data.sentiment==='positive' ? 'var(--green)' : data.sentiment==='negative' ? 'var(--red)' : 'var(--amber)';
  const sentEmoji = { positive:'😊', neutral:'😐', negative:'😟' }[data.sentiment] || '😐';
  const mtEmoji   = { standup:'☀️', planning:'🗺️', client:'🤝', review:'🔍', hr:'👥', general:'💼' }[data.meetingType] || '💼';

  return (
    <div className="analytics-panel">
      <div className="ap-inner">

        {/* STATS ROW */}
        <div className="stats-row fade-up">
          <StatBox num={taskCount}                 label="Tasks"      color="var(--green)" />
          <StatBox num={data.decisions?.length||0} label="Decisions"  color="var(--amber)" />
          <StatBox num={data.followups?.length||0} label="Follow-ups" color="var(--blue)"  />
          <StatBox num={data.keyTopics?.length||0} label="Topics"     color="var(--pink)"  />
        </div>

        {/* QUICK INSIGHTS */}
        <div className="rcard fade-up" style={{animationDelay:'0.03s'}}>
          <div className="rcard-head">
            <span className="cdot" style={{background:'var(--green)'}}/>
            ⚡ QUICK INSIGHTS
          </div>
          <div className="rcard-body">
            <div className="topics-wrap">
              <span className="topic-pill">🎯 {taskCount} Tasks Identified</span>
              <span className="topic-pill">📌 {data.decisions?.length||0} Decisions Taken</span>
              <span className="topic-pill">😊 {data.sentiment||'neutral'} Sentiment</span>
              <span className="topic-pill">🧠 AI Confidence High</span>
              <span className="topic-pill">📊 {(data.meetingType||'general').toUpperCase()} Meeting</span>
              <span className="topic-pill">⚡ Real-time AI Analysis</span>
            </div>
          </div>
        </div>

        {/* SUMMARY */}
        <div className="rcard fade-up" style={{animationDelay:'0.06s'}}>
          <div className="rcard-head">
            <span className="cdot" style={{background:'var(--accent2)'}}/>
            {mtEmoji} {(data.meetingType||'general').toUpperCase()} SUMMARY
          </div>
          <div className="rcard-body">{data.summary}</div>
          <div className="sentiment-section">
            <div className="sent-label">Meeting Sentiment {sentEmoji}</div>
            <div className="sent-track">
              <div className="sent-fill" style={{width:`${data.sentimentScore||50}%`, background:sentColor}}/>
            </div>
            <div className="sent-meta">
              <span>{data.sentiment||'neutral'}</span>
              <span>{data.sentimentScore||50}%</span>
            </div>
          </div>
        </div>

        {/* KEY TOPICS */}
        {data.keyTopics?.length > 0 && (
          <div className="rcard fade-up" style={{animationDelay:'0.09s'}}>
            <div className="rcard-head">
              <span className="cdot" style={{background:'var(--blue)'}}/>
              🏷️ KEY TOPICS
            </div>
            <div className="rcard-body topics-wrap">
              {data.keyTopics.map((t,i) => <span key={i} className="topic-pill">{t}</span>)}
            </div>
          </div>
        )}

        {/* ACTION ITEMS */}
        {taskCount > 0 && (
          <div className="rcard fade-up" style={{animationDelay:'0.12s'}}>
            <div className="rcard-head">
              <span className="cdot" style={{background:'var(--green)'}}/>
              ✅ ACTION ITEMS ({taskCount})
              <div className="task-prog-wrap">
                <div className="task-prog-bar" style={{width:`${taskCount ? Math.round((doneCount/taskCount)*100) : 0}%`}}/>
              </div>
              <span className="task-prog-lbl">{doneCount}/{taskCount}</span>
            </div>
            {tasks.map((t,i) => (
              <TaskItem key={i} task={t} index={i} meetingId={meetingId} onToggle={handleToggle}/>
            ))}
          </div>
        )}

        {/* DECISIONS */}
        {data.decisions?.length > 0 && (
          <div className="rcard fade-up" style={{animationDelay:'0.15s'}}>
            <div className="rcard-head">
              <span className="cdot" style={{background:'var(--amber)'}}/>
              ⚡ KEY DECISIONS
            </div>
            {data.decisions.map((d,i) => (
              <div key={i} className="list-item">
                <div className="li-dot" style={{background:'var(--amber)'}}/>
                <div>{d}</div>
              </div>
            ))}
          </div>
        )}

        {/* FOLLOW-UPS */}
        {data.followups?.length > 0 && (
          <div className="rcard fade-up" style={{animationDelay:'0.18s'}}>
            <div className="rcard-head">
              <span className="cdot" style={{background:'var(--red)'}}/>
              📌 FOLLOW-UPS NEEDED
            </div>
            {data.followups.map((f,i) => (
              <div key={i} className="list-item">
                <div className="li-dot" style={{background:'var(--red)'}}/>
                <div>{f}</div>
              </div>
            ))}
          </div>
        )}

        {/* RISKS */}
        {data.risks?.length > 0 && (
          <div className="rcard fade-up" style={{animationDelay:'0.21s'}}>
            <div className="rcard-head">
              <span className="cdot" style={{background:'var(--pink)'}}/>
              ⚠️ RISKS IDENTIFIED
            </div>
            {data.risks.map((r,i) => (
              <div key={i} className="list-item">
                <div className="li-dot" style={{background:'var(--pink)'}}/>
                <div>{r}</div>
              </div>
            ))}
          </div>
        )}

        {/* NEXT MEETING */}
        {data.nextMeeting && data.nextMeeting !== 'Not mentioned' && (
          <div className="rcard fade-up" style={{animationDelay:'0.24s'}}>
            <div className="rcard-head">
              <span className="cdot" style={{background:'var(--blue)'}}/>
              📅 NEXT MEETING
            </div>
            <div className="rcard-body">{data.nextMeeting}</div>
          </div>
        )}

        {/* ACTION BUTTONS */}
        <div className="action-row fade-up" style={{animationDelay:'0.27s'}}>
          <button className="abtn" onClick={copyAll}>📋 Copy</button>
          <button className="abtn" onClick={exportMarkdown}>📄 MD</button>
          <button className="abtn" onClick={exportJSON}>🔧 JSON</button>
          {meetingId && <button className="abtn danger" onClick={handleDelete}>🗑️ Delete</button>}
          <button className="abtn" onClick={onReset}>🔄 New</button>
        </div>

      </div>
    </div>
  );
}
