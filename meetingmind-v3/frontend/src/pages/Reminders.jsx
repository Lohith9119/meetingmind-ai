import { useState, useEffect } from 'react';
import { getHistory, updateTask } from '../services/api';
import './Reminders.css';

const PRIORITY_COLOR = { high:'var(--red)', medium:'var(--amber)', low:'var(--green)' };
const PRIORITY_BG    = { high:'rgba(239,68,68,0.12)', medium:'rgba(245,158,11,0.12)', low:'rgba(16,185,129,0.1)' };

export default function Reminders() {
  const [allTasks, setAllTasks] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('pending');
  const [toast, setToast]       = useState('');
  const [modal, setModal]       = useState(false);
  const [newTask, setNewTask]   = useState({ task:'', assignee:'', deadline:'', priority:'medium' });

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    try {
      const { data } = await getHistory();
      const meetings = data.data || [];
      const saved = JSON.parse(localStorage.getItem('mm_reminders') || '{}');
      const tasks = [];
      meetings.forEach(m => {
        (m.tasks || []).forEach((t, i) => {
          const key = `${m._id}-${i}`;
          tasks.push({
            ...t,
            done: saved[key]?.done ?? (t.done || false),
            _meetingId: m._id,
            _taskIndex: i,
            _meetingTitle: m.title || 'Untitled',
            _meetingDate: m.createdAt,
            _key: key
          });
        });
      });
      // Add manual tasks
      const manual = JSON.parse(localStorage.getItem('mm_manual_tasks') || '[]');
      setAllTasks([...tasks, ...manual]);
    } catch { setAllTasks([]); }
    finally { setLoading(false); }
  }

  function saveLocal(tasks) {
    const map = {};
    tasks.filter(t => !t._manual).forEach(t => {
      map[t._key] = { done: t.done };
    });
    localStorage.setItem('mm_reminders', JSON.stringify(map));
  }

  async function markDone(task) {
    const updated = allTasks.map(t =>
      t._key === task._key ? { ...t, done: true } : t
    );
    setAllTasks(updated);
    saveLocal(updated);
    if (!task._manual && task._meetingId) {
      try { await updateTask(task._meetingId, task._taskIndex, true); } catch {}
    }
    showToast('✅ Task marked complete!');
  }

  function undoDone(task) {
    const updated = allTasks.map(t =>
      t._key === task._key ? { ...t, done: false } : t
    );
    setAllTasks(updated);
    saveLocal(updated);
    showToast('↩️ Task reopened');
  }

  function sendNotification(task) {
    if (!('Notification' in window)) {
      showToast('⚠️ Notifications not supported in this browser');
      return;
    }
    Notification.requestPermission().then(perm => {
      if (perm === 'granted') {
        new Notification('🔔 MeetingMind Reminder', {
          body: `${task.task}\n👤 ${task.assignee || 'Unassigned'} · 📅 ${task.deadline || 'No deadline'}`,
          icon: '/favicon.ico'
        });
        showToast('🔔 Browser notification sent!');
      } else {
        showToast('⚠️ Allow notifications in browser settings');
      }
    });
  }

  function addManual() {
    if (!newTask.task.trim()) return;
    const t = {
      ...newTask,
      done: false,
      _manual: true,
      _key: 'manual-' + Date.now(),
      _meetingTitle: 'Manual Reminder',
      _meetingDate: new Date().toISOString()
    };
    const updated = [t, ...allTasks];
    setAllTasks(updated);
    const manuals = updated.filter(x => x._manual);
    localStorage.setItem('mm_manual_tasks', JSON.stringify(manuals));
    setNewTask({ task:'', assignee:'', deadline:'', priority:'medium' });
    setModal(false);
    showToast('🔔 Reminder added!');
  }

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }

  const pending   = allTasks.filter(t => !t.done);
  const completed = allTasks.filter(t => t.done);
  const high      = pending.filter(t => t.priority === 'high');
  const shown     = filter==='pending' ? pending : filter==='high' ? high : completed;

  if (loading) return (
    <div className="rem-page">
      <div className="rem-loading">
        <div className="dots"><div className="dot"/><div className="dot"/><div className="dot"/></div>
        <p>Loading reminders...</p>
      </div>
    </div>
  );

  return (
    <div className="rem-page">

      {/* HEADER */}
      <div className="rem-header">
        <div className="rem-header-left">
          <div className="rem-icon">🔔</div>
          <div>
            <h1>Reminders</h1>
            <p>Tasks extracted from all your meetings</p>
          </div>
        </div>
        <button className="rem-add-btn" onClick={() => setModal(true)}>
          + Add Reminder
        </button>
      </div>

      {/* STATS */}
      <div className="rem-stats">
        <div className="rst-box">
          <div className="rst-n" style={{color:'var(--accent2)'}}>{allTasks.length}</div>
          <div className="rst-l">Total</div>
        </div>
        <div className="rst-box">
          <div className="rst-n" style={{color:'var(--amber2)'}}>{pending.length}</div>
          <div className="rst-l">Pending</div>
        </div>
        <div className="rst-box">
          <div className="rst-n" style={{color:'var(--red2)'}}>{high.length}</div>
          <div className="rst-l">High Priority</div>
        </div>
        <div className="rst-box">
          <div className="rst-n" style={{color:'var(--green2)'}}>{completed.length}</div>
          <div className="rst-l">Completed</div>
        </div>
        <div className="rst-box prog-box">
          <div className="prog-label-row">
            <span>Progress</span>
            <span style={{color:'var(--accent2)', fontWeight:700}}>
              {allTasks.length ? Math.round((completed.length/allTasks.length)*100) : 0}%
            </span>
          </div>
          <div className="prog-track">
            <div className="prog-fill" style={{
              width: allTasks.length ? `${(completed.length/allTasks.length)*100}%` : '0%'
            }}/>
          </div>
        </div>
      </div>

      {/* FILTERS */}
      <div className="rem-filters">
        {[
          { key:'pending',   label:`Pending (${pending.length})` },
          { key:'high',      label:`🔴 High Priority (${high.length})` },
          { key:'completed', label:`✅ Completed (${completed.length})` },
        ].map(f => (
          <button key={f.key}
            className={`rem-filter ${filter===f.key?'active':''}`}
            onClick={() => setFilter(f.key)}>
            {f.label}
          </button>
        ))}
      </div>

      {/* TASK LIST */}
      <div className="rem-list">
        {shown.length === 0 ? (
          <div className="rem-empty">
            <div style={{fontSize:'3rem'}}>{filter==='completed'?'🎉':'📭'}</div>
            <h3>{filter==='completed' ? 'No completed tasks yet' : 'No tasks here'}</h3>
            <p>{filter==='completed'
              ? 'Complete tasks to see them here!'
              : 'Analyze a meeting to extract tasks, or add one manually.'}</p>
            {filter !== 'completed' && (
              <button className="rem-add-btn" onClick={() => setModal(true)}>+ Add Manual Reminder</button>
            )}
          </div>
        ) : shown.map((t, i) => (
          <div key={t._key || i} className={`rem-card ${t.done?'done':''}`}>
            <div className="rem-card-bar" style={{background: PRIORITY_COLOR[t.priority||'medium']}}/>
            <div className="rem-card-body">
              <div className="rem-task-text">{t.task}</div>
              <div className="rem-task-meta">
                {t.assignee && t.assignee !== 'Not specified' &&
                  <span className="rem-tag purple">👤 {t.assignee}</span>}
                {t.deadline && t.deadline !== 'Not specified' &&
                  <span className="rem-tag amber">📅 {t.deadline}</span>}
                <span className="rem-tag" style={{
                  background: PRIORITY_BG[t.priority||'medium'],
                  color: PRIORITY_COLOR[t.priority||'medium'],
                  border: `1px solid ${PRIORITY_COLOR[t.priority||'medium']}40`
                }}>
                  {t.priority||'medium'}
                </span>
              </div>
              <div className="rem-source">
                📋 {t._meetingTitle} · {new Date(t._meetingDate).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}
              </div>
            </div>
            <div className="rem-card-actions">
              {!t.done ? (
                <>
                  <button className="rem-btn notify" onClick={() => sendNotification(t)} title="Send notification">
                    🔔
                  </button>
                  <button className="rem-btn done-btn" onClick={() => markDone(t)}>
                    ✓ Done
                  </button>
                </>
              ) : (
                <button className="rem-btn undo-btn" onClick={() => undoDone(t)}>
                  ↩ Undo
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ADD MODAL */}
      {modal && (
        <div className="rem-modal-overlay" onClick={() => setModal(false)}>
          <div className="rem-modal" onClick={e => e.stopPropagation()}>
            <div className="rem-modal-head">
              <h2>Add Manual Reminder</h2>
              <button onClick={() => setModal(false)}>✕</button>
            </div>
            <div className="rem-modal-body">
              <div className="rem-field">
                <label>Task *</label>
                <input placeholder="What needs to be done?" value={newTask.task}
                  onChange={e => setNewTask({...newTask, task: e.target.value})}/>
              </div>
              <div className="rem-field">
                <label>Assigned To</label>
                <input placeholder="Person's name" value={newTask.assignee}
                  onChange={e => setNewTask({...newTask, assignee: e.target.value})}/>
              </div>
              <div className="rem-field">
                <label>Deadline</label>
                <input placeholder="e.g. Friday, May 23" value={newTask.deadline}
                  onChange={e => setNewTask({...newTask, deadline: e.target.value})}/>
              </div>
              <div className="rem-field">
                <label>Priority</label>
                <div className="priority-row">
                  {['high','medium','low'].map(p => (
                    <button key={p}
                      className={`pri-btn ${newTask.priority===p?'active':''}`}
                      style={newTask.priority===p ? {
                        background: PRIORITY_BG[p],
                        color: PRIORITY_COLOR[p],
                        borderColor: PRIORITY_COLOR[p]
                      } : {}}
                      onClick={() => setNewTask({...newTask, priority: p})}>
                      {p==='high'?'🔴':p==='medium'?'🟡':'🟢'} {p}
                    </button>
                  ))}
                </div>
              </div>
              <button className="rem-submit" onClick={addManual}>🔔 Add Reminder</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="rem-toast">{toast}</div>}
    </div>
  );
}
