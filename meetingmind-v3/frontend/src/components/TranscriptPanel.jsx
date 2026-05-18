import { useState, useRef } from 'react';
import './TranscriptPanel.css';

const SAMPLES = {
  standup: `Daily Standup — May 17, 2025\n\nRavi: Yesterday I completed the user authentication module. Today I will work on the profile page. No blockers.\n\nPriya: I was stuck on the payment gateway but resolved it. Today I will finish the checkout flow. I need the Stripe API keys from Arjun by end of day.\n\nKiran: Reviewed and merged two PRs. Today focusing on database optimization. Waiting for DevOps to set up staging server.\n\nArjun: The product demo moved from Thursday to Friday. Will share API keys with Priya by 3 PM. Everyone must update task tracker by 6 PM daily.\n\nTeam decision: Extending sprint by one day. Standups moved from 9 AM to 9:30 AM.`,

  project: `Project Planning Meeting — May 17, 2025\nAttendees: Sneha (PM), Dev, Meera, Aditya, Rahul\n\nSneha: We have 3 weeks to ship the MVP. Dev can you own the backend API?\n\nDev: Yes core endpoints ready by May 23rd. I need the database schema from Meera by Monday.\n\nMeera: Confirmed schema by Monday 6 PM. I will handle frontend targeting completion by May 27th. Rahul can you help with dashboard?\n\nRahul: I will finish the analytics dashboard by May 25th.\n\nAditya: I will own QA. After integration I need 4 days for testing from May 28th to 31st.\n\nSneha: Tech stack is final React Node.js PostgreSQL. No changes after today. Weekly sync every Friday 4 PM. Aditya set up testing environment this week.`,

  client: `Client Call — TechCorp — May 17, 2025\n\nClient Mr Sharma: We need the mobile app before June 15th. Hard deadline.\n\nPM Divya: We deliver core features by June 10th giving 5 day buffer.\n\nClient: We want push notifications in this phase.\n\nDivya: Rohan owns push notifications done by June 5th. Aisha leads UI redesign. We need the brand kit from your team by this Friday.\n\nClient: Brand kit by Thursday. We want weekly progress reports every Monday.\n\nDivya: Reports every Monday 10 AM confirmed. Dark mode added to scope. Budget revision sent by tomorrow.\n\nClient: Next call May 23rd at 3 PM.`,

  hr: `HR Quarterly Review — May 17, 2025\n\nNeha HR Head: Appraisal cycle starts June 1 to 15. Performance review forms to all team leads by May 20th.\n\nLakshmi Finance: 12 percent average increment pool approved. Range 8 to 20 percent. Letters go out by June 20th.\n\nSuresh Ops: New office floor ready July 1st. Need 15 new hires which are 8 engineers 4 support and 3 ops. Recruitment start immediately.\n\nNeha: Job descriptions posted by May 18th. Hiring complete by June 25th.\n\nVijay Engineering: Mandatory skill development every 2nd Saturday from June.\n\nDecisions: WFH max 2 days per week from June 1st. Annual outing approved August budget 2 lakhs. Switching to Star Health insurance by July 1st.`
};

export default function TranscriptPanel({ onAnalyze, loading }) {
  const [tab, setTab] = useState('text');
  const [transcript, setTranscript] = useState('');
  const [file, setFile] = useState(null);
  const [recording, setRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const [ytUrl, setYtUrl] = useState('');
  const [ytStatus, setYtStatus] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef();
  const mediaRef = useRef();
  const timerRef = useRef();
  const chunksRef = useRef([]);

  function loadSample(key) {
    setTranscript(SAMPLES[key]);
    setTab('text');
  }

  function handleFile(f) {
    if (!f) return;
    setFile(f);
  }

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = e => chunksRef.current.push(e.data);
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const f = new File([blob], 'recording.webm', { type: 'audio/webm' });
        stream.getTracks().forEach(t => t.stop());
        clearInterval(timerRef.current);
        onAnalyze(null, f, 'recording');
      };
      mr.start();
      mediaRef.current = mr;
      setRecording(true);
      setRecSeconds(0);
      timerRef.current = setInterval(() => setRecSeconds(s => s + 1), 1000);
    } catch {
      alert('Microphone access denied. Please allow microphone in browser settings.');
    }
  }

  function stopRecording() {
    mediaRef.current?.stop();
    setRecording(false);
    clearInterval(timerRef.current);
  }

  async function handleYoutubeAnalyze() {
    if (!ytUrl.trim()) { setYtStatus('⚠️ Please paste a YouTube URL first.'); return; }
    setYtStatus('⏳ Fetching transcript from YouTube...');
    try {
      const res = await fetch('/api/meetings/youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: ytUrl })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setYtStatus('✅ Transcript fetched! Analyzing with Groq AI...');
      onAnalyze(data.transcript, null, 'youtube');
      setTimeout(() => setYtStatus(''), 3000);
    } catch (err) {
      setYtStatus('⚠️ ' + err.message);
    }
  }

  function handleAudioAnalyze() {
    if (!file) { alert('Please upload an audio or video file first.'); return; }
    onAnalyze(null, file, 'audio');
  }

  function handleTextAnalyze() {
    if (!transcript.trim() || transcript.trim().length < 10) {
      alert('Please paste a meeting transcript first.');
      return;
    }
    onAnalyze(transcript, null, 'text');
  }

  const fmtTime = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="transcript-panel">

      {/* TABS */}
      <div className="tabs">
        {[
          { id: 'text',    label: '📝 Text' },
          { id: 'audio',   label: '🎵 Audio/Video' },
          { id: 'record',  label: '🎙️ Record' },
          { id: 'youtube', label: '▶️ YouTube' }
        ].map(t => (
          <button key={t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="panel-body">

        {/* TEXT TAB */}
        {tab === 'text' && (
          <>
            <div className="panel-label">MEETING TRANSCRIPT</div>
            <div className="samples">
              {[
                { key: 'standup', icon: '📋', label: 'Daily Standup' },
                { key: 'project', icon: '🚀', label: 'Project Planning' },
                { key: 'client',  icon: '🤝', label: 'Client Call' },
                { key: 'hr',      icon: '👥', label: 'HR Meeting' }
              ].map(s => (
                <button key={s.key} className="sample-btn" onClick={() => loadSample(s.key)}>
                  {s.icon} {s.label}
                </button>
              ))}
            </div>
            <textarea
              value={transcript}
              onChange={e => setTranscript(e.target.value)}
              placeholder={`Paste your meeting transcript here...\n\nExample:\nRavi: I will complete the report by Friday.\nPriya: I need to fix the UI bug by Wednesday.\nDecision: We are postponing the launch by 2 weeks.`}
            />
            <div className="char-count">{transcript.length.toLocaleString()} characters</div>
            <button className="extract-btn" onClick={handleTextAnalyze} disabled={loading}>
              {loading ? <><div className="btn-spinner" /><span>Analyzing...</span></> : <span>⚡ Extract Intelligence</span>}
            </button>
          </>
        )}

        {/* AUDIO TAB */}
        {tab === 'audio' && (
          <>
            <div className="panel-label">UPLOAD AUDIO OR VIDEO</div>
            {!file ? (
              <div
                className={`drop-zone ${dragOver ? 'dragover' : ''}`}
                onClick={() => fileRef.current.click()}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
              >
                <div className="dz-icon">🎬</div>
                <h3>Drop your audio or video file here</h3>
                <p>AI will transcribe it automatically</p>
                <div className="format-tags">
                  {['MP3', 'MP4', 'WAV', 'M4A', 'WEBM', 'OGG'].map(f => (
                    <span key={f} className="ftag">{f}</span>
                  ))}
                </div>
                <div style={{fontSize:12,color:'#6f5ce8',marginTop:8}}>or click to browse files</div>
              </div>
            ) : (
              <div className="file-preview">
                <span className="fp-icon">{file.type.startsWith('video') ? '🎬' : '🎵'}</span>
                <div className="fp-info">
                  <div className="fp-name">{file.name}</div>
                  <div className="fp-size">{(file.size / 1048576).toFixed(2)} MB — Ready to transcribe</div>
                </div>
                <button className="fp-remove" onClick={() => setFile(null)}>✕</button>
              </div>
            )}
            <input ref={fileRef} type="file" accept="audio/*,video/*" style={{ display: 'none' }} onChange={e => handleFile(e.target.files[0])} />
            <button className="extract-btn" onClick={handleAudioAnalyze} disabled={loading || !file} style={{marginTop:12}}>
              {loading ? <><div className="btn-spinner" /><span>Transcribing & Analyzing...</span></> : <span>🎙️ Transcribe & Extract</span>}
            </button>
          </>
        )}

        {/* RECORD TAB */}
        {tab === 'record' && (
          <>
            <div className="panel-label">LIVE RECORDING</div>
            <div className="record-center">
              {recording && (
                <>
                  <div className="waveform">
                    {[...Array(8)].map((_, i) => (
                      <div key={i} className="wave-bar" style={{ animationDelay: `${i * 0.1}s` }} />
                    ))}
                  </div>
                  <div className="rec-timer">{fmtTime(recSeconds)}</div>
                </>
              )}
              <button
                className={`rec-btn ${recording ? 'recording' : ''}`}
                onClick={recording ? stopRecording : startRecording}
              >
                {recording ? '⏹️' : '🎙️'}
              </button>
              <div className="rec-status">
                {recording
                  ? '🔴 Recording... Click ⏹️ to stop and analyze'
                  : 'Click 🎙️ to start recording your meeting'}
              </div>
              {!recording && (
                <div style={{fontSize:12,color:'#5a5870',textAlign:'center',maxWidth:240,lineHeight:1.6,marginTop:8}}>
                  Your recording will be automatically transcribed and analyzed when you stop.
                </div>
              )}
            </div>
            {loading && (
              <div style={{background:'rgba(111,92,232,0.08)',border:'1px solid rgba(111,92,232,0.2)',borderRadius:8,padding:'10px 14px',fontSize:13,color:'#c4b8ff',margin:'8px 0'}}>
                ⏳ Transcribing and analyzing your recording...
              </div>
            )}
          </>
        )}

        {/* YOUTUBE TAB */}
        {tab === 'youtube' && (
          <>
            <div className="panel-label">YOUTUBE / VIDEO URL</div>
            <div className="yt-wrap">
              <input
                className="yt-input"
                value={ytUrl}
                onChange={e => setYtUrl(e.target.value)}
                placeholder="Paste YouTube URL e.g. https://youtube.com/watch?v=..."
                onKeyDown={e => e.key === 'Enter' && handleYoutubeAnalyze()}
              />
            </div>

            <div style={{background:'#0f0f1a',border:'1px solid rgba(255,255,255,0.07)',borderRadius:10,padding:14,margin:'10px 0'}}>
              <div style={{fontSize:13,fontWeight:600,color:'#eeedf8',marginBottom:10}}>📺 How YouTube extraction works:</div>
              <div style={{fontSize:12,color:'#9896b4',padding:'4px 0',lineHeight:1.6}}>1. Paste any YouTube meeting recording URL above</div>
              <div style={{fontSize:12,color:'#9896b4',padding:'4px 0',lineHeight:1.6}}>2. Click Extract — AI fetches the transcript</div>
              <div style={{fontSize:12,color:'#9896b4',padding:'4px 0',lineHeight:1.6}}>3. Groq AI analyzes and shows tasks, decisions, insights</div>
              <div style={{fontSize:11,color:'#5a5870',marginTop:10,paddingTop:10,borderTop:'1px solid rgba(255,255,255,0.06)',lineHeight:1.6}}>
                💡 For best results: Open the YouTube video → click (...) → Show transcript → copy and paste in Text tab
              </div>
            </div>

            {ytStatus && (
              <div style={{background:'rgba(111,92,232,0.08)',border:'1px solid rgba(111,92,232,0.2)',borderRadius:8,padding:'10px 14px',fontSize:13,color:'#c4b8ff',margin:'8px 0'}}>
                {ytStatus}
              </div>
            )}

            <button className="extract-btn" onClick={handleYoutubeAnalyze} disabled={loading}>
              {loading ? <><div className="btn-spinner" /><span>Extracting & Analyzing...</span></> : <span>▶️ Extract from YouTube</span>}
            </button>
          </>
        )}

      </div>
    </div>
  );
}
