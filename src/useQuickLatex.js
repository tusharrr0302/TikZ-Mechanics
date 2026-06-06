import { useState, useCallback } from 'react';

// Use Vite proxy in dev (/api/quicklatex → https://quicklatex.com/latex3.f)
// This bypasses browser CORS restrictions.
const QUICKLATEX_URL = '/api/quicklatex';

/**
 * The raw QuickLaTeX API uses:
 *   - 'preamble': \usepackage commands (separate field)
 *   - 'formula':  the actual LaTeX content to render
 */
const TIKZ_PREAMBLE = [
  '\\usepackage{tikz}',
  '\\usetikzlibrary{decorations.pathmorphing,decorations.markings,arrows,arrows.meta,calc,patterns,positioning,shapes.geometric,shapes.misc}',
].join('\n');

function buildFormula(tikzCode) {
  return `\\begin{tikzpicture}\n${tikzCode}\n\\end{tikzpicture}`;
}

/**
 * Parses the QuickLaTeX plain-text response.
 * Format: "0 <image_url> <width> <height>" on success
 *         "1\n<error message>" on failure
 */
function parseResponse(text) {
  const trimmed = text.trim();
  if (trimmed.startsWith('0')) {
    const tokens = trimmed.split(/\s+/);
    const url = tokens[1];
    if (!url || !url.startsWith('http')) {
      return { ok: false, error: 'Received success status but no valid image URL.\n\nRaw response:\n' + trimmed };
    }
    return { ok: true, url };
  } else {
    // error code 1 — rest is the LaTeX error message
    const errorMsg = trimmed.replace(/^1\s*\n?/, '').trim();
    return { ok: false, error: errorMsg || 'Unknown compilation error.' };
  }
}

export function useQuickLatex() {
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
  const [imageUrl, setImageUrl] = useState(null);
  const [error, setError] = useState(null);
  const [renderTime, setRenderTime] = useState(null);

  const render = useCallback(async (tikzCode) => {
    if (!tikzCode.trim()) return;

    setStatus('loading');
    setImageUrl(null);
    setError(null);
    setRenderTime(null);

    const formula = buildFormula(tikzCode);
    const t0 = performance.now();

    // QuickLaTeX raw API: preamble and formula are separate fields
    const params = [
      ['formula', formula],
      ['preamble', TIKZ_PREAMBLE],
      ['fsize', '17px'],
      ['fcolor', '000000'],
      ['mode', '0'],
      ['out', '1'],
      ['remhost', 'quicklatex.com'],
    ];
    const body = params
      .map(([k, v]) => encodeURIComponent(k) + '=' + encodeURIComponent(v))
      .join('&');

    try {
      const res = await fetch(QUICKLATEX_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }

      const text = await res.text();
      const result = parseResponse(text);
      const elapsed = ((performance.now() - t0) / 1000).toFixed(2);

      if (result.ok) {
        setImageUrl(result.url);
        setStatus('success');
        setRenderTime(elapsed);
      } else {
        setError(result.error);
        setStatus('error');
      }
    } catch (err) {
      const elapsed = ((performance.now() - t0) / 1000).toFixed(2);
      setError(
        `Network error: ${err.message}\n\n` +
        `Note: If you see a CORS error, try installing a browser extension\n` +
        `like "CORS Unblock" or use a proxy. The QuickLaTeX API may\n` +
        `restrict cross-origin requests from browsers.`
      );
      setStatus('error');
      setRenderTime(elapsed);
    }
  }, []);

  const reset = useCallback(() => {
    setStatus('idle');
    setImageUrl(null);
    setError(null);
    setRenderTime(null);
  }, []);

  return { status, imageUrl, error, renderTime, render, reset };
}
