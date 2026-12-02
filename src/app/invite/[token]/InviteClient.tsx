'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/data-display/LoadingState';
import { useToast } from '@/components/feedback/Toast';
import { CheckCircle, XCircle, Clock } from 'lucide-react';

interface InvitePreview {
  organizationName: string;
  email: string;
  role: string;
  status: string;
  expiresAt: string;
}

export default function InviteClient({ token }: { token: string }) {
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const [preview, setPreview] = useState<InvitePreview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAccepting, setIsAccepting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/v1/users/invitations/preview?token=${token}`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((data) => setPreview(data.data || data))
      .catch((err) => {
        setError(err.status === 404 ? 'Undangan tidak ditemukan' : 'Gagal memuat undangan');
      })
      .finally(() => setIsLoading(false));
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
      const orgName = result.data?.organizationName || 'organisasi';
      sessionStorage.setItem('lastJoinedOrg', orgName);
      success('Undangan berhasil diterima');
      router.replace('/dashboard?joined=1');
    } catch (err: any) {
      if (err.message?.includes('email')) {
        toastError('Email akun Anda tidak sesuai dengan undangan');
      } else {
        toastError(err.message || 'Gagal menerima undangan');
      }
    } finally {
      setIsAccepting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas">
        <LoadingState message="Memuat undangan..." />
      </div>
    );
  }

  if (error || !preview) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas p-4">
        <div className="max-w-md w-full bg-surface rounded-card border border-border p-8 text-center">
          <XCircle className="h-16 w-16 text-red-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Undangan Tidak Valid</h1>
          <p className="text-text-secondary mb-6">{error}</p>
          <Button onClick={() => router.push('/login')}>Kembali ke Login</Button>
        </div>
      </div>
    );
  }

  if (preview.status === 'EXPIRED') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas p-4">
        <div className="max-w-md w-full bg-surface rounded-card border border-border p-8 text-center">
          <Clock className="h-16 w-16 text-orange-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Undangan Kedaluwarsa</h1>
          <p className="text-text-secondary mb-6">
            Undangan untuk bergabung dengan {preview.organizationName} sudah kedaluwarsa.
          </p>
          <Button onClick={() => router.push('/login')}>Kembali ke Login</Button>
        </div>
      </div>
    );
  }

  if (preview.status !== 'PENDING') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas p-4">
        <div className="max-w-md w-full bg-surface rounded-card border border-border p-8 text-center">
          <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Undangan Sudah Diterima</h1>
          <p className="text-text-secondary mb-6">
            Anda sudah menjadi member dari {preview.organizationName}.
          </p>
          <Button onClick={() => router.push('/dashboard')}>Ke Dashboard</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas p-4">
      <div className="max-w-md w-full bg-surface rounded-card border border-border p-8">
        <div className="text-center mb-6">
          <div className="h-16 w-16 rounded-full bg-brand-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-8 w-8 text-brand-700" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Undangan Bergabung</h1>
          <p className="text-text-secondary">
            Anda diundang untuk bergabung dengan <strong>{preview.organizationName}</strong>
          </p>
        </div>

        <div className="bg-gray-50 rounded p-4 mb-6 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Email:</span>
            <span className="font-medium">{preview.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Role:</span>
            <span className="font-medium">{preview.role}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Berlaku sampai:</span>
            <span className="font-medium">
              {new Date(preview.expiresAt).toLocaleDateString('id-ID')}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <Button
            onClick={handleAccept}
            disabled={isAccepting}
            className="w-full"
          >
            {isAccepting ? 'Memproses...' : 'Terima Undangan'}
          </Button>
          <p className="text-xs text-center text-gray-500">
            Belum punya akun?{' '}
            <a
              href={`/register?invitation=${token}&email=${encodeURIComponent(preview.email)}`}
              className="text-brand-700 hover:underline"
            >
              Daftar di sini
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
