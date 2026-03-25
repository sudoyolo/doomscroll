import { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { createRoom } from '../../hooks/useRooms';

export default function NewChatModal({ user, onClose, onCreated }) {
  const [type, setType] = useState('dm');
  const [groupName, setGroupName] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [emails, setEmails] = useState([]);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const addEmail = () => {
    const email = emailInput.trim().toLowerCase();
    if (!email) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Invalid email address');
      return;
    }
    if (email === user.email.toLowerCase()) {
      setError("That's your own email");
      return;
    }
    if (emails.includes(email)) {
      setError('Email already added');
      return;
    }
    setEmails([...emails, email]);
    setEmailInput('');
    setError('');
  };

  const removeEmail = (email) => {
    setEmails(emails.filter((e) => e !== email));
  };

  const handleCreate = async () => {
    if (emails.length === 0) {
      setError('Add at least one person');
      return;
    }
    if (type === 'group' && !groupName.trim()) {
      setError('Enter a group name');
      return;
    }

    setCreating(true);
    try {
      const roomId = await createRoom({
        type,
        name: type === 'group' ? groupName.trim() : '',
        memberEmails: emails,
        creatorUid: user.uid,
        creatorEmail: user.email,
      });
      onCreated({ id: roomId, name: groupName.trim(), type, memberEmails: [...emails, user.email] });
    } catch (err) {
      setError('Failed to create chat. Check your Firebase setup.');
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-end justify-center">
      <div className="bg-gray-900 rounded-t-2xl w-full max-w-lg max-h-[70vh] flex flex-col"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 70px)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          <h3 className="text-lg font-semibold text-white">New Chat</h3>
          <button onClick={onClose} className="p-2 text-gray-400 active:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="p-4 flex flex-col gap-4 overflow-y-auto">
          {/* Chat type toggle */}
          <div className="flex gap-2">
            <button
              onClick={() => setType('dm')}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                type === 'dm' ? 'bg-red-500 text-white' : 'bg-gray-800 text-gray-400'
              }`}
            >
              DM
            </button>
            <button
              onClick={() => setType('group')}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                type === 'group' ? 'bg-red-500 text-white' : 'bg-gray-800 text-gray-400'
              }`}
            >
              Group
            </button>
          </div>

          {/* Group name */}
          {type === 'group' && (
            <input
              type="text"
              placeholder="Group name"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="bg-gray-900 border border-gray-700 text-white rounded-lg px-4 py-3 text-sm placeholder:text-gray-500 outline-none focus:ring-1 focus:ring-red-500"
            />
          )}

          {/* Email input */}
          <div className="flex gap-2">
            <input
              type="email"
              placeholder="Enter Google email"
              value={emailInput}
              onChange={(e) => { setEmailInput(e.target.value); setError(''); }}
              onKeyDown={(e) => e.key === 'Enter' && addEmail()}
              className="flex-1 bg-gray-900 border border-gray-700 text-white rounded-lg px-4 py-3 text-sm placeholder:text-gray-500 outline-none focus:ring-1 focus:ring-red-500"
            />
            <button
              onClick={addEmail}
              className="w-11 h-11 bg-gray-900 border border-gray-700 rounded-lg flex items-center justify-center text-white active:border-gray-500"
            >
              <Plus size={20} />
            </button>
          </div>

          {error && <p className="text-red-400 text-xs px-1">{error}</p>}

          {/* Added emails */}
          {emails.length > 0 && (
            <div className="flex flex-col gap-2">
              {emails.map((email) => (
                <div key={email} className="flex items-center justify-between bg-gray-900 border border-gray-700 rounded-lg px-3 py-2.5">
                  <span className="text-sm text-gray-300 truncate">{email}</span>
                  <button
                    onClick={() => removeEmail(email)}
                    className="p-1 text-gray-500 active:text-red-400 flex-shrink-0"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Create button */}
          <button
            onClick={handleCreate}
            disabled={creating || emails.length === 0}
            className="bg-red-500 text-white py-3 rounded-lg font-semibold text-sm disabled:opacity-50 active:scale-[0.98] transition-transform shadow-lg shadow-red-500/20 tracking-wide"
          >
            {creating ? 'Creating...' : `Create ${type === 'group' ? 'Group' : 'DM'}`}
          </button>
        </div>
      </div>
    </div>
  );
}
