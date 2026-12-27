import { createHmac, randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { ExpressPeerServer } from 'peer';

const port = Number(process.env.PORT || 8080);
const buildDirectory = fileURLToPath(new URL('../build/', import.meta.url));
const cloudflareKey = process.env.CF_TURN_KEY_ID;
const cloudflareSecret = process.env.CF_TURN_KEY_SECRET;
const turnSecret = process.env.TURN_SHARED_SECRET;
const turnUrls = (process.env.TURN_URLS || '').split(',').map(url => url.trim()).filter(Boolean);
const cloudflareTurn = Boolean(cloudflareKey && cloudflareSecret);
const coturn = Boolean(turnSecret && turnUrls.length);
const credentialLifetime = 24 * 60 * 60;
const iceRequests = new Map();

if (process.env.REQUIRE_TURN === 'true' && !cloudflareTurn && !coturn) {
  throw new Error('TURN is required. Set CF_TURN_KEY_ID and CF_TURN_KEY_SECRET, or TURN_URLS and TURN_SHARED_SECRET.');
}
if ((cloudflareKey && !cloudflareSecret) || (!cloudflareKey && cloudflareSecret)) {
  throw new Error('Both Cloudflare TURN key settings are required.');
}
if ((turnSecret && !turnUrls.length) || (!turnSecret && turnUrls.length)) {
  throw new Error('Both TURN_URLS and TURN_SHARED_SECRET are required.');
}
if (turnUrls.some(url => !/^turns?:[^\s]+$/i.test(url))) {
  throw new Error('TURN_URLS must contain turn: or turns: URLs.');
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
const server = createServer(app);
const peerServer = ExpressPeerServer(server, { path: '/', proxied: true, allow_discovery: false });
app.use('/peerjs', peerServer);

app.get('/healthz', (_request, response) => response.status(200).send('ok'));
app.get('/api/ice', (request, response, next) => {
  const now = Date.now();
  const bucket = iceRequests.get(request.ip);
  if (!bucket || now - bucket.since > 60_000) {
    iceRequests.set(request.ip, { since: now, count: 1 });
  } else if (++bucket.count > 30) {
    return response.status(429).json({ error: 'Too many ICE requests' });
  }
  next();
}, async (_request, response) => {
  response.set('Cache-Control', 'no-store');
  try {
    let iceServers;
    if (cloudflareTurn) {
      const upstream = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${encodeURIComponent(cloudflareKey)}/credentials/generate-ice-servers`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${cloudflareSecret}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ttl: credentialLifetime }),
        signal: AbortSignal.timeout(8000),
      });
      if (!upstream.ok) throw new Error(`TURN credential service returned ${upstream.status}`);
      ({ iceServers } = await upstream.json());
    } else if (coturn) {
      const username = `${Math.floor(Date.now() / 1000) + credentialLifetime}:${randomUUID()}`;
      const credential = createHmac('sha1', turnSecret).update(username).digest('base64');
      iceServers = [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: turnUrls, username, credential },
      ];
    } else {
      iceServers = [{ urls: 'stun:stun.l.google.com:19302' }];
    }
    if (!Array.isArray(iceServers) || !iceServers.length) throw new Error('No ICE servers returned');
    response.json({ iceServers });
  } catch (error) {
    console.error('ICE configuration failed:', error.message);
    response.status(503).json({ error: 'ICE configuration unavailable' });
  }
});
setInterval(() => {
  const cutoff = Date.now() - 60_000;
  for (const [ip, bucket] of iceRequests) if (bucket.since < cutoff) iceRequests.delete(ip);
}, 60_000).unref();

app.use(express.static(buildDirectory, { index: 'index.html' }));
server.listen(port, '0.0.0.0', () => {
  console.log(`BBQ City listening on ${port}; TURN mode: ${cloudflareTurn ? 'Cloudflare' : coturn ? 'coturn' : 'STUN only'}`);
});
