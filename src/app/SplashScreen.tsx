
'use client';

import { useEffect, useRef, useState } from 'react';

// Baca / tulis sessionStorage dengan aman
// Safari Private Mode bisa menyebabkan error
function seenKey() {
  return 'splash_seen_v2';
}

function hasSeen(): boolean {
  try {
    return !!window.sessionStorage.getItem(seenKey());
  } catch {
    return false;
  }
}

function markSeen(): void {
  try {
    window.sessionStorage.setItem(seenKey(), '1');
  } catch {
    // Abaikan jika sessionStorage tidak tersedia
  }
}

export default function SplashScreen() {
  const [phase, setPhase] = useState<
    'idle' | 'in' | 'out' | 'gone'
  >('idle');

  const videoRef = useRef<HTMLVideoElement>(null);
  const timerRef = useRef<number | null>(null);

  // Menghentikan splash screen
  function dismiss() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setPhase((prev) =>
      prev === 'gone' ? 'gone' : 'out'
    );
  }

  // Menjadwalkan splash screen untuk berhenti
  function scheduleDismiss(ms: number) {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(dismiss, ms);
  }

  useEffect(() => {
    // Jika sudah pernah melihat splash pada sesi ini
    if (hasSeen()) {
      setPhase('gone');
      return;
    }

    markSeen();
    setPhase('in');

    // Jalankan video setelah DOM siap
    const startTimer = window.setTimeout(() => {
      const video = videoRef.current;

      if (!video) {
        scheduleDismiss(2500);
        return;
      }

      // Muat video MP4
      video.load();

      // Jalankan video
      video.play().catch(() => {
        // Autoplay diblokir browser
        scheduleDismiss(400);
      });
    }, 80);

    // Batas maksimal splash screen 9 detik
    timerRef.current = window.setTimeout(dismiss, 9000);

    return () => {
      window.clearTimeout(startTimer);

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  // Setelah transisi opacity selesai
  function onTransitionEnd(
    e: React.TransitionEvent<HTMLDivElement>
  ) {
    if (
      e.propertyName === 'opacity' &&
      phase === 'out'
    ) {
      setPhase('gone');
    }
  }

  // Hilangkan splash screen dari DOM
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

        // Fade out
        opacity: phase === 'out' ? 0 : 1,
        pointerEvents: phase === 'out' ? 'none' : 'auto',
        transition: 'none',

        // Mencegah overflow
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

            // Reset tampilan bawaan browser
            border: 'none',
            outline: 'none',
            boxShadow: 'none',

            appearance: 'none',
            WebkitAppearance: 'none',

            background: 'transparent',
          }}
        >
          <source
            src="/videos/intro.mp4"
            type="video/mp4"
          />
        </video>
      )}
    </div>
  );
}
