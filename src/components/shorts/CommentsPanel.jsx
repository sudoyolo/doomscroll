import { useEffect } from 'react';
import { X, ThumbsUp, ExternalLink } from 'lucide-react';
import { useComments, timeAgo } from '../../hooks/useComments';

export default function CommentsPanel({ videoId, onClose }) {
  const { comments, loading, error, totalCount, fetchComments } = useComments(videoId);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  return (
    <div className="absolute inset-0 z-30 flex items-end" onClick={onClose}>
      <div
        className="w-full bg-gray-900/95 backdrop-blur-xl rounded-t-2xl flex flex-col"
        style={{ height: '60%' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-2.5 pb-1 flex-shrink-0">
          <div className="w-9 h-1 rounded-full bg-gray-600" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-800 flex-shrink-0">
          <h3 className="text-base font-semibold text-white">
            Comments {totalCount > 0 && <span className="text-gray-400 font-normal text-sm">({totalCount})</span>}
          </h3>
          <button onClick={onClose} className="p-2 -mr-2 text-gray-400 active:text-white">
            <X size={20} />
          </button>
        </div>

        {/* Comments list */}
        <div
          className="flex-1 overflow-y-auto px-4 pt-3 pb-4"
          style={{ WebkitOverflowScrolling: 'touch', overscrollBehavior: 'contain' }}
          onTouchMove={(e) => e.stopPropagation()}
        >
          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin w-6 h-6 border-2 border-white border-t-transparent rounded-full" />
            </div>
          )}

          {error && (
            <p className="text-gray-500 text-center py-8 text-sm">{error}</p>
          )}

          {!loading && !error && comments.length === 0 && (
            <p className="text-gray-500 text-center py-8 text-sm">No comments yet</p>
          )}

          {comments.map((comment) => (
            <div key={comment.id} className="flex gap-3 mb-5">
              <img
                src={comment.authorAvatar}
                alt=""
                className="w-8 h-8 rounded-full flex-shrink-0 mt-0.5"
                referrerPolicy="no-referrer"
              />
              <div className="min-w-0 flex-1 overflow-hidden">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs font-medium text-white truncate max-w-[150px]">
                    {comment.authorName}
                  </span>
                  <span className="text-[10px] text-gray-500 flex-shrink-0">
                    {timeAgo(comment.publishedAt)}
                  </span>
                </div>
                <p className="text-sm text-gray-200 break-words overflow-hidden leading-relaxed">
                  {comment.text}
                </p>
                {comment.likeCount > 0 && (
                  <div className="flex items-center gap-1 mt-2 text-gray-500">
                    <ThumbsUp size={12} />
                    <span className="text-[11px]">{comment.likeCount}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 border-t border-gray-800 px-4 py-2">
          <a
            href={`https://www.youtube.com/shorts/${videoId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 text-sm text-gray-400 py-3 active:text-white hover:text-gray-300 transition-colors"
          >
            <ExternalLink size={14} />
            View all on YouTube
          </a>
        </div>
      </div>
    </div>
  );
}
