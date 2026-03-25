import { useAuth } from './hooks/useAuth';
import Landing from './components/Landing';
import AppShell from './components/AppShell';

export default function App() {
  const { user, loading, login, logout } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-black">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin w-8 h-8 border-2 border-white border-t-transparent rounded-full" />
          <p className="text-gray-500 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Landing onLogin={login} />;
  }

  return <AppShell user={user} onLogout={logout} />;
}
