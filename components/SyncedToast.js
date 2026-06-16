'use client';

import { useEffect, useState } from 'react';

export default function SyncedToast({ show, onDone }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!show) return;
    setVisible(true);
    const fade = setTimeout(() => setVisible(false), 1700);
    const done = setTimeout(() => onDone && onDone(), 2000);
    return () => {
      clearTimeout(fade);
      clearTimeout(done);
    };
  }, [show, onDone]);

  if (!show) return null;

  return (
    <div
      className="fixed left-1/2 -translate-x-1/2 px-4 py-2 rounded-xl text-white text-[14px] transition-opacity duration-300 pointer-events-none"
      style={{
        bottom: 'calc(env(safe-area-inset-bottom) + 84px)',
        background: 'var(--csu-green)',
        opacity: visible ? 1 : 0,
        zIndex: 50,
      }}
    >
      synced ✓
    </div>
  );
}
