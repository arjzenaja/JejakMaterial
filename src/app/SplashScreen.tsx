'use client';

import { useEffect, useRef, useState } from 'react';

const SPLASH_STORAGE_KEY = 'splash_seen_v2';

function hasSeen(): boolean {
  try {
    return !!window.sessionStorage.getItem(SPLASH_STORAGE_KEY);
  } catch {
    return false;
  }
}

function markSeen(): void {
  try {
    window.sessionStorage.setItem(SPLASH_STORAGE_KEY, '1');
  } catch {}
}

export default function SplashScreen() {
  const [phase, setPhase] = useState<'idle' | 'in' | 'out' | 'gone'>('idle');

  const videoRef = useRef<HTMLVideoElement>(null);
  const timerRef = useRef<number | null>(null);

  function dismiss() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setPhase((prev) => (prev === 'gone' ? 'gone' : 'out'));
  }

  function scheduleDismiss(ms: number) {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(dismiss, ms);
  }

  useEffect(() => {
    if (hasSeen()) {
      setPhase('gone');
      return;
    }

    markSeen();
    setPhase('in');

    const startTimer = window.setTimeout(() => {
      const video = videoRef.current;

      if (!video) {
        scheduleDismiss(2500);
        return;
      }

      video.load();

      video.play().catch(() => {
        scheduleDismiss(400);
      });
    }, 80);

    timerRef.current = window.setTimeout(dismiss, 9000);

    return () => {
      window.clearTimeout(startTimer);

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  function onTransitionEnd(e: React.TransitionEvent<HTMLDivElement>) {
    if (e.propertyName === 'opacity' && phase === 'out') {
      setPhase('gone');
    }
  }

  if (phase === 'gone') return null;

  return (
    <div
      onTransitionEnd={onTransitionEnd}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        backgroundColor: '#ffffff',
        opacity: phase === 'out' ? 0 : 1,
        pointerEvents: phase === 'out' ? 'none' : 'auto',
        transition: 'none',
        overflow: 'hidden',
      }}
    >
      {phase !== 'idle' && (
        <video
          ref={videoRef}
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          onEnded={dismiss}
          onError={() => scheduleDismiss(400)}
          style={{
            display: 'block',
            width: '100%',
            maxWidth: '56rem',
            height: 'auto',
            objectFit: 'contain',
            border: 'none',
            outline: 'none',
            boxShadow: 'none',
            appearance: 'none',
            WebkitAppearance: 'none',
            background: 'transparent',
          }}
        >
          <source src="/videos/intro.mp4" type="video/mp4" />
        </video>
      )}
    </div>
  );
}