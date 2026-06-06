/**
 * Vercel Serverless Function — QuickLaTeX Proxy
 *
 * Routes: POST /api/quicklatex
 *
 * Forwards the request to https://quicklatex.com/latex3.f,
 * bypassing browser CORS restrictions for deployed environments.
 * In local dev, Vite's proxy handles this instead.
 */

// Disable Vercel's automatic body parsing so we can forward the raw
// application/x-www-form-urlencoded body as-is to QuickLaTeX.
export const config = {
  api: {
    bodyParser: false,
  },
};

const QUICKLATEX_UPSTREAM = 'https://quicklatex.com/latex3.f';

export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== 'POST') {
    res.status(405).setHeader('Allow', 'POST').end('Method Not Allowed');
    return;
  }

  // Read the raw request body
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const rawBody = Buffer.concat(chunks).toString('utf-8');

  try {
    const upstream = await fetch(QUICKLATEX_UPSTREAM, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'TikZMechanicsStudio/1.0',
      },
      body: rawBody,
    });

    const text = await upstream.text();

    res
      .status(200)
      .setHeader('Content-Type', 'text/plain; charset=utf-8')
      .setHeader('Access-Control-Allow-Origin', '*')
      .send(text);
  } catch (err) {
    console.error('[quicklatex proxy] upstream error:', err);
    res.status(502).send(`1\nProxy error: ${err.message}`);
  }
}
