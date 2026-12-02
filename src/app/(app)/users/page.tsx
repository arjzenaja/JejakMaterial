'use client';

import React, { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { DataTable, Column } from '@/components/data-display/DataTable';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SelectField } from '@/components/forms/SelectField';
import { FormField } from '@/components/forms/FormField';
import { Modal } from '@/components/feedback/Modal';
import { useToast } from '@/components/feedback/Toast';
import { userApi, type Member, type Invitation } from '@/lib/api/endpoints/users';
import { Users, Plus, Trash2, Edit2 } from 'lucide-react';

const ROLE_OPTIONS = [
  { value: 'ADMIN', label: 'Admin' },
  { value: 'MANAGER', label: 'Manager' },
  { value: 'STAFF', label: 'Staff' },
  { value: 'VIEWER', label: 'Viewer' },
];

export default function UsersPage() {
  const { success, error: toastError } = useToast();
  const [members, setMembers] = useState<Member[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<Member['role']>('STAFF');
  const [isSaving, setIsSaving] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [editRole, setEditRole] = useState<Member['role']>('STAFF');
  const [invitationUrl, setInvitationUrl] = useState<string | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const results = await Promise.allSettled([userApi.list(), userApi.listInvitations()]);
      const [membersResult, invitationsResult] = results;
      
      if (membersResult.status === 'fulfilled') {
        setMembers(membersResult.value);
      }
      if (invitationsResult.status === 'fulfilled') {
        setInvitations(invitationsResult.value);
      } else {
        setInvitations([]);
      }
    } catch (err: any) {
      toastError(err.message || 'Gagal memuat data pengguna');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const result = await userApi.invite(inviteEmail, inviteRole);
      setInvitationUrl(result.invitationUrl);
      setInviteEmail('');
      setInviteRole('STAFF');
      fetchData();
    } catch (err: any) {
      toastError(err.message || 'Gagal mengirim undangan');
      setIsInviteModalOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  const copyToClipboard = () => {
    if (invitationUrl) {
      navigator.clipboard.writeText(invitationUrl);
      success('Link berhasil disalin');
    }
  };

  const closeInviteFlow = () => {
    setIsInviteModalOpen(false);
    setInvitationUrl(null);
  };

  const handleResend = async (id: string) => {
    try {
      const result = await userApi.resendInvitation(id);
      setInvitationUrl(result.invitationUrl);
      setIsInviteModalOpen(true);
      success('Undangan dikirim ulang');
      fetchData();
    } catch (err: any) {
      toastError(err.message || 'Gagal mengirim ulang undangan');
    }
  };

  const handleRevoke = async (id: string) => {
    if (!confirm('Batalkan undangan ini?')) return;
    try {
      await userApi.revokeInvitation(id);
      success('Undangan dibatalkan');
      fetchData();
    } catch (err: any) {
      toastError(err.message || 'Gagal membatalkan undangan');
    }
  };

  const handleUpdateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    setIsSaving(true);
    try {
      await userApi.updateRole(editingMember.id, editRole);
      success('Role berhasil diperbarui');
      setEditingMember(null);
      fetchData();
    } catch (err: any) {
      toastError(err.message || 'Gagal memperbarui role');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveMember = async (id: string) => {
    if (!confirm('Hapus member ini?')) return;
    try {
      await userApi.remove(id);
      success('Member berhasil dihapus');
      fetchData();
    } catch (err: any) {
      toastError(err.message || 'Gagal menghapus member');
    }
  };

  const memberColumns: Column<Member>[] = [
    { key: 'name', header: 'Nama' },
    { key: 'email', header: 'Email' },
    {
      key: 'role',
      header: 'Role',
      render: (m) => <StatusBadge status={m.role} label={m.role} />,
    },
    {
      key: 'actions',
      header: '',
      render: (m) =>
        m.role !== 'OWNER' ? (
          <div className="flex gap-2 justify-end">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setEditingMember(m);
                setEditRole(m.role);
              }}
            >
              <Edit2 className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="ghost" onClick={() => handleRemoveMember(m.id)}>
              <Trash2 className="w-4 h-4 text-red-600" />
            </Button>
          </div>
        ) : null,
    },
  ];

  const invitationColumns: Column<Invitation>[] = [
    { key: 'email', header: 'Email' },
    {
      key: 'role',
      header: 'Role',
      render: (i) => <StatusBadge status={i.role} label={i.role} />,
    },
    {
      key: 'status',
      header: 'Status',
      render: (i) => <StatusBadge status={i.status} label={i.status} />,
    },
    {
      key: 'expiresAt',
      header: 'Kedaluwarsa',
      render: (i) => new Date(i.expiresAt).toLocaleDateString('id-ID'),
    },
    {
      key: 'actions',
      header: '',
      render: (i) => i.status === 'PENDING' ? (
        <div className="flex gap-2 justify-end">
          <Button size="sm" variant="ghost" onClick={() => handleResend(i.id)}>
            Kirim Ulang
          </Button>
          <Button size="sm" variant="ghost" onClick={() => handleRevoke(i.id)}>
            <Trash2 className="w-4 h-4 text-red-600" />
          </Button>
        </div>
      ) : null,
    },
  ];

  return (
    <AppShell title="Manajemen Pengguna">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Manajemen Pengguna</h2>
          <Button onClick={() => setIsInviteModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Undang Pengguna
          </Button>
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-4">Member Aktif</h3>
          <DataTable columns={memberColumns} data={members} isLoading={isLoading} />
        </div>

        {invitations.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold mb-4">Undangan Pending</h3>
            <DataTable columns={invitationColumns} data={invitations} isLoading={isLoading} />
          </div>
        )}
      </div>

      <Modal
        isOpen={isInviteModalOpen}
        onClose={closeInviteFlow}
        title={invitationUrl ? "Link Undangan" : "Undang Pengguna Baru"}
      >
        {invitationUrl ? (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Link undangan hanya ditampilkan sekali. Salin dan kirim ke email tujuan.
            </p>
            <div className="flex gap-2">
              <Input value={invitationUrl} readOnly className="flex-1" />
              <Button onClick={copyToClipboard}>Salin</Button>
            </div>
            <Button variant="ghost" onClick={closeInviteFlow} className="w-full">
              Tutup
            </Button>
          </div>
        ) : (
          <form onSubmit={handleInvite} className="space-y-4">
            <FormField label="Email" required>
              <Input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                required
              />
            </FormField>
            <FormField label="Role">
              <SelectField
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as Member['role'])}
                options={ROLE_OPTIONS}
              />
            </FormField>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="ghost" onClick={closeInviteFlow}>
                Batal
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Mengirim...' : 'Kirim Undangan'}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        isOpen={!!editingMember}
        onClose={() => setEditingMember(null)}
        title="Ubah Role Member"
      >
        <form onSubmit={handleUpdateRole} className="space-y-4">
          <p className="text-sm text-gray-600">
            {editingMember?.name} ({editingMember?.email})
          </p>
          <FormField label="Role Baru">
            <SelectField
              value={editRole}
              onChange={(e) => setEditRole(e.target.value as Member['role'])}
              options={ROLE_OPTIONS}
            />
          </FormField>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="ghost" onClick={() => setEditingMember(null)}>
              Batal
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
