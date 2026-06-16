'use client';

import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const name = username.trim().toLowerCase();
    if (!name) return;
    setError('');
    setBusy(true);
    try {
      const existing = await supabase
        .from('users')
        .select('id, username')
        .eq('username', name)
        .maybeSingle();

      if (existing.error) throw existing.error;

      if (existing.data) {
        onLogin({ id: existing.data.id, username: existing.data.username });
        return;
      }

      const created = await supabase
        .from('users')
        .insert({ username: name })
        .select('id, username')
        .single();

      if (created.error) {
        if (created.error.code === '23505') {
          setError("that name's taken — try another");
          return;
        }
        throw created.error;
      }

      onLogin({ id: created.data.id, username: created.data.username });
    } catch (err) {
      setError('something went wrong — try again');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <form onSubmit={submit} className="w-full flex flex-col items-center gap-6">
        <div className="text-center">
          <h1
            className="text-[28px] font-semibold leading-tight"
            style={{ color: 'var(--csu-green)' }}
          >
            Summer Swipes
          </h1>
          <p className="text-[14px] mt-1" style={{ color: 'var(--text-muted)' }}>
            CSU Housing · Summer 2025
          </p>
        </div>

        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="your username"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="w-full text-center text-[16px] py-3 px-4 rounded-lg"
          style={{
            border: '1px solid var(--border)',
            background: 'transparent',
            color: 'var(--text-primary)',
          }}
        />

        {error && (
          <p
            className="text-[13px] -mt-3"
            style={{ color: 'var(--danger)' }}
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy || !username.trim()}
          className="w-full text-white font-medium text-[17px] py-4 rounded-xl transition-opacity disabled:opacity-60"
          style={{ background: 'var(--csu-green)' }}
        >
          {busy ? '…' : "Let's go"}
        </button>
      </form>
    </div>
  );
}
