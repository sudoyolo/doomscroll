import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Send } from 'lucide-react';
import { useMessages, sendMessage } from '../../hooks/useMessages';
import MessageBubble from './MessageBubble';

export default function ChatRoom({ user, room, onBack }) {
  const { messages, loading } = useMessages(room.id);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Handle pending short share
  useEffect(() => {
    if (room.pendingShort) {
      handleSendShort(room.pendingShort);
    }
  }, [room.pendingShort]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setSending(true);
    setText('');
    try {
      await sendMessage(room.id, {
        senderId: user.uid,
        senderName: user.displayName,
        senderPhoto: user.photoURL,
        text: trimmed,
      });
    } catch (err) {
      console.error('Failed to send:', err);
      setText(trimmed); // Restore on failure
    } finally {
      setSending(false);
    }
  };

  const handleSendShort = async (short) => {
    try {
      await sendMessage(room.id, {
        senderId: user.uid,
        senderName: user.displayName,
        senderPhoto: user.photoURL,
        text: `Shared a Short: ${short.title}`,
        shortUrl: `https://www.youtube.com/shorts/${short.id}`,
      });
    } catch (err) {
      console.error('Failed to share short:', err);
    }
  };

  const roomTitle = room.name || room.memberEmails?.filter(e => e !== user.email).join(', ') || 'Chat';

  return (
    <div className="h-full flex flex-col bg-black">
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-3 border-b border-gray-800 flex-shrink-0 bg-black/90 backdrop-blur-sm"
        style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 12px)' }}
      >
        <button
          onClick={onBack}
          className="w-10 h-10 flex items-center justify-center text-white rounded-xl active:bg-gray-900"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="min-w-0 flex-1 overflow-hidden pr-2">
          <p className="font-semibold text-white truncate">{roomTitle}</p>
          <p className="text-xs text-gray-400 truncate">
            {room.memberEmails?.length || 0} members
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto hide-scrollbar px-4 py-4">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-6 h-6 border-2 border-white border-t-transparent rounded-full" />
          </div>
        ) : messages.length === 0 ? (
          <p className="text-center text-gray-500 text-sm py-8">
            No messages yet. Say hi!
          </p>
        ) : (
          messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isOwn={msg.senderId === user.uid}
              userId={user.uid}
              roomId={room.id}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="flex-shrink-0 border-t border-gray-800 px-4 py-3 bg-black/95 backdrop-blur-sm"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 8px)' }}
      >
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            placeholder="Type a message..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
            className="flex-1 bg-gray-900 border border-gray-700 text-white rounded-full px-4 py-3 text-sm placeholder:text-gray-500 outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500"
          />
          <button
            onClick={handleSend}
            disabled={!text.trim() || sending}
            className="w-11 h-11 bg-red-500 rounded-full flex items-center justify-center text-white disabled:opacity-40 active:scale-90 transition-transform flex-shrink-0 shadow-lg shadow-red-500/25"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
