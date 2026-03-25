import { useState, useCallback } from 'react';

const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY || '';

export function useComments(videoId) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);

  const fetchComments = useCallback(async () => {
    if (!API_KEY || !videoId) return;

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        part: 'snippet',
        videoId,
        maxResults: '20',
        order: 'relevance',
        textFormat: 'plainText',
        key: API_KEY,
      });

      const res = await fetch(`https://www.googleapis.com/youtube/v3/commentThreads?${params}`);
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        // Comments might be disabled
        if (errData.error?.errors?.[0]?.reason === 'commentsDisabled') {
          setError('Comments are disabled for this video');
        } else {
          setError('Failed to load comments');
        }
        setComments([]);
        return;
      }

      const data = await res.json();
      setTotalCount(data.pageInfo?.totalResults || 0);

      const parsed = (data.items || []).map((item) => {
        const snippet = item.snippet.topLevelComment.snippet;
        return {
          id: item.id,
          authorName: snippet.authorDisplayName,
          authorAvatar: snippet.authorProfileImageUrl,
          text: snippet.textDisplay,
          likeCount: snippet.likeCount || 0,
          publishedAt: snippet.publishedAt,
        };
      });

      setComments(parsed);
    } catch (err) {
      setError('Failed to load comments');
      setComments([]);
    } finally {
      setLoading(false);
    }
  }, [videoId]);

  return { comments, loading, error, totalCount, fetchComments };
}

export function timeAgo(dateString) {
  const seconds = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}
