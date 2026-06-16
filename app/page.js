'use client';

import { useEffect, useState } from 'react';
import Login from '../components/Login';
import Main from '../components/Main';

const USERNAME_KEY = 'summerSwipesUsername';
const USER_ID_KEY = 'summerSwipesUserId';

export default function Page() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const username = localStorage.getItem(USERNAME_KEY);
    const id = localStorage.getItem(USER_ID_KEY);
    if (username && id) {
      setUser({ username, id });
    }
    setReady(true);
  }, []);

  function handleLogin(u) {
    localStorage.setItem(USERNAME_KEY, u.username);
    localStorage.setItem(USER_ID_KEY, u.id);
    setUser(u);
  }

  function handleLogout() {
    localStorage.removeItem(USERNAME_KEY);
    localStorage.removeItem(USER_ID_KEY);
    setUser(null);
  }

  if (!ready) return null;

  return (
    <main className="mx-auto w-full max-w-app min-h-screen">
      {user ? (
        <Main user={user} onLogout={handleLogout} />
      ) : (
        <Login onLogin={handleLogin} />
      )}
    </main>
  );
}
