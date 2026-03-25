import { useState } from 'react';
import BottomBar from './BottomBar';
import ShortsFeed from './shorts/ShortsFeed';
import ChatList from './messages/ChatList';
import ChatRoom from './messages/ChatRoom';

export default function AppShell({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('home');
  const [activeRoom, setActiveRoom] = useState(null);
  const [shareShort, setShareShort] = useState(null);

  // When sharing a short, switch to messages and open share flow
  const handleShareShort = (short) => {
    setShareShort(short);
    setActiveTab('messages');
  };

  const handleSelectRoom = (room) => {
    // If we're sharing a short, the ChatRoom will handle it
    setActiveRoom({ ...room, pendingShort: shareShort });
    setShareShort(null);
  };

  const handleBackToList = () => {
    setActiveRoom(null);
    setShareShort(null);
  };

  return (
    <div className="h-full flex flex-col bg-black relative">
      <div className="flex-1 overflow-hidden pb-14">
        {activeTab === 'home' && (
          <ShortsFeed onShare={handleShareShort} />
        )}
        {activeTab === 'messages' && !activeRoom && (
          <ChatList
            user={user}
            onSelectRoom={handleSelectRoom}
            onLogout={onLogout}
            shareShort={shareShort}
          />
        )}
        {activeTab === 'messages' && activeRoom && (
          <ChatRoom
            user={user}
            room={activeRoom}
            onBack={handleBackToList}
          />
        )}
      </div>
      {!activeRoom && (
        <BottomBar activeTab={activeTab} onTabChange={setActiveTab} onLogout={onLogout} />
      )}
    </div>
  );
}
