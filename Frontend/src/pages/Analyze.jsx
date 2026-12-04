import { useEffect, useRef, useState } from 'react';
import { postAnalyze } from '../services/api.js';
import { takePendingFile } from '../services/pendingFile.js';
import { formatBytes } from '../utils/format.js';
import { useToast } from '../components/Toast.jsx';
import Dropzone, { isValidCapture } from '../components/Dropzone.jsx';
import ResultCard from '../components/ResultCard.jsx';

const MAX_MB = 200;
const MAX_BYTES = MAX_MB * 1024 * 1024;

export default function Analyze() {
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [phase, setPhase] = useState('idle'); // idle | uploading | analyzing | done
  const [progress, setProgress] = useState(0);
  const [analysis, setAnalysis] = useState(null);
  const [historyNotice, setHistoryNotice] = useState('');
  const [resetKey, setResetKey] = useState(0);
  const toast = useToast();

  // File handed off from the Dashboard quick-upload card.
  useEffect(() => {
    const pending = takePendingFile();
    if (pending) {
      if (!isValidCapture(pending.name)) setError('Please select a PCAP or PCAPNG file.');
      else setFile(pending);
    }
  }, []);

  function pick(f) {
    setError('');
    setAnalysis(null);
    setHistoryNotice('');
    if (!f) return;
    if (!isValidCapture(f.name)) {
      const msg = 'Please select a PCAP or PCAPNG file.';
      setError(msg);
      toast(msg, 'error');
      return;
    }
    if (f.size === 0) {
      const msg = 'The selected file is empty.';
      setError(msg);
      toast(msg, 'error');
      return;
    }
    if (f.size > MAX_BYTES) {
      const msg = `This file is larger than the allowed upload limit (${MAX_MB} MB).`;
      setError(msg);
      toast(msg, 'error');
      return;
    }
    setFile(f);
  }

  async function onAnalyze() {
    if (!file || phase === 'uploading' || phase === 'analyzing') return;
    setError('');
    setPhase('uploading');
    setProgress(0);
    try {
      const res = await postAnalyze(file, (p) => {
        setProgress(p);
        if (p >= 100) setPhase('analyzing');
      });
      setPhase('analyzing');
      setAnalysis(res.analysis);
      if (res.historyNotice) setHistoryNotice(res.historyNotice);
      setPhase('done');
      toast(`Analysis complete: ${res.analysis.predictedLabel}`, 'success');
    } catch (e) {
      setPhase('idle');
      setError(e.message);
      toast(e.message, 'error');
    }
  }

  function reset() {
    setFile(null);
    setError('');
    setAnalysis(null);
    setHistoryNotice('');
    setPhase('idle');
    setProgress(0);
    setResetKey((k) => k + 1);
  }

  const busy = phase === 'uploading' || phase === 'analyzing';

  return (
    <div className="container">
      <div className="card">
        <h1>Analyze Traffic</h1>
        <p className="muted">Upload one network capture (.pcap or .pcapng, up to {MAX_MB} MB).</p>

        <Dropzone onFile={pick} progress={phase === 'uploading' ? progress : null} disabled={busy} resetKey={resetKey} />

        {file && (
          <div className="card" style={{ margin: '12px 0' }}>
            <p>
              <strong>{file.name}</strong> — {formatBytes(file.size)}
            </p>
            <button type="button" className="btn secondary" onClick={reset} disabled={busy}>
              Remove file
            </button>
          </div>
        )}

        {error && (
          <div className="alert error" role="alert">
            {error}
          </div>
        )}

        <button type="button" className="btn" onClick={onAnalyze} disabled={!file || busy}>
          {busy ? 'Analyzing…' : 'Analyze Traffic'}
        </button>

        {phase === 'uploading' && (
          <p aria-live="polite">
            <span className="spinner" aria-hidden="true" /> Uploading file… {progress}%
          </p>
        )}
        {phase === 'analyzing' && !analysis && (
          <p aria-live="polite">
            <span className="spinner" aria-hidden="true" /> Analyzing… reading network packets, extracting features,
            and running the model.
          </p>
        )}
      </div>

      {historyNotice && <div className="alert info">{historyNotice}</div>}

      {analysis && (
        <div>
          <ResultCard analysis={analysis} />
          <div className="card">
            <button type="button" className="btn secondary" onClick={reset}>
              Start New Analysis
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
