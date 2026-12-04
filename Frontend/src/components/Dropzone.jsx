/* Reusable drag-and-drop zone with .pcap/.pcapng validation, progress bar,
   and clear error messaging. Owns no upload logic: parent passes onFile. */
import { useRef, useState } from 'react';
import { IconUpload } from './icons.jsx';

export const ACCEPT_NOTE = 'Only .pcap or .pcapng files.';

export function isValidCapture(name) {
  const n = String(name || '').toLowerCase();
  return n.endsWith('.pcap') || n.endsWith('.pcapng');
}

export default function Dropzone({ onFile, progress = null, disabled = false, compact = false, resetKey = 0 }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);
  return (
    <div>
      <div
        className={`dropzone${dragging ? ' dragging' : ''}`}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="Upload capture file: drag and drop or press Enter to choose a PCAP file"
        aria-disabled={disabled}
        onClick={() => !disabled && inputRef.current && inputRef.current.click()}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
            e.preventDefault();
            inputRef.current && inputRef.current.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!disabled) onFile(e.dataTransfer.files && e.dataTransfer.files[0]);
        }}
        style={compact ? { padding: '20px 12px' } : undefined}
      >
        <p style={{ margin: '0 0 4px' }}>
          <IconUpload /> <strong>Drag &amp; drop your capture here</strong>
        </p>
        <p className="muted" style={{ margin: '0 0 10px' }}>{ACCEPT_NOTE}</p>
        <button
          type="button"
          className="btn"
          disabled={disabled}
          onClick={(e) => {
            e.stopPropagation();
            inputRef.current && inputRef.current.click();
          }}
        >
          Choose PCAP File
        </button>
        <input
          key={resetKey}
          ref={inputRef}
          type="file"
          accept=".pcap,.pcapng"
          style={{ display: 'none' }}
          aria-label="Choose PCAP file"
          onChange={(e) => onFile(e.target.files && e.target.files[0])}
        />
      </div>
      {progress != null && (
        <div className="progress-track" role="progressbar" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100" aria-label="Upload progress">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      )}
    </div>
  );
}
