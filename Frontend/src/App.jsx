import { useEffect, useState } from 'react';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Home from './pages/Home.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { apiFetch, getToken, setToken, toUser } from './api.js';

export default function App() {
  const [page, setPage] = useState('login');
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  // Development-only visual preview; never accessible from production builds.
  const devPreview = import.meta.env.DEV &&
    ['store', 'pinboard'].includes(new URLSearchParams(window.location.search).get('preview'));

  useEffect(() => {
    if (devPreview) { setChecking(false); return; }
    // No saved token means nobody is logged in, so skip the server call
    if (!getToken()) { setChecking(false); return; }

    const controller = new AbortController();
    async function checkSession() {
      try {
        const { ok, data } = await apiFetch('/api/auth/me', { signal: controller.signal });
        if (!ok) throw new Error('Not authenticated');
        if (!controller.signal.aborted) setUser(toUser(data));
      } catch (error) {
        if (error.name !== 'AbortError' && !controller.signal.aborted) {
          setToken(null); // expired or invalid token
          setUser(null);
        }
      } finally {
        if (!controller.signal.aborted) setChecking(false);
      }
    }
    checkSession();
    return () => controller.abort();
  }, [devPreview]);

  function logout() {
    if (devPreview) { window.location.assign('/'); return; }
    setToken(null);
    setUser(null);
    setPage('login');
  }

  if (devPreview) return <Home user={{ name: 'Preview Student' }} onLogout={logout} />;
  if (checking) return <div role="status" className="grid min-h-screen place-items-center bg-slate-50 font-semibold text-slate-700">Checking your session…</div>;
  if (!user && page === 'register') {
    return <Register onBack={() => setPage('login')} onRegistered={setUser} />;
  }

  return (
    <ProtectedRoute isAuthenticated={Boolean(user)} fallback={<Login onRegister={() => setPage('register')} onLogin={setUser} />}>
      <Home user={user} onLogout={logout} />
    </ProtectedRoute>
  );
}