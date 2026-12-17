const API_KEY = 'AIzaSyDSLrGnNlNxnFiM5Xtd7JQo2NDIuNfm4y0';
const BASE = 'https://www.googleapis.com/youtube/v3';

export interface Video {
  id: string;
  title: string;
  channelName: string;
  thumbnail: string;
  viewCount: string;
  publishedAt: string;
  duration: string;
}

function parseDuration(iso: string): string {
  if (!iso) return '';
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return '';
  const h = m[1], min = (m[2] || '0').padStart(2, '0'), s = (m[3] || '0').padStart(2, '0');
  return h ? `${h}:${min}:${s}` : `${min}:${s}`;
}

function formatViews(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M views`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K views`;
  return `${n} views`;
}

function mapItem(item: any): Video {
  const s = item.snippet || {};
  const st = item.statistics || {};
  const c = item.contentDetails || {};
  return {
    id: typeof item.id === 'string' ? item.id : item.id?.videoId ?? '',
    title: s.title ?? '',
    channelName: s.channelTitle ?? '',
    thumbnail: s.thumbnails?.high?.url ?? s.thumbnails?.medium?.url ?? '',
    viewCount: formatViews(parseInt(st.viewCount ?? '0')),
    publishedAt: s.publishedAt ?? '',
    duration: parseDuration(c.duration ?? ''),
  };
}

export async function getTrending(): Promise<Video[]> {
  const res = await fetch(
    `${BASE}/videos?part=snippet,statistics,contentDetails&chart=mostPopular&regionCode=ID&maxResults=20&key=${API_KEY}`,
    { next: { revalidate: 300 } }
  );
  if (!res.ok) return [];
  const data = await res.json();
  return (data.items ?? []).map(mapItem);
}

export async function searchVideos(q: string): Promise<Video[]> {
  const res = await fetch(
    `${BASE}/search?part=snippet&q=${encodeURIComponent(q)}&type=video&maxResults=20&key=${API_KEY}`
  );
  if (!res.ok) return [];
  const data = await res.json();
  const ids = (data.items ?? []).map((i: any) => i.id.videoId).join(',');
  if (!ids) return [];
  const detail = await fetch(
    `${BASE}/videos?part=snippet,statistics,contentDetails&id=${ids}&key=${API_KEY}`
  );
  if (!detail.ok) return [];
  const d = await detail.json();
  return (d.items ?? []).map(mapItem);
}

export async function likeVideo(videoId: string, token: string): Promise<boolean> {
  const res = await fetch(
    `${BASE}/videos/rate?id=${videoId}&rating=like`,
    { method: 'POST', headers: { Authorization: `Bearer ${token}` } }
  );
  return res.status === 204;
}

export async function subscribeChannel(channelId: string, token: string): Promise<boolean> {
  const res = await fetch(`${BASE}/subscriptions?part=snippet`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ snippet: { resourceId: { kind: 'youtube#channel', channelId } } }),
  });
  return res.status === 200;
}
