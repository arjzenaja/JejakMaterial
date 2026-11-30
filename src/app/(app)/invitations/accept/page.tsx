'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FormField } from '@/components/forms/FormField';
import { useToast } from '@/components/feedback/Toast';
import { CheckCircle } from 'lucide-react';

export default function AcceptInvitationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tokenFromUrl = searchParams?.get('token') || '';
  const { success, error: toastError } = useToast();

  const [token, setToken] = useState(tokenFromUrl);
  const [isAccepting, setIsAccepting] = useState(false);

  const handleAccept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) {
      toastError('Token undangan harus diisi');
      return;
    }

    setIsAccepting(true);
    try {
      const res = await fetch('/api/v1/users/invitations/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ token: token.trim() }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error?.message || 'Gagal menerima undangan');
      }

      success('Undangan berhasil diterima');
      router.push('/dashboard');
    } catch (err: any) {
      toastError(err.message || 'Gagal menerima undangan');
    } finally {
      setIsAccepting(false);
    }
  };

  return (
    <AppShell title="Terima Undangan" breadcrumb="Undangan">
      <div className="max-w-md mx-auto mt-12">
        <div className="rounded-card border border-border bg-surface p-8 shadow-sm">
          <div className="flex flex-col items-center mb-6">
            <div className="h-16 w-16 rounded-full bg-brand-100 flex items-center justify-center mb-4">
              <CheckCircle className="h-8 w-8 text-brand-700" />
            </div>
            <h1 className="text-2xl font-bold text-text-primary mb-2">
              Terima Undangan
            </h1>
            <p className="text-sm text-text-secondary text-center">
              Masukkan token undangan untuk bergabung dengan organisasi
            </p>
          </div>

          <form onSubmit={handleAccept} className="space-y-4">
            <FormField label="Token Undangan" required>
              <Input
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Masukkan token dari email undangan"
                disabled={isAccepting}
              />
            </FormField>

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              disabled={isAccepting || !token.trim()}
            >
              {isAccepting ? 'Memproses...' : 'Terima Undangan'}
            </Button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
