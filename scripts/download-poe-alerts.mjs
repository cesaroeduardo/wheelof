import fs from 'node:fs';
import path from 'node:path';

const CLIENT_ID = 'Pb72ranhoyt6gw7hM7TkzUItXlMWSNSo';
const USER_ID = 150074521;
const OUTPUT_DIR = path.resolve('sounds/poe-alerts');

async function fetchJson(url, headers = {}) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return res.json();
}

async function downloadFile(url, dest, headers = {}) {
  const res = await fetch(url, { headers, redirect: 'follow' });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  const buffer = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buffer);
}

async function fetchUserTracks() {
  const url = `https://api-v2.soundcloud.com/users/${USER_ID}/tracks?client_id=${CLIENT_ID}&limit=20`;
  const data = await fetchJson(url);
  return data.collection ?? [];
}

function getProgressiveTranscoding(track) {
  return track.media?.transcodings?.find(
    (t) => t.format?.protocol === 'progressive' && t.preset === 'mp3_0_0',
  );
}

async function resolveStreamUrl(transcodingUrl, trackAuthorization) {
  const url = new URL(transcodingUrl);
  url.searchParams.set('client_id', CLIENT_ID);
  url.searchParams.set('track_authorization', trackAuthorization);

  const data = await fetchJson(url.toString());
  if (!data.url) throw new Error(`no stream url for ${transcodingUrl}`);
  return data.url;
}

async function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const tracks = (await fetchUserTracks())
    .filter((track) => track.title?.startsWith('AlertSound') && track.media)
    .sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }));
  console.log(`Found ${tracks.length} tracks`);

  for (const track of tracks) {
    const filename = `${track.title.replace(/[^\w.-]+/g, '_')}.mp3`;
    const dest = path.join(OUTPUT_DIR, filename);
    if (fs.existsSync(dest)) {
      console.log(`Skipping ${filename} (already exists)`);
      continue;
    }

    const transcoding = getProgressiveTranscoding(track);
    if (!transcoding) {
      console.warn(`Skipping ${track.title}: no progressive mp3 transcoding`);
      continue;
    }

    const streamUrl = await resolveStreamUrl(transcoding.url, track.track_authorization);
    console.log(`Downloading ${filename}...`);
    await downloadFile(streamUrl, dest);
    console.log(`Saved ${dest}`);
  }

  console.log('Done.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
