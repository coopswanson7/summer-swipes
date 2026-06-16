'use client';

import { useMemo, useState } from 'react';
import { dayLabel, timeLabel, startOfDay } from '../lib/week';

function barColor(used) {
  if (used >= 19) return 'var(--danger)';
  if (used >= 15) return 'var(--aggie-orange)';
  return 'var(--csu-gold)';
}

export default function SwipesTab({ swipes, usedThisWeek, remaining, limit, onSwipe, onUndo, error }) {
  const [pressed, setPressed] = useState(false);

  function tap() {
    setPressed(true);
    setTimeout(() => setPressed(false), 120);
    onSwipe();
  }

  const groups = useMemo(() => {
    const now = new Date();
    const map = new Map();
    for (const s of swipes) {
      const d = new Date(s.swiped_at);
      const key = startOfDay(d).toISOString();
      if (!map.has(key)) {
        map.set(key, { label: dayLabel(d, now), date: d, items: [] });
      }
      map.get(key).items.push(s);
    }
    return Array.from(map.values()).sort((a, b) => b.date - a.date);
  }, [swipes]);

  const fillPct = Math.min(100, (usedThisWeek / limit) * 100);
  const color = barColor(usedThisWeek);

  return (
    <div className="px-4 pt-4 flex flex-col gap-3">
      <div className="flex items-stretch">
        <Stat
          label="this week"
          value={usedThisWeek}
          valueClass="text-csu-green"
          valueWeight={600}
          valueColor="var(--csu-green)"
        />
        <div style={{ width: '1px', background: 'var(--border)' }} />
        <Stat
          label="this week"
          value={remaining}
          valueWeight={400}
          valueColor="var(--text-muted)"
          sub={`${remaining} left`}
        />
      </div>

      <div
        className="w-full rounded-full overflow-hidden"
        style={{ height: '6px', background: 'rgba(26, 26, 24, 0.08)' }}
      >
        <div
          className="h-full transition-all duration-300"
          style={{ width: `${fillPct}%`, background: color }}
        />
      </div>

      <button
        type="button"
        onClick={tap}
        className="w-full text-white text-[17px] font-medium rounded-xl mt-1"
        style={{
          height: '56px',
          background: 'var(--csu-green)',
          transform: pressed ? 'scale(0.96)' : 'scale(1)',
          transition: 'transform 60ms ease-out',
        }}
      >
        Swipe in
      </button>

      {usedThisWeek > 0 && (
        <button
          type="button"
          onClick={onUndo}
          className="text-[13px] mx-auto mt-1"
          style={{ color: 'var(--text-muted)' }}
        >
          undo last swipe
        </button>
      )}

      {error && (
        <p className="text-[13px] text-center" style={{ color: 'var(--danger)' }}>
          {error}
        </p>
      )}

      <div className="mt-2 flex flex-col gap-4">
        {groups.map((g) => (
          <div key={g.label} className="flex flex-col">
            <div
              className="text-[11px] tracking-wide mb-1"
              style={{ color: 'var(--text-muted)' }}
            >
              <span className="uppercase">{g.label}</span> · {g.items.length}{' '}
              {g.items.length === 1 ? 'swipe' : 'swipes'}
            </div>
            {g.items.map((s, i) => (
              <div
                key={s.id}
                className="py-2 text-[14px]"
                style={{
                  color: 'var(--text-primary)',
                  borderBottom:
                    i === g.items.length - 1 ? 'none' : '0.5px solid var(--border)',
                }}
              >
                {timeLabel(new Date(s.swiped_at))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value, sub, valueColor, valueWeight }) {
  return (
    <div className="flex-1 flex flex-col items-center px-2">
      <div
        className="text-[11px] uppercase tracking-wide"
        style={{ color: 'var(--text-muted)' }}
      >
        {label}
      </div>
      <div
        className="text-[36px] leading-none mt-1"
        style={{ color: valueColor, fontWeight: valueWeight }}
      >
        {value}
      </div>
      {sub && (
        <div className="text-[12px] mt-1" style={{ color: 'var(--text-muted)' }}>
          {sub}
        </div>
      )}
    </div>
  );
}
