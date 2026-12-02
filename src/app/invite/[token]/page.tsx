'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/auth/context';

function InvitePageContent() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const token = params?.token as string;

  const [preview, setPreview] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAccepting, setIsAccepting] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('Token undangan tidak valid');
      setIsLoading(false);
      return;
    }

    // Preview invitation (rate-limited)
    fetch(`/api/v1/users/invitations/preview?token=${token}`, { credentials: 'include' })
      .then(res => res.ok ? res.json() : Promise.reject(res))
      .then(data => {
        setPreview(data.data);
        setIsLoading(false);
      })
      .catch(() => {
        setError('Undangan tidak ditemukan atau sudah kedaluwarsa');
        setIsLoading(false);
      });
  }, [token]);

  const handleAccept = async () => {
    setIsAccepting(true);
    try {
      const res = await fetch('/api/v1/users/invitations/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ token }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error?.message || 'Gagal menerima undangan');
      }

      const result = await res.json();
      sessionStorage.setItem('joinedOrg', result.data.organizationName || 'organisasi');
      router.replace('/dashboard?joined=1');
    } catch (err: any) {
      setError(err.message);
      setIsAccepting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-canvas">
        <Loader2 className="h-8 w-8 animate-spin text-brand-700" />
      </div>
    );
  }

  if (error || !preview) {
    return (
      <div className="flex h-screen items-center justify-center bg-canvas p-4">
        <div className="max-w-md w-full rounded-card border border-border bg-surface p-8 shadow-sm text-center">
          <div className="h-16 w-16 mx-auto rounded-full bg-danger/10 flex items-center justify-center mb-4">
            <AlertCircle className="h-8 w-8 text-danger" />
          </div>
          <h1 className="text-xl font-bold text-text-primary mb-2">Undangan Tidak Valid</h1>
          <p className="text-sm text-text-secondary mb-6">{error}</p>
          <Button onClick={() => router.push('/login')} variant="outline" size="sm">
            Kembali ke Login
          </Button>
        </div>
      </div>
    );
  }

  // Not logged in
  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center bg-canvas p-4">
        <div className="max-w-md w-full rounded-card border border-border bg-surface p-8 shadow-sm">
          <div className="h-16 w-16 mx-auto rounded-full bg-brand-100 flex items-center justify-center mb-4">
            <CheckCircle className="h-8 w-8 text-brand-700" />
          </div>
          <h1 className="text-2xl font-bold text-text-primary mb-2 text-center">Undangan dari {preview.organizationName}</h1>
          <p className="text-sm text-text-secondary text-center mb-1">Peran: <strong>{preview.role}</strong></p>
          <p className="text-sm text-text-secondary text-center mb-6">Email: {preview.email}</p>

          <div className="space-y-3">
            <Button
              className="w-full"
              onClick={() => router.push(`/register?invitation=${token}&email=${encodeURIComponent(preview.email)}`)}
            >
              Daftar Akun Baru
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => router.push(`/login?invitation=${token}`)}
            >
              Sudah Punya Akun? Login
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Logged in, check email match
  const userEmail = user.email?.toLowerCase().trim();
  const inviteEmail = preview.email?.toLowerCase().trim();
  if (userEmail !== inviteEmail) {
    return (
      <div className="flex h-screen items-center justify-center bg-canvas p-4">
        <div className="max-w-md w-full rounded-card border border-border bg-surface p-8 shadow-sm text-center">
          <div className="h-16 w-16 mx-auto rounded-full bg-warning/10 flex items-center justify-center mb-4">
            <AlertCircle className="h-8 w-8 text-warning" />
          </div>
          <h1 className="text-xl font-bold text-text-primary mb-2">Email Tidak Cocok</h1>
          <p className="text-sm text-text-secondary mb-6">
            Undangan ini untuk <strong>{preview.email}</strong>, tetapi Anda login sebagai <strong>{user.email}</strong>.
          </p>
          <Button onClick={() => router.push('/login')} variant="outline" size="sm">
            Login dengan Email Lain
          </Button>
        </div>
      </div>
    );
  }

  // Can accept
  return (
    <div className="flex h-screen items-center justify-center bg-canvas p-4">
      <div className="max-w-md w-full rounded-card border border-border bg-surface p-8 shadow-sm">
        <div className="h-16 w-16 mx-auto rounded-full bg-brand-100 flex items-center justify-center mb-4">
          <CheckCircle className="h-8 w-8 text-brand-700" />
        </div>
        <h1 className="text-2xl font-bold text-text-primary mb-2 text-center">Konfirmasi Undangan</h1>
        <p className="text-sm text-text-secondary text-center mb-1">Organisasi: <strong>{preview.organizationName}</strong></p>
        <p className="text-sm text-text-secondary text-center mb-6">Peran: <strong>{preview.role}</strong></p>

        {error && (
          <div className="mb-4 p-3 rounded bg-danger/10 border border-danger/20">
            <p className="text-sm text-danger">{error}</p>
          </div>
        )}

        <Button
          className="w-full"
          onClick={handleAccept}
          disabled={isAccepting}
          isLoading={isAccepting}
        >
          {isAccepting ? 'Memproses...' : 'Terima Undangan'}
        </Button>
      </div>
    </div>
  );
}

export default function InvitePage() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center bg-canvas"><Loader2 className="h-8 w-8 animate-spin text-brand-700" /></div>}>
      <InvitePageContent />
    </Suspense>
  );
}

export const metadata = {
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';
