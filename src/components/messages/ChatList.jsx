import { useState } from 'react';
import { Plus, MessageCircle } from 'lucide-react';
import { useRooms } from '../../hooks/useRooms';
import NewChatModal from './NewChatModal';
import ShareModal from '../shorts/ShareModal';

export default function ChatList({ user, onSelectRoom, onLogout, shareShort }) {
  const { rooms, loading } = useRooms(user.uid);
  const [showNewChat, setShowNewChat] = useState(false);

  // If we're sharing a short, show the share modal instead
  if (shareShort) {
    return (
      <ShareModal
        rooms={rooms}
        short={shareShort}
        onSelect={onSelectRoom}
        onClose={() => onSelectRoom(null)}
      />
    );
  }

  return (
    <div className="h-full flex flex-col bg-black">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-gray-800"
        style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 16px)' }}
      >
        <div className="flex items-center gap-3">
          <img
            src={user.photoURL}
            alt=""
            className="w-8 h-8 rounded-full ring-2 ring-gray-700"
            referrerPolicy="no-referrer"
          />
          <h1 className="text-lg font-bold text-white">Messages</h1>
        </div>
        <button
          onClick={() => setShowNewChat(true)}
          className="w-10 h-10 flex items-center justify-center text-white rounded-xl bg-gray-900 active:bg-gray-800"
        >
          <Plus size={24} />
        </button>
      </div>

      {/* Room list */}
      <div className="flex-1 overflow-y-auto hide-scrollbar">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-6 h-6 border-2 border-white border-t-transparent rounded-full" />
          </div>
        ) : rooms.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
            <MessageCircle size={40} className="text-gray-700 mb-3" />
            <p className="text-gray-500 mb-4">No conversations yet</p>
            <button
              onClick={() => setShowNewChat(true)}
              className="bg-red-500 text-white px-6 py-2 rounded-full text-sm font-semibold whitespace-nowrap active:scale-95 transition-transform"
            >
              New Chat
            </button>
          </div>
        ) : (
          rooms.map((room) => (
            <button
              key={room.id}
              onClick={() => onSelectRoom(room)}
              className="w-full flex items-center gap-3 px-4 py-4 active:bg-gray-900 transition-colors border-b border-gray-800/30"
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-600 to-gray-800 flex items-center justify-center flex-shrink-0">
                <span className="text-lg font-semibold text-white">
                  {(room.name || 'D').charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="text-left min-w-0 flex-1">
                <p className="text-sm font-semibold text-white truncate">
                  {room.name || room.memberEmails?.filter(e => e !== user.email).join(', ') || 'Chat'}
                </p>
                <p className="text-xs text-gray-400 truncate">
                  {room.type === 'group'
                    ? `${room.memberEmails?.length || 0} members`
                    : 'Direct message'}
                </p>
              </div>
            </button>
          ))
        )}
      </div>

      {showNewChat && (
        <NewChatModal
          user={user}
          onClose={() => setShowNewChat(false)}
          onCreated={(room) => {
            setShowNewChat(false);
            onSelectRoom(room);
          }}
        />
      )}
    </div>
  );
}
