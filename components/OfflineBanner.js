'use client';

export default function OfflineBanner({ onTap }) {
  return (
    <button
      type="button"
      onClick={onTap}
      className="w-full text-white text-[13px] py-2 text-center"
      style={{ background: 'var(--aggie-orange)' }}
    >
      you&apos;re offline — tap to swipe anyway
    </button>
  );
}
