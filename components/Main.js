'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { weekNumber, startOfWeek, endOfWeek } from '../lib/week';
import SwipesTab from './SwipesTab';
import CalcTab from './CalcTab';
import OfflineBanner from './OfflineBanner';
import SyncedToast from './SyncedToast';

const PENDING_KEY = 'pendingSwipes';
const WEEK_LIMIT = 19;

function readPending() {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writePending(list) {
  localStorage.setItem(PENDING_KEY, JSON.stringify(list));
}

export default function Main({ user, onLogout }) {
  const [tab, setTab] = useState('swipes');
  const [swipes, setSwipes] = useState([]);
  const [offline, setOffline] = useState(false);
  const [showSynced, setShowSynced] = useState(false);
  const [error, setError] = useState('');
  const syncingRef = useRef(false);

  const loadSwipes = useCallback(async () => {
    const start = startOfWeek().toISOString();
    const end = endOfWeek().toISOString();
    const { data, error: err } = await supabase
      .from('swipes')
      .select('id, swiped_at')
      .eq('user_id', user.id)
      .gte('swiped_at', start)
      .lt('swiped_at', end)
      .order('swiped_at', { ascending: false });
    if (err) {
      setError('couldn\'t load swipes');
      return;
    }
    setSwipes(data || []);
  }, [user.id]);

  const flushPending = useCallback(async () => {
    if (syncingRef.current) return;
    const pending = readPending();
    if (!pending.length) return;
    syncingRef.current = true;
    try {
      const rows = pending.map((p) => ({
        user_id: user.id,
        swiped_at: p.swiped_at,
      }));
      const { error: err } = await supabase.from('swipes').insert(rows);
      if (err) throw err;
      writePending([]);
      setShowSynced(true);
      await loadSwipes();
    } catch {
      // keep pending for next attempt
    } finally {
      syncingRef.current = false;
    }
  }, [user.id, loadSwipes]);

  useEffect(() => {
    setOffline(typeof navigator !== 'undefined' && !navigator.onLine);
    loadSwipes();

    const goOnline = () => {
      setOffline(false);
      flushPending();
    };
    const goOffline = () => setOffline(true);

    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, [loadSwipes, flushPending]);

  // If we came back online while page was loaded with pending queue, flush.
  useEffect(() => {
    if (!offline) flushPending();
  }, [offline, flushPending]);

  async function addSwipe() {
    const swipedAt = new Date().toISOString();
    const tempId = `temp-${Date.now()}-${Math.random()}`;
    const optimistic = { id: tempId, swiped_at: swipedAt, _pending: true };
    setSwipes((prev) => [optimistic, ...prev]);

    if (offline || !navigator.onLine) {
      const pending = readPending();
      pending.push({ swiped_at: swipedAt });
      writePending(pending);
      return;
    }

    const { data, error: err } = await supabase
      .from('swipes')
      .insert({ user_id: user.id, swiped_at: swipedAt })
      .select('id, swiped_at')
      .single();

    if (err) {
      setSwipes((prev) => prev.filter((s) => s.id !== tempId));
      setError('swipe failed — try again');
      setTimeout(() => setError(''), 2500);
      return;
    }
    setSwipes((prev) =>
      prev.map((s) => (s.id === tempId ? { id: data.id, swiped_at: data.swiped_at } : s))
    );
  }

  async function undoLastSwipe() {
    if (!swipes.length) return;
    const last = swipes[0];

    setSwipes((prev) => prev.slice(1));

    if (last._pending || last.id.startsWith?.('temp-')) {
      // Pull the most-recent pending swipe off the queue.
      const pending = readPending();
      pending.pop();
      writePending(pending);
      return;
    }

    const { error: err } = await supabase.from('swipes').delete().eq('id', last.id);
    if (err) {
      setSwipes((prev) => [last, ...prev]);
      setError('couldn\'t undo — try again');
      setTimeout(() => setError(''), 2500);
    }
  }

  const week = weekNumber();
  const usedThisWeek = swipes.length;
  const remaining = Math.max(0, WEEK_LIMIT - usedThisWeek);

  return (
    <div className="flex flex-col min-h-screen pb-[88px]">
      {offline && <OfflineBanner onTap={addSwipe} />}

      <header className="px-4 pt-4">
        <div className="flex items-start justify-between">
          <h1
            className="text-[17px] font-medium"
            style={{ color: 'var(--csu-green)' }}
          >
            Summer Swipes
          </h1>
          <span className="text-[14px]" style={{ color: 'var(--text-muted)' }}>
            Week {week}
          </span>
        </div>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              if (confirm(`switch from ${user.username}?`)) onLogout();
            }}
            className="text-[12px] mt-1"
            style={{ color: 'var(--text-muted)' }}
          >
            not {user.username}?
          </button>
        </div>
      </header>

      <div className="flex-1">
        {tab === 'swipes' ? (
          <SwipesTab
            swipes={swipes}
            usedThisWeek={usedThisWeek}
            remaining={remaining}
            limit={WEEK_LIMIT}
            onSwipe={addSwipe}
            onUndo={undoLastSwipe}
            error={error}
          />
        ) : (
          <CalcTab />
        )}
      </div>

      <SyncedToast show={showSynced} onDone={() => setShowSynced(false)} />

      <nav
        className="fixed bottom-0 left-0 right-0 mx-auto w-full max-w-app flex"
        style={{
          background: 'var(--bg)',
          borderTop: '1px solid var(--border)',
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        <TabButton label="Swipes" active={tab === 'swipes'} onClick={() => setTab('swipes')} />
        <TabButton label="Calc" active={tab === 'calc'} onClick={() => setTab('calc')} />
      </nav>
    </div>
  );
}

function TabButton({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex-1 py-3 text-[12px] font-medium"
      style={{
        color: active ? 'var(--csu-green)' : '#59595B',
        borderTop: active ? '2px solid var(--csu-green)' : '2px solid transparent',
      }}
    >
      {label}
    </button>
  );
}
