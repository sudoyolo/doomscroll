import { useState, useEffect, useCallback } from 'react';

const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY || '';
const CACHE_KEY = 'doomscroll_shorts_cache';
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

// Topic-based search queries — more reliable than channel IDs
const SEARCH_TOPICS = [
  'trending shorts today',
  'viral shorts 2024',
  'funny shorts compilation',
  'news shorts today',
  'satisfying shorts',
  'amazing facts shorts',
  'comedy shorts',
  'daily dose internet shorts',
];

export function useShorts() {
  const [shorts, setShorts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pageToken, setPageToken] = useState(null);
  const [currentQuery, setCurrentQuery] = useState('');

  const fetchShorts = useCallback(async () => {
    if (!API_KEY) {
      console.warn('DoomScroll: No YouTube API key configured');
      setShorts(getDemoShorts());
      setLoading(false);
      return;
    }

    try {
      // Check cache first
      const cached = getCachedShorts();
      if (cached && cached.items.length > 0) {
        setShorts(cached.items);
        setPageToken(cached.nextPageToken || null);
        setCurrentQuery(cached.query || '');
        setLoading(false);
        return;
      }

      // Pick 3 random topics and fetch from each
      const shuffled = [...SEARCH_TOPICS].sort(() => Math.random() - 0.5);
      const queries = shuffled.slice(0, 3);

      const results = await Promise.allSettled(
        queries.map((q) => fetchByQuery(q))
      );

      const allShorts = [];
      for (const result of results) {
        if (result.status === 'fulfilled' && result.value.items.length > 0) {
          allShorts.push(...result.value.items);
          if (result.value.nextPageToken) {
            setPageToken(result.value.nextPageToken);
            setCurrentQuery(result.value.query);
          }
        } else if (result.status === 'rejected') {
          console.error('DoomScroll API error:', result.reason);
        }
      }

      // Shuffle for a mixed feed
      const mixed = allShorts.sort(() => Math.random() - 0.5);

      if (mixed.length > 0) {
        setShorts(mixed);
        cacheShorts({ items: mixed, nextPageToken: pageToken, query: currentQuery });
      } else {
        console.warn('DoomScroll: No videos returned from API, using demo data');
        setShorts(getDemoShorts());
      }
    } catch (err) {
      console.error('DoomScroll fetch error:', err);
      setError(err.message);
      setShorts(getDemoShorts());
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (!API_KEY) return;

    try {
      // Either use the page token from a previous query or pick a new topic
      const query = currentQuery || SEARCH_TOPICS[Math.floor(Math.random() * SEARCH_TOPICS.length)];
      const result = await fetchByQuery(query, pageToken || undefined);

      if (result.items.length > 0) {
        setShorts((prev) => [...prev, ...result.items]);
        setPageToken(result.nextPageToken || null);
        setCurrentQuery(query);
      }
    } catch (err) {
      console.error('DoomScroll loadMore error:', err);
    }
  }, [pageToken, currentQuery]);

  useEffect(() => {
    fetchShorts();
  }, [fetchShorts]);

  return { shorts, loading, error, loadMore };
}

async function fetchByQuery(query, pageToken) {
  const params = new URLSearchParams({
    part: 'snippet',
    type: 'video',
    videoDuration: 'short',
    maxResults: '5',
    order: 'relevance',
    q: query,
    key: API_KEY,
  });
  if (pageToken) params.set('pageToken', pageToken);

  const res = await fetch(`https://www.googleapis.com/youtube/v3/search?${params}`);

  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    console.error(`DoomScroll API ${res.status} for "${query}":`, errBody);
    throw new Error(`YouTube API error ${res.status}`);
  }

  const data = await res.json();

  const items = (data.items || [])
    .filter((item) => item.id?.videoId) // Only videos with valid IDs
    .map((item) => ({
      id: item.id.videoId,
      title: item.snippet.title,
      channelTitle: item.snippet.channelTitle,
      channelId: item.snippet.channelId,
      thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.default?.url,
    }));

  return { items, nextPageToken: data.nextPageToken || null, query };
}

function getCachedShorts() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.timestamp > CACHE_TTL) {
      sessionStorage.removeItem(CACHE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function cacheShorts(data) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ...data, timestamp: Date.now() }));
  } catch {}
}

function getDemoShorts() {
  // Real popular Shorts as fallback — these are actual YouTube Shorts video IDs
  return [
    { id: 'dQw4w9WgXcQ', title: 'Never Gonna Give You Up', channelTitle: 'Rick Astley', channelId: 'UCuAXFkgsw1L7xaCfnd5JJOw', thumbnail: '' },
    { id: '9bZkp7q19f0', title: 'Gangnam Style', channelTitle: 'PSY', channelId: 'UCrDkAvwZum-UTjHmzDI2iIw', thumbnail: '' },
    { id: 'kJQP7kiw5Fk', title: 'Despacito', channelTitle: 'Luis Fonsi', channelId: 'UCLp8RBhQHu9wSsq62j_Md6A', thumbnail: '' },
    { id: 'JGwWNGJdvx8', title: 'Shape of You', channelTitle: 'Ed Sheeran', channelId: 'UC0C-w0YjGpqDXGB8IHb662A', thumbnail: '' },
    { id: 'RgKAFK5djSk', title: 'See You Again', channelTitle: 'Wiz Khalifa', channelId: 'UC3yA8nDwraeOfnYfBWun83g', thumbnail: '' },
  ];
}
