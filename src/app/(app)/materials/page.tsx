'use client';

import React, { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { DataTable, Column } from '@/components/data-display/DataTable';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SearchInput } from '@/components/forms/SearchInput';
import { SelectField } from '@/components/forms/SelectField';
import { FormField } from '@/components/forms/FormField';
import { Modal } from '@/components/feedback/Modal';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { useToast } from '@/components/feedback/Toast';
import { materialApi, Material } from '@/lib/api/endpoints/materials';
import { Plus, Edit2, Ban, Eye, Package, FileText, Info } from 'lucide-react';

export default function MaterialManagementPage() {
  const { success, error: toastError } = useToast();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Preview State
  const [previewMaterial, setPreviewMaterial] = useState<Material | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    unit: 'kg',
    unitCostPerKg: '0',
  });

  // Deactivate state
  const [deactivatingMaterial, setDeactivatingMaterial] = useState<Material | null>(null);
  const [isDeactivating, setIsDeactivating] = useState(false);

  const fetchMaterials = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const materials = await materialApi.list();
      setMaterials(materials);
    } catch (err: any) {
      setError(err.message || 'Gagal memuat data material');
      setMaterials([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  const handleOpenCreate = () => {
    setEditingMaterial(null);
    setFormData({
      code: '',
      name: '',
      unit: 'kg',
      unitCostPerKg: '0',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (material: Material) => {
    setEditingMaterial(material);
    setFormData({
      code: material.code,
      name: material.name,
      unit: material.unit,
      unitCostPerKg: material.unitCostPerKg,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingMaterial) {
        await materialApi.update(editingMaterial.id, {
          name: formData.name,
          unit: formData.unit,
          unitCostPerKg: formData.unitCostPerKg,
        });
        success('Data material berhasil diperbarui');
      } else {
        await materialApi.create({
          code: formData.code,
          name: formData.name,
          unit: formData.unit,
          unitCostPerKg: formData.unitCostPerKg,
        });
        success('Material baru berhasil ditambahkan');
      }
      setIsModalOpen(false);
      fetchMaterials();
    } catch (err: any) {
      toastError(err.message || 'Gagal menyimpan material');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDeactivate = async () => {
    if (!deactivatingMaterial) return;
    setIsDeactivating(true);
    try {
      await materialApi.deactivate(deactivatingMaterial.id);
      success(`Material ${deactivatingMaterial.code} dinonaktifkan`);
      setDeactivatingMaterial(null);
      fetchMaterials();
    } catch (err: any) {
      toastError(err.message || 'Gagal menonaktifkan material');
    } finally {
      setIsDeactivating(false);
    }
  };

  const columns: Column<Material>[] = [
    {
      key: 'code',
      header: 'Kode Material',
      render: (m) => (
        <span className="font-semibold text-brand-700">{m.code}</span>
      ),
    },
    {
      key: 'name',
      header: 'Nama Material',
      render: (m) => (
        <div className="flex flex-col">
          <span className="font-medium text-text-primary">{m.name}</span>
        </div>
      ),
    },
    {
      key: 'unit',
      header: 'Satuan',
      render: (m) => (
        <span className="text-xs font-medium text-text-secondary">
          {m.unit}
        </span>
      ),
    },
    {
      key: 'unitCostPerKg',
      header: 'Biaya/kg',
      render: (m) => (
        <span className="text-xs font-medium text-text-secondary">
          Rp {parseFloat(m.unitCostPerKg).toLocaleString('id-ID')}
        </span>
      ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (m) => (
        <StatusBadge
          status={m.isActive ? 'active' : 'inactive'}
          label={m.isActive ? 'Aktif' : 'Nonaktif'}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      align: 'right',
      render: (m) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPreviewMaterial(m)}
            className="h-8 px-2 text-text-secondary hover:text-brand-700 hover:bg-brand-100/60"
            title="Lihat Pratinjau Detail Material"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="text-xs">Preview</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleOpenEdit(m)}
            className="h-8 px-2 text-text-secondary hover:text-brand-700"
          >
            <Edit2 className="h-3.5 w-3.5" />
            <span className="text-xs">Ubah</span>
          </Button>
          {m.isActive && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDeactivatingMaterial(m)}
              className="h-8 px-2 text-text-secondary hover:text-rose-600 hover:bg-rose-50"
            >
              <Ban className="h-3.5 w-3.5" />
              <span className="text-xs">Nonaktif</span>
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <AppShell
      title="Master Data Material"
      breadcrumb="Inventaris / Manajemen Material"
    >
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-text-primary tracking-tight">
            Katalog Master Material
          </h2>
          <p className="text-xs text-text-secondary mt-0.5">
            Daftar master material terdaftar yang menjadi basis pergerakan stok dan BOM produksi.
          </p>
        </div>

        <Button onClick={handleOpenCreate} className="shadow-sm">
          <Plus className="h-4 w-4" />
          Tambah Material
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3 mb-4 bg-surface p-3 rounded-card border border-border shadow-xs">
        <SearchInput
          placeholder="Cari kode atau nama material..."
          value={search}
          onSearchChange={setSearch}
          className="flex-1 max-w-none"
        />
      </div>

      {/* Material Data Table */}
      <DataTable
        columns={columns}
        data={materials}
        isLoading={isLoading}
        error={error}
        onRetry={fetchMaterials}
        emptyTitle="Belum Ada Material"
        emptyDescription="Katalog master material Anda masih kosong. Tambahkan material pertama untuk mulai mencatat pergerakan."
        emptyActionLabel="Tambah Material"
        onEmptyAction={handleOpenCreate}
      />

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingMaterial ? 'Ubah Data Material' : 'Tambah Master Material'}
        description="Pastikan kode unik dan unit dasar sesuai dengan standar operasional pabrik."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-4 animate-in fade-in-0 duration-200">
            <FormField label="Kode Material" required hint="Harus unik, contoh: BB-001, PJ-001">
              <Input
                placeholder="Contoh: BB-001"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                disabled={!!editingMaterial}
                required
              />
            </FormField>

            <FormField label="Nama Material" required>
              <Input
                placeholder="Contoh: Bahan Baku Gandum A"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Satuan" required hint="Contoh: kg, liter, pcs">
                <Input
                  placeholder="kg"
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  required
                />
              </FormField>

              <FormField label="Biaya per kg" required hint="Dalam Rupiah">
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0"
                  value={formData.unitCostPerKg}
                  onChange={(e) => setFormData({ ...formData, unitCostPerKg: e.target.value })}
                  required
                />
              </FormField>
            </div>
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
              {editingMaterial ? 'Simpan Perubahan' : 'Simpan Material'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Preview Modal */}
      <Modal
        isOpen={!!previewMaterial}
        onClose={() => setPreviewMaterial(null)}
        title="Pratinjau Material"
        description="Detail spesifikasi dan atribut master data material."
        maxWidth="lg"
      >
        {previewMaterial && (
          <div className="space-y-4 animate-in fade-in-0 duration-200">
            {/* Top Identity Card */}
            <div className="flex items-start justify-between p-4 rounded-card bg-canvas border border-border">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-card bg-brand-100 text-brand-700 border border-emerald-200 mt-0.5">
                  <Package className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-brand-100 text-brand-950 border border-emerald-200">
                      {previewMaterial.code}
                    </span>
                    <span className="text-xs text-text-secondary font-mono">
                      ID #{previewMaterial.id}
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-text-primary mt-1">
                    {previewMaterial.name}
                  </h4>
                </div>
              </div>

              <StatusBadge
                status={previewMaterial.isActive ? 'active' : 'inactive'}
                label={previewMaterial.isActive ? 'Aktif' : 'Nonaktif'}
              />
            </div>

            {/* Material Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-card border border-border bg-surface">
                <span className="text-xs font-medium text-text-secondary block mb-1">
                  Satuan
                </span>
                <span className="text-sm font-semibold text-text-primary">
                  {previewMaterial.unit}
                </span>
              </div>

              <div className="p-3 rounded-card border border-border bg-surface">
                <span className="text-xs font-medium text-text-secondary block mb-1">
                  Biaya per kg
                </span>
                <span className="text-sm font-semibold text-text-primary">
                  Rp {parseFloat(previewMaterial.unitCostPerKg).toLocaleString('id-ID')}
                </span>
              </div>

              <div className="p-3 rounded-card border border-border bg-surface">
                <span className="text-xs font-medium text-text-secondary block mb-1">
                  Status Operasional
                </span>
                <span className="text-sm font-medium text-text-primary">
                  {previewMaterial.isActive
                    ? 'Tersedia untuk transaksi & BOM'
                    : 'Dinonaktifkan (arsip historis)'}
                </span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between pt-3 border-t border-border">
              <div className="flex items-center gap-1.5 text-xs text-text-secondary">
                <Info className="h-3.5 w-3.5" />
                <span>Informasi bersifat hanya-baca (Read-Only)</span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPreviewMaterial(null)}
                >
                  Tutup
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    const target = previewMaterial;
                    setPreviewMaterial(null);
                    handleOpenEdit(target);
                  }}
                >
                  <Edit2 className="h-3.5 w-3.5 mr-1" />
                  Ubah Data
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Deactivate Confirmation */}
      <ConfirmDialog
        isOpen={!!deactivatingMaterial}
        onClose={() => setDeactivatingMaterial(null)}
        onConfirm={handleConfirmDeactivate}
        title="Nonaktifkan Material"
        message={`Apakah Anda yakin ingin menonaktifkan material [${deactivatingMaterial?.code}] ${deactivatingMaterial?.name}? Data historis transaksi akan tetap terjaga untuk audit.`}
        confirmText="Nonaktifkan"
        isDestructive
        isLoading={isDeactivating}
      />
    </AppShell>
  );
}
