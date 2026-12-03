/**
 * Content-Security-Policy for the built site. GitHub Pages cannot send headers,
 * so it goes into each page as a <meta> tag. Inline scripts are allowed one by
 * one, by hash, computed from the build itself.
 *
 * It applies to production builds only (`npm start` has no policy). A new
 * outside service has to be added to the lists below, or the browser blocks it.
 */
const crypto = require("crypto");

const POLICY = {
  "default-src": ["'self'"],
  "script-src": [
    "'self'",
    "https://www.googletagmanager.com",
    // reCAPTCHA Enterprise, used by Firebase App Check.
    "https://www.google.com/recaptcha/",
    "https://www.gstatic.com/recaptcha/"
  ],
  "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
  "font-src": ["'self'", "data:", "https://fonts.gstatic.com"],
  "img-src": ["'self'", "data:", "blob:", "https:"],
  "connect-src": [
    "'self'",
    "https://firestore.googleapis.com",
    "https://content-firebaseappcheck.googleapis.com",
    "https://www.google.com",
    "https://www.googletagmanager.com",
    "https://*.googletagmanager.com",
    "https://*.google-analytics.com",
    "https://*.analytics.google.com"
  ],
  "frame-src": ["https://www.google.com", "https://recaptcha.google.com"],
  "worker-src": ["'self'", "blob:"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "upgrade-insecure-requests": []
};

// Inline scripts the browser would execute: no src, and not a data block.
function inlineScriptHashes(html) {
  const hashes = [];
  const tag = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  const withoutComments = html.replace(/<!--[\s\S]*?-->/g, "");
  let match;
  while ((match = tag.exec(withoutComments))) {
    const [, attributes, body] = match;
    if (/\bsrc\s*=/.test(attributes) || /type\s*=\s*["']?application\/(ld\+)?json/i.test(attributes)) continue;
    // Browsers hash the text after normalising line endings.
    const text = body.replace(/\r\n?/g, "\n");
    hashes.push(`'sha256-${crypto.createHash("sha256").update(text, "utf8").digest("base64")}'`);
  }
  return hashes;
}

function withCsp(html) {
  const content = Object.entries(POLICY)
    .map(([name, values]) => {
      const all = name === "script-src" ? [...values, ...inlineScriptHashes(html)] : values;
      return [name, ...all].join(" ");
    })
    .join("; ");
  const charset = /<meta\s+charset=[^>]*>/i;
  if (!charset.test(html)) throw new Error("csp: <meta charset> not found");
  return html.replace(charset, (found) => `${found}<meta http-equiv="Content-Security-Policy" content="${content}"/>`);
}

module.exports = { withCsp, inlineScriptHashes };
