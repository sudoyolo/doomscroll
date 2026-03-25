import { useEffect, useRef, useState, useCallback } from 'react';
import { ThumbsUp, MessageCircle, UserPlus, Send, ExternalLink } from 'lucide-react';
import CommentsPanel from './CommentsPanel';

// Track if the YT API script has been loaded
let ytApiLoading = false;
const ytReadyCallbacks = [];

function loadYTApi() {
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (ytApiLoading) {
    return new Promise((resolve) => ytReadyCallbacks.push(resolve));
  }
  ytApiLoading = true;
  return new Promise((resolve) => {
    ytReadyCallbacks.push(resolve);
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
    window.onYouTubeIframeAPIReady = () => {
      ytReadyCallbacks.forEach((cb) => cb());
      ytReadyCallbacks.length = 0;
    };
  });
}

export default function ShortCard({ short, isActive, onShare }) {
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const [showComments, setShowComments] = useState(false);
  // -1=unstarted, 0=ended, 1=playing, 2=paused, 3=buffering, 5=cued
  const [playerState, setPlayerState] = useState(-1);
  const playerId = `yt-player-${short.id}`;

  const initPlayer = useCallback(async () => {
    if (playerRef.current) return;
    await loadYTApi();

    // Make sure the target div still exists
    const target = document.getElementById(playerId);
    if (!target || playerRef.current) return;

    playerRef.current = new window.YT.Player(playerId, {
      videoId: short.id,
      width: '100%',
      height: '100%',
      playerVars: {
        autoplay: 1,
        controls: 1,
        modestbranding: 1,
        rel: 0,
        playsinline: 1,
        loop: 1,
        playlist: short.id,
        fs: 0,
        mute: 1,
      },
      events: {
        onReady: (event) => {
          // Best-effort autoplay — works on desktop, silently fails on iOS Safari
          // (iOS requires a real user tap; the tap-to-play overlay handles that case)
          try { event.target.playVideo(); } catch {}
        },
        onStateChange: (event) => {
          setPlayerState(event.data);
          // Once the video is actually playing, try to unmute.
          // This call is still not in a user-gesture context but works on most browsers
          // when the video was already playing. iOS will keep it muted until the user taps.
          if (event.data === 1) {
            setTimeout(() => {
              try { event.target.unMute(); } catch {}
            }, 300);
          }
        },
      },
    });
  }, [short.id, playerId]);

  useEffect(() => {
    // Reset state so the tap-to-play button shows for the new video if needed
    setPlayerState(-1);
    initPlayer();
    return () => {
      if (playerRef.current?.destroy) {
        try { playerRef.current.destroy(); } catch {}
        playerRef.current = null;
      }
    };
  }, [short.id]);

  useEffect(() => {
    const tryPlay = () => {
      try {
        if (isActive && playerRef.current?.playVideo) {
          playerRef.current.playVideo();
        } else if (!isActive && playerRef.current?.pauseVideo) {
          playerRef.current.pauseVideo();
        }
      } catch {}
    };
    // Try immediately and again after a short delay (player may not be ready yet)
    tryPlay();
    const timer = setTimeout(tryPlay, 300);
    return () => clearTimeout(timer);
  }, [isActive]);

  // Close comments when swiping to a different short
  useEffect(() => {
    if (!isActive) setShowComments(false);
  }, [isActive]);

  // Called when the user taps the tap-to-play overlay.
  // Runs inside a genuine touch event → iOS Safari allows playVideo() here.
  const handleTapToPlay = () => {
    try {
      playerRef.current?.playVideo();
      playerRef.current?.unMute();
    } catch {}
  };

  const youtubeUrl = `https://www.youtube.com/shorts/${short.id}`;
  const channelUrl = `https://www.youtube.com/channel/${short.channelId}`;

  return (
    <div ref={containerRef} className="relative w-full h-full bg-black flex items-center justify-center">
      {/* YouTube Player */}
      <div className="absolute inset-0">
        <div id={playerId} className="w-full h-full" />
      </div>

      {/* Transparent swipe overlay — lets Swiper detect vertical swipes over the iframe.
           Tap passes through via pointer-events on the child buttons. */}
      <div className="absolute inset-0 z-[5]" />

      {/* Tap-to-play overlay — shown when iOS Safari blocks programmatic autoplay.
           Sits above the swipe overlay (z-[6]) so the tap registers as a user gesture,
           which iOS requires before playVideo() is allowed. Hidden once playing. */}
      {isActive && (playerState === -1 || playerState === 2) && (
        <div
          className="absolute inset-0 z-[6] flex items-center justify-center"
          onClick={handleTapToPlay}
        >
          <div className="w-16 h-16 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center">
            <svg className="w-7 h-7 text-white ml-1" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7L8 5z" />
            </svg>
          </div>
        </div>
      )}

      {/* Right side overlay buttons */}
      <div className="absolute right-2 bottom-28 flex flex-col items-center gap-5 z-10">
        <a
          href={youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center gap-1"
        >
          <div className="w-11 h-11 rounded-full bg-black/60 backdrop-blur shadow-md flex items-center justify-center active:scale-90 transition-transform">
            <ThumbsUp size={22} className="text-white" />
          </div>
          <span className="text-[10px] text-white/90">Like</span>
        </a>

        <button
          onClick={() => setShowComments(true)}
          className="flex flex-col items-center gap-1"
        >
          <div className="w-11 h-11 rounded-full bg-black/60 backdrop-blur shadow-md flex items-center justify-center active:scale-90 transition-transform">
            <MessageCircle size={22} className="text-white" />
          </div>
          <span className="text-[10px] text-white/90">Comment</span>
        </button>

        <a
          href={channelUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center gap-1"
        >
          <div className="w-11 h-11 rounded-full bg-black/60 backdrop-blur shadow-md flex items-center justify-center active:scale-90 transition-transform">
            <UserPlus size={22} className="text-white" />
          </div>
          <span className="text-[10px] text-white/90">Follow</span>
        </a>

        <button
          onClick={onShare}
          className="flex flex-col items-center gap-1"
        >
          <div className="w-11 h-11 rounded-full bg-black/60 backdrop-blur shadow-md flex items-center justify-center active:scale-90 transition-transform">
            <Send size={22} className="text-white" />
          </div>
          <span className="text-[10px] text-white/90">Share</span>
        </button>

        <a
          href={youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center gap-1"
        >
          <div className="w-11 h-11 rounded-full bg-black/60 backdrop-blur shadow-md flex items-center justify-center active:scale-90 transition-transform">
            <ExternalLink size={22} className="text-white" />
          </div>
          <span className="text-[10px] text-white/90">YouTube</span>
        </a>
      </div>

      {/* Bottom info overlay */}
      <div className="absolute left-4 bottom-8 right-16 z-10 drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)]">
        <a
          href={channelUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-sm text-white hover:underline"
        >
          @{short.channelTitle}
        </a>
        <p className="text-xs text-white/85 mt-1 line-clamp-2 leading-snug">{short.title}</p>
      </div>

      {/* Comments panel */}
      {showComments && (
        <CommentsPanel
          videoId={short.id}
          onClose={() => setShowComments(false)}
        />
      )}
    </div>
  );
}
