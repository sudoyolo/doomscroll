const EMOJIS = ['❤️', '😂', '😮', '😢', '😡', '👍', '👎', '🔥', '💀', '🙏', '👀', '💯'];

export default function EmojiPicker({ onSelect, onClose }) {
  return (
    <>
      <div className="absolute inset-0 z-40" onClick={onClose} />
      <div className="relative z-50 mt-2 bg-gray-800 border border-gray-700 rounded-xl p-3 shadow-lg">
        <div className="grid grid-cols-6 gap-1">
          {EMOJIS.map((emoji) => (
            <button
              key={emoji}
              onClick={() => onSelect(emoji)}
              className="w-10 h-10 flex items-center justify-center text-xl rounded-lg active:bg-gray-700 transition-colors"
            >
              {emoji}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
