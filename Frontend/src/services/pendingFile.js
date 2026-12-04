/* Client-side handoff for the dashboard quick-upload card: the Dashboard has
   no upload logic of its own — it stores the dropped file here and routes to
   /analyze, which owns the real upload flow. Presentation-layer only. */
let pending = null;

export function setPendingFile(file) {
  pending = file;
}

export function takePendingFile() {
  const f = pending;
  pending = null;
  return f;
}
