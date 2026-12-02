'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { DataTable, Column } from '@/components/data-display/DataTable';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SearchInput } from '@/components/forms/SearchInput';
import { FormField } from '@/components/forms/FormField';
import { Modal } from '@/components/feedback/Modal';
import { useToast } from '@/components/feedback/Toast';
import { useAuth } from '@/lib/auth/context';
import { facilityApi, Facility } from '@/lib/api/endpoints/facilities';
import { Plus, Edit2, Eye, Factory, MapPin, Calendar } from 'lucide-react';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function FacilitiesPage() {
  const { hasPermission } = useAuth();
  const { success, error: toastError } = useToast();

  const canCreate = hasPermission('facilities.create');
  const canEdit = hasPermission('facilities.edit');

  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // Create / Edit Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFacility, setEditingFacility] = useState<Facility | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    location: '',
  });

  // Preview Modal state
  const [previewFacility, setPreviewFacility] = useState<Facility | null>(null);

  const fetchFacilities = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await facilityApi.list();
      setFacilities(data);
    } catch (err: any) {
      setError(err.message || 'Gagal memuat data fasilitas');
      setFacilities([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFacilities();
  }, []);

  const filteredFacilities = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return facilities;
    return facilities.filter(
      (f) =>
        f.code.toLowerCase().includes(q) ||
        f.name.toLowerCase().includes(q) ||
        (f.location ?? '').toLowerCase().includes(q)
    );
  }, [facilities, search]);

  const handleOpenCreate = () => {
    setEditingFacility(null);
    setFormData({ code: '', name: '', location: '' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (facility: Facility) => {
    setEditingFacility(facility);
    setFormData({
      code: facility.code,
      name: facility.name,
      location: facility.location ?? '',
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const code = formData.code.trim();
      const name = formData.name.trim();
      const location = formData.location.trim();

      if (editingFacility) {
        await facilityApi.update(editingFacility.id, {
          code,
          name,
          location,
        });
        success('Data fasilitas berhasil diperbarui');
      } else {
        await facilityApi.create({
          code,
          name,
          location: location || undefined,
        });
        success('Fasilitas baru berhasil ditambahkan');
      }

      setIsModalOpen(false);
      fetchFacilities();
    } catch (err: any) {
      toastError(err.message || 'Gagal menyimpan fasilitas');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: Column<Facility>[] = [
    {
      key: 'code',
      header: 'Kode Fasilitas',
      render: (f) => (
        <span className="font-semibold text-brand-700">{f.code}</span>
      ),
    },
    {
      key: 'name',
      header: 'Nama Fasilitas',
      render: (f) => (
        <span className="font-medium text-text-primary">{f.name}</span>
      ),
    },
    {
      key: 'location',
      header: 'Lokasi',
      render: (f) => (
        <span className="text-xs text-text-secondary">
          {f.location || '-'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Terdaftar',
      render: (f) => (
        <span className="text-xs text-text-secondary">
          {formatDate(f.createdAt)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      align: 'right',
      render: (f) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPreviewFacility(f)}
            className="h-8 px-2 text-text-secondary hover:text-brand-700 hover:bg-brand-100/60"
            title="Lihat Detail Fasilitas"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="text-xs">Preview</span>
          </Button>
          {canEdit && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleOpenEdit(f)}
              className="h-8 px-2 text-text-secondary hover:text-brand-700"
            >
              <Edit2 className="h-3.5 w-3.5" />
              <span className="text-xs">Ubah</span>
            </Button>
          )}
        </div>
      ),
    },
  ];

  const isSearching = search.trim().length > 0;

  return (
    <AppShell
      title="Fasilitas & Pabrik"
      breadcrumb="Administrasi / Fasilitas"
    >
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-text-primary tracking-tight">
            Master Data Fasilitas
          </h2>
          <p className="text-xs text-text-secondary mt-0.5">
            Daftar pabrik, unit produksi, dan lini operasional yang terdaftar dalam organisasi.
          </p>
        </div>

        {canCreate && (
          <Button onClick={handleOpenCreate} className="shadow-sm">
            <Plus className="h-4 w-4" />
            Tambah Fasilitas
          </Button>
        )}
      </div>

      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3 mb-4 bg-surface p-3 rounded-card border border-border shadow-xs">
        <SearchInput
          placeholder="Cari kode, nama, atau lokasi fasilitas..."
          value={search}
          onSearchChange={setSearch}
          className="flex-1 max-w-none"
        />
      </div>

      {/* Facility Data Table */}
      <DataTable
        columns={columns}
        data={filteredFacilities}
        isLoading={isLoading}
        error={error}
        onRetry={fetchFacilities}
        emptyTitle={isSearching ? 'Fasilitas Tidak Ditemukan' : 'Belum Ada Fasilitas'}
        emptyDescription={
          isSearching
            ? `Tidak ada fasilitas yang cocok dengan pencarian "${search.trim()}".`
            : 'Belum ada fasilitas produksi yang terdaftar. Tambahkan fasilitas pertama untuk mulai mencatat batch produksi.'
        }
        emptyActionLabel={!isSearching && canCreate ? 'Tambah Fasilitas' : undefined}
        onEmptyAction={!isSearching && canCreate ? handleOpenCreate : undefined}
      />

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingFacility ? 'Ubah Data Fasilitas' : 'Tambah Fasilitas Baru'}
        description="Pastikan kode fasilitas unik dalam organisasi Anda."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-4 animate-in fade-in-0 duration-200">
            <FormField
              label="Kode Fasilitas"
              required
              hint="Maksimal 50 karakter dan harus unik, contoh: FAC-01, PABRIK-A"
            >
              <Input
                placeholder="Contoh: FAC-01"
                maxLength={50}
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                required
              />
            </FormField>

            <FormField label="Nama Fasilitas" required>
              <Input
                placeholder="Contoh: Pabrik Pengolahan Utama"
                maxLength={200}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </FormField>

            <FormField label="Lokasi" hint="Opsional: alamat atau kawasan industri">
              <Input
                placeholder="Contoh: Kawasan Industri Cikarang, Bekasi"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
            </FormField>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsModalOpen(false)}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>
              {editingFacility ? 'Simpan Perubahan' : 'Simpan Fasilitas'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Preview Modal */}
      <Modal
        isOpen={!!previewFacility}
        onClose={() => setPreviewFacility(null)}
        title="Detail Fasilitas"
        description="Informasi lengkap fasilitas produksi yang terdaftar."
        maxWidth="lg"
      >
        {previewFacility && (
          <div className="space-y-4 animate-in fade-in-0 duration-200">
            <div className="flex items-start justify-between p-4 rounded-card bg-canvas border border-border">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-card bg-brand-100 text-brand-700 border border-emerald-200 mt-0.5">
                  <Factory className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-brand-100 text-brand-950 border border-emerald-200">
                      {previewFacility.code}
                    </span>
                    <span className="text-xs text-text-secondary font-mono">
                      ID #{previewFacility.id}
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-text-primary mt-1">
                    {previewFacility.name}
                  </h4>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-card border border-border bg-surface">
                <span className="text-xs font-medium text-text-secondary flex items-center gap-1.5 mb-1">
                  <MapPin className="h-3.5 w-3.5" />
                  Lokasi
                </span>
                <span className="text-sm font-medium text-text-primary">
                  {previewFacility.location || '-'}
                </span>
              </div>

              <div className="p-3 rounded-card border border-border bg-surface">
                <span className="text-xs font-medium text-text-secondary flex items-center gap-1.5 mb-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Tanggal Terdaftar
                </span>
                <span className="text-sm font-medium text-text-primary">
                  {formatDate(previewFacility.createdAt)}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-border">
              {canEdit && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const target = previewFacility;
                    setPreviewFacility(null);
                    handleOpenEdit(target);
                  }}
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  Ubah Data
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                onClick={() => setPreviewFacility(null)}
              >
                Tutup
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
}
