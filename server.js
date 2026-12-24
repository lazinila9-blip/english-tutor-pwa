import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const MAX_TEXT_LENGTH = 20000;
const MAX_BODY_LENGTH = 5000000;

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

function sendJson(response, status, payload) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(payload));
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let body = '';
    let tooLarge = false;
    request.on('data', (chunk) => {
      if (body.length + chunk.length > MAX_BODY_LENGTH) {
        tooLarge = true;
        return;
      }
      body += chunk;
    });
    request.on('end', () => {
      if (tooLarge) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        return;
      }
      try {
        resolve(JSON.parse(body || '{}'));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    request.on('error', reject);
  });
}

export async function translateWithMistral(text, options = {}) {
  const apiKey = options.apiKey ?? process.env.MISTRAL_API_KEY;
  const model = options.model ?? process.env.MISTRAL_MODEL;
  const fetchImpl = options.fetchImpl ?? fetch;
  if (!apiKey || !model) {
    const error = new Error('AI translation is not configured');
    error.code = 'AI_NOT_CONFIGURED';
    throw error;
  }
  if (typeof text !== 'string' || !text.trim()) {
    const error = new Error('Text is required');
    error.code = 'INVALID_TEXT';
    throw error;
  }
  if (text.length > MAX_TEXT_LENGTH) {
    const error = new Error('Text is too long');
    error.code = 'TEXT_TOO_LONG';
    throw error;
  }
  const response = await fetchImpl('https://api.mistral.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages: [
        {
          role: 'system',
          content: 'Translate the following English text into Russian. Preserve paragraphs and formatting. Return only the translation.'
        },
        { role: 'user', content: text }
      ]
    })
  });
  if (!response.ok) {
    const error = new Error(`Mistral API returned ${response.status}`);
    error.code = 'AI_REQUEST_FAILED';
    throw error;
  }
  const data = await response.json();
  const translation = data.choices?.[0]?.message?.content;
  if (!translation) {
    const error = new Error('Mistral API returned no translation');
    error.code = 'AI_REQUEST_FAILED';
    throw error;
  }
  return translation;
}

async function serveStatic(request, response, pathname) {
  const requestedPath = pathname === '/' ? '/index.html' : pathname;
  const filePath = path.resolve(root, `.${decodeURIComponent(requestedPath)}`);
  if (!filePath.startsWith(`${root}${path.sep}`)) {
    sendJson(response, 403, { error: 'Forbidden' });
    return;
  }
  try {
    const content = await fs.readFile(filePath);
    response.writeHead(200, {
      'Content-Type': mimeTypes[path.extname(filePath)] || 'application/octet-stream'
    });
    response.end(request.method === 'HEAD' ? undefined : content);
  } catch {
    sendJson(response, 404, { error: 'Not found' });
  }
}

export function createAppServer() {
  return http.createServer(async (request, response) => {
    const url = new URL(request.url, 'http://localhost');
    if (url.pathname === '/api/health' && request.method === 'GET') {
      sendJson(response, 200, {
        ok: true,
        aiConfigured: Boolean(process.env.MISTRAL_API_KEY && process.env.MISTRAL_MODEL)
      });
      return;
    }
    if (url.pathname === '/api/translate' && request.method === 'POST') {
      try {
        const body = await readJson(request);
        const translation = await translateWithMistral(body.text);
        sendJson(response, 200, { translation });
      } catch (error) {
        if (error.code === 'AI_NOT_CONFIGURED') {
          sendJson(response, 503, {
            error: 'AI translation is not configured. Set MISTRAL_API_KEY and MISTRAL_MODEL.'
          });
        } else if (error.code === 'TEXT_TOO_LONG') {
          sendJson(response, 413, { error: 'Text is too long. Limit is 20000 characters.' });
        } else if (error.code === 'PAYLOAD_TOO_LARGE') {
          sendJson(response, 413, { error: 'Request body is too large.' });
        } else if (error.code === 'INVALID_JSON' || error.code === 'INVALID_TEXT') {
          sendJson(response, 400, { error: 'Valid text is required.' });
        } else {
          sendJson(response, 502, { error: 'AI translation failed.' });
        }
      }
      return;
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      sendJson(response, 405, { error: 'Method not allowed' });
      return;
    }
    await serveStatic(request, response, url.pathname);
  });
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  const port = Number(process.env.PORT || 8080);
  const host = process.env.HOST || '127.0.0.1';
  createAppServer().listen(port, host, () => {
    console.log(`EconLingua is running on http://${host}:${port}`);
  });
}
