import { useState } from 'react';
import { addReaction, removeReaction } from '../../hooks/useMessages';
import EmojiPicker from './EmojiPicker';

// Decode HTML entities from YouTube API responses
function decodeHtml(html) {
  const txt = document.createElement('textarea');
  txt.innerHTML = html;
  return txt.value;
}

export default function MessageBubble({ message, isOwn, userId, roomId }) {
  const [showEmoji, setShowEmoji] = useState(false);

  const handleReaction = async (emoji) => {
    setShowEmoji(false);
    const currentReactors = message.reactions?.[emoji] || [];
    if (currentReactors.includes(userId)) {
      await removeReaction(roomId, message.id, emoji, userId);
    } else {
      await addReaction(roomId, message.id, emoji, userId);
    }
  };

  const reactions = message.reactions || {};
  const hasReactions = Object.keys(reactions).some(
    (key) => reactions[key]?.length > 0
  );

  const displayText = message.text ? decodeHtml(message.text) : '';

  return (
    <div className={`flex flex-col mb-4 ${isOwn ? 'items-end' : 'items-start'}`}>
      {/* Sender name (for other people's messages) */}
      {!isOwn && (
        <div className="flex items-center gap-2 mb-1.5 px-1">
          {message.senderPhoto && (
            <img
              src={message.senderPhoto}
              alt=""
              className="w-6 h-6 rounded-full flex-shrink-0"
              referrerPolicy="no-referrer"
            />
          )}
          <span className="text-xs text-gray-400 truncate max-w-[200px]">{message.senderName}</span>
        </div>
      )}

      {/* Message bubble */}
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 overflow-hidden ${
          isOwn
            ? 'bg-gradient-to-br from-red-500 to-red-600 text-white shadow-md shadow-red-500/20'
            : 'bg-gray-800/90 border border-gray-700/50 text-white'
        }`}
        onDoubleClick={() => setShowEmoji(true)}
        onContextMenu={(e) => {
          e.preventDefault();
          setShowEmoji(true);
        }}
      >
        {/* Shared Short */}
        {message.shortUrl && (
          <a
            href={message.shortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block mb-2 p-3 bg-black/40 border border-white/10 rounded-lg overflow-hidden"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-14 bg-red-500/20 rounded flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-red-400" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M10 8.64L15.27 12 10 15.36V8.64M8 5v14l11-7L8 5z"/>
                </svg>
              </div>
              <div className="min-w-0 flex-1 overflow-hidden">
                <p className="text-xs font-medium truncate">YouTube Short</p>
                <p className="text-[10px] opacity-70 truncate">{message.shortUrl}</p>
              </div>
            </div>
          </a>
        )}

        {/* Text */}
        {displayText && (
          <p className="text-sm break-words overflow-hidden">{displayText}</p>
        )}
      </div>

      {/* Reactions */}
      {hasReactions && (
        <div className="flex flex-wrap gap-1 mt-2 px-1">
          {Object.entries(reactions).map(([emoji, reactors]) =>
            reactors.length > 0 ? (
              <button
                key={emoji}
                onClick={() => handleReaction(emoji)}
                className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs transition-all active:scale-95 ${
                  reactors.includes(userId)
                    ? 'bg-red-500/30 border border-red-500/50'
                    : 'bg-gray-800 border border-gray-700'
                }`}
              >
                <span>{emoji}</span>
                <span className="text-gray-300">{reactors.length}</span>
              </button>
            ) : null
          )}
        </div>
      )}

      {/* Emoji picker */}
      {showEmoji && (
        <EmojiPicker
          onSelect={handleReaction}
          onClose={() => setShowEmoji(false)}
        />
      )}
    </div>
  );
}
