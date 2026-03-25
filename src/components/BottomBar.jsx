import { Home, MessageCircle, LogOut } from 'lucide-react';

export default function BottomBar({ activeTab, onTabChange, onLogout }) {
  return (
    <nav className="absolute bottom-0 left-0 right-0 bg-black/95 backdrop-blur-md border-t border-gray-800 z-50"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
        <button
          onClick={() => onTabChange('home')}
          className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
            activeTab === 'home' ? 'text-white' : 'text-gray-500'
          }`}
        >
          <div className="relative flex flex-col items-center gap-1.5">
            <Home size={24} />
            <span className="text-[11px]">Home</span>
            {activeTab === 'home' && <span className="absolute -bottom-2 w-1 h-1 rounded-full bg-red-500" />}
          </div>
        </button>
        <button
          onClick={() => onTabChange('messages')}
          className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
            activeTab === 'messages' ? 'text-white' : 'text-gray-500'
          }`}
        >
          <div className="relative flex flex-col items-center gap-1.5">
            <MessageCircle size={24} />
            <span className="text-[11px]">Messages</span>
            {activeTab === 'messages' && <span className="absolute -bottom-2 w-1 h-1 rounded-full bg-red-500" />}
          </div>
        </button>
        <button
          onClick={onLogout}
          className="flex flex-col items-center justify-center flex-1 h-full text-gray-500 transition-colors active:text-red-400"
        >
          <div className="flex flex-col items-center gap-1.5">
            <LogOut size={24} />
            <span className="text-[11px]">Logout</span>
          </div>
        </button>
      </div>
    </nav>
  );
}
