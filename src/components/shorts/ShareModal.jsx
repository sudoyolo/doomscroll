import { X } from 'lucide-react';

export default function ShareModal({ rooms, short, onSelect, onClose }) {
  return (
    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-end justify-center">
      <div className="bg-gray-900 rounded-t-2xl w-full max-w-lg max-h-[50vh] flex flex-col"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 70px)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          <h3 className="text-lg font-semibold text-white">Share to Chat</h3>
          <button onClick={onClose} className="p-2 text-gray-400 active:text-white">
            <X size={20} />
          </button>
        </div>

        {/* Short preview */}
        <div className="px-4 py-3 border-b border-gray-700/50 flex items-center gap-3">
          <div className="w-12 h-16 bg-gray-800 rounded overflow-hidden flex-shrink-0">
            {short.thumbnail && (
              <img src={short.thumbnail} alt="" className="w-full h-full object-cover" />
            )}
          </div>
          <div className="min-w-0 flex-1 overflow-hidden">
            <p className="text-sm font-medium text-white truncate">{short.title}</p>
            <p className="text-xs text-gray-400 truncate">{short.channelTitle}</p>
          </div>
        </div>

        {/* Room list */}
        <div className="flex-1 overflow-y-auto hide-scrollbar">
          {rooms.length === 0 ? (
            <p className="text-gray-500 text-center py-8 text-sm">
              No chats yet. Create one first!
            </p>
          ) : (
            rooms.map((room) => (
              <button
                key={room.id}
                onClick={() => onSelect(room)}
                className="w-full flex items-center gap-3 px-4 py-4 active:bg-gray-800 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-600 to-gray-800 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-semibold text-white">
                    {(room.name || 'DM').charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="text-left min-w-0 flex-1 overflow-hidden">
                  <p className="text-sm text-white truncate">
                    {room.name || room.memberEmails?.filter(e => e).join(', ') || 'Chat'}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {room.type === 'group' ? `${room.memberEmails?.length || 0} members` : 'DM'}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
