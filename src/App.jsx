import { useState, useRef, useEffect, useCallback } from 'react';
import { PRESETS } from './presets';
import { useQuickLatex } from './useQuickLatex';

// ─── Toast helper ────────────────────────────────────────────────────────────
function useToast() {
  const [toasts, setToasts] = useState([]);
  const show = useCallback((msg, type = 'info') => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 2800);
  }, []);
  return { toasts, show };
}

// ─── Line Numbers ─────────────────────────────────────────────────────────────
function LineNumbers({ code }) {
  const count = code.split('\n').length;
  return (
    <div className="line-numbers" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="line-number">{i + 1}</span>
      ))}
    </div>
  );
}

// ─── Code Editor ──────────────────────────────────────────────────────────────
function CodeEditor({ value, onChange, onRender }) {
  const textareaRef = useRef(null);

  const handleKeyDown = useCallback((e) => {
    // Tab key → insert 2 spaces
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.target;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const newVal = value.substring(0, start) + '  ' + value.substring(end);
      onChange(newVal);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 2;
      });
    }
    // Ctrl/Cmd + Enter → render
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onRender();
    }
    // Auto-close braces
    const pairs = { '{': '}', '(': ')', '[': ']' };
    if (pairs[e.key]) {
      e.preventDefault();
      const el = e.target;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const selected = value.substring(start, end);
      const newVal =
        value.substring(0, start) +
        e.key + selected + pairs[e.key] +
        value.substring(end);
      onChange(newVal);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 1 + selected.length;
      });
    }
  }, [value, onChange, onRender]);

  return (
    <div className="editor-wrapper">
      <LineNumbers code={value} />
      <textarea
        ref={textareaRef}
        id="tikz-editor"
        className="code-textarea"
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        spellCheck={false}
        autoCorrect="off"
        autoCapitalize="off"
        placeholder={`% Paste your TikZ code here\n% Everything inside \\begin{tikzpicture}...\\end{tikzpicture}\n\n% Press Ctrl+Enter to render`}
        aria-label="TikZ code editor"
      />
    </div>
  );
}

// ─── Preview Panel Content ────────────────────────────────────────────────────
function PreviewContent({ status, imageUrl, error }) {
  if (status === 'idle') {
    return (
      <div className="preview-empty">
        <div className="preview-empty-icon">📐</div>
        <h3>No diagram rendered yet</h3>
        <p>
          Write or paste your TikZ code in the editor,
          then press <span className="preview-kbd">⌘ Enter</span> or click{' '}
          <span className="preview-kbd">Render</span> to compile.
        </p>
      </div>
    );
  }

  if (status === 'loading') {
    return (
      <div className="preview-loading">
        <div className="spinner" role="status" aria-label="Rendering diagram" />
        <span className="loading-text">
          Compiling with QuickLaTeX
          <span className="loading-dots" />
        </span>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="preview-error">
        <div className="error-header">
          <div className="error-badge">
            <span>✕</span>
            <span>Compilation Error</span>
          </div>
        </div>
        <pre className="error-message">{error}</pre>
      </div>
    );
  }

  if (status === 'success' && imageUrl) {
    return (
      <div className="preview-image-wrap">
        <img
          src={imageUrl}
          alt="Rendered TikZ diagram"
          className="rendered-img"
          id="rendered-diagram"
        />
      </div>
    );
  }

  return null;
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [code, setCode] = useState(PRESETS[0].code);
  const [activePreset, setActivePreset] = useState(PRESETS[0].id);
  const [panelWidth, setPanelWidth] = useState(48); // percent
  const { status, imageUrl, error, renderTime, render } = useQuickLatex();
  const { toasts, show: showToast } = useToast();
  const isDragging = useRef(false);
  const workspaceRef = useRef(null);

  // Auto-render the first preset on mount
  useEffect(() => { render(code); }, []); // eslint-disable-line

  // ── Drag to resize ──────────────────────────────────────────────────────────
  const onDividerMouseDown = useCallback((e) => {
    e.preventDefault();
    isDragging.current = true;

    const onMove = (ev) => {
      if (!isDragging.current || !workspaceRef.current) return;
      const rect = workspaceRef.current.getBoundingClientRect();
      const pct = ((ev.clientX - rect.left) / rect.width) * 100;
      setPanelWidth(Math.min(Math.max(pct, 20), 75));
    };

    const onUp = () => {
      isDragging.current = false;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, []);

  // ── Actions ─────────────────────────────────────────────────────────────────
  const handleRender = useCallback(() => { render(code); }, [render, code]);

  const handlePreset = useCallback((preset) => {
    setCode(preset.code);
    setActivePreset(preset.id);
    render(preset.code);
  }, [render]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(code).then(
      () => showToast('Code copied!', 'success'),
      () => showToast('Copy failed', 'error'),
    );
  }, [code, showToast]);

  const handleClear = useCallback(() => {
    setCode('');
    setActivePreset(null);
  }, []);

  const charCount = code.length;
  const lineCount = code.split('\n').length;

  const statusDotClass =
    status === 'loading' ? 'loading' :
    status === 'success' ? 'online'  :
    status === 'error'   ? 'error'   : '';

  const statusLabel =
    status === 'loading' ? 'Rendering…' :
    status === 'success' ? `Ready${renderTime ? ` · ${renderTime}s` : ''}` :
    status === 'error'   ? 'Error'      : 'Idle';

  return (
    <div className="app-shell">
      {/* ── Header ── */}
      <header className="header" role="banner">
        <div className="header-brand">
          <div className="header-logo" aria-hidden="true">TZ</div>
          <div>
            <div className="header-title">TikZ Mechanics Studio</div>
            <div className="header-subtitle">LaTeX Physics Diagram Renderer</div>
          </div>
        </div>
        <div className="header-right">
          <div className="status-badge" aria-live="polite">
            <span className={`status-dot ${statusDotClass}`} />
            {statusLabel}
          </div>
        </div>
      </header>

      {/* ── Workspace ── */}
      <main className="workspace" ref={workspaceRef} role="main">

        {/* ── Editor Panel ── */}
        <section
          className="editor-panel"
          style={{ width: `${panelWidth}%` }}
          aria-label="TikZ code editor panel"
        >
          {/* Panel header */}
          <div className="panel-header">
            <div className="panel-title">
              <span className="panel-title-dot" />
              Editor
            </div>
            <div className="panel-actions">
              <button
                id="copy-btn"
                className="icon-btn"
                onClick={handleCopy}
                title="Copy code (Ctrl+C)"
                aria-label="Copy code"
              >⎘</button>
              <button
                id="clear-btn"
                className="icon-btn"
                onClick={handleClear}
                title="Clear editor"
                aria-label="Clear editor"
              >✕</button>
            </div>
          </div>

          {/* Presets */}
          <div className="presets-strip" role="navigation" aria-label="Preset examples">
            <div className="presets-label">Presets</div>
            <div className="presets-grid">
              {PRESETS.map(p => (
                <button
                  key={p.id}
                  id={`preset-${p.id}`}
                  className={`preset-btn ${activePreset === p.id ? 'active' : ''}`}
                  onClick={() => handlePreset(p)}
                  title={p.label}
                  aria-pressed={activePreset === p.id}
                >
                  <span className="preset-icon" aria-hidden="true">{p.icon}</span>
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Editor */}
          <CodeEditor
            value={code}
            onChange={(v) => { setCode(v); setActivePreset(null); }}
            onRender={handleRender}
          />

          {/* Footer */}
          <div className="editor-footer">
            <span className="editor-meta">{lineCount} lines · {charCount} chars</span>
            <button
              id="render-btn"
              className="render-btn"
              onClick={handleRender}
              disabled={status === 'loading' || !code.trim()}
              aria-label="Render TikZ diagram"
            >
              <span className="btn-icon" aria-hidden="true">
                {status === 'loading' ? '⟳' : '▶'}
              </span>
              {status === 'loading' ? 'Rendering…' : 'Render'}
            </button>
          </div>
        </section>

        {/* ── Divider ── */}
        <div
          className={`divider ${isDragging.current ? 'dragging' : ''}`}
          onMouseDown={onDividerMouseDown}
          role="separator"
          aria-label="Drag to resize panels"
          tabIndex={0}
        />

        {/* ── Preview Panel ── */}
        <section
          className="preview-panel"
          aria-label="Rendered diagram preview"
        >
          <div className="panel-header">
            <div className="panel-title">
              <span className="panel-title-dot" style={{ background: status === 'success' ? '#4ade80' : status === 'error' ? '#f87171' : 'var(--amber)' }} />
              Preview
            </div>
            <div className="panel-actions">
              {status === 'success' && imageUrl && (
                <a
                  id="download-btn"
                  className="download-btn"
                  href={imageUrl}
                  download="tikz-diagram.png"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Download rendered diagram"
                >
                  ↓ Download PNG
                </a>
              )}
            </div>
          </div>

          <div className="preview-content" id="preview-area">
            <PreviewContent
              status={status}
              imageUrl={imageUrl}
              error={error}
            />
          </div>

          <div className="preview-footer">
            <span className="preview-meta" aria-live="polite">
              {status === 'success' && renderTime
                ? `Rendered in ${renderTime}s via QuickLaTeX`
                : status === 'error'
                ? 'Compilation failed — check LaTeX syntax'
                : 'QuickLaTeX render engine · quicklatex.com'}
            </span>
            <span className="preview-meta" style={{ color: 'var(--amber-dim)' }}>
              ⌘⏎ to render
            </span>
          </div>
        </section>
      </main>

      {/* ── Toast Notifications ── */}
      <div className="toast-container" role="alert" aria-live="polite">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type}`}>{t.msg}</div>
        ))}
      </div>
    </div>
  );
}
