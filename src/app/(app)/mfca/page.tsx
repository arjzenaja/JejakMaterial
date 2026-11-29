'use client';

import React, { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { DataTable, Column } from '@/components/data-display/DataTable';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SelectField } from '@/components/forms/SelectField';
import { DatePicker } from '@/components/forms/DatePicker';
import { FormField } from '@/components/forms/FormField';
import { Modal } from '@/components/feedback/Modal';
import { useToast } from '@/components/feedback/Toast';
import { reportApi, MfcaReportRow } from '@/lib/api/endpoints/reports';
import { formatDate, formatNumber } from '@/lib/utils';
import { Eye, Download, PieChart, FileText } from 'lucide-react';

export default function MfcaAnalysisPage() {
  const { success, error: toastError } = useToast();
  const [analyses, setAnalyses] = useState<MfcaReportRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modals
  const [viewingAnalysis, setViewingAnalysis] = useState<MfcaReportRow | null>(null);

  // Filter
  const [startDate, setStartDate] = useState('2026-11-01');
  const [endDate, setEndDate] = useState('2026-11-30');

  const fetchAnalyses = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await reportApi.mfca({ from: startDate, to: endDate });
      setAnalyses(data);
    } catch (err: any) {
      setError(err.message || 'Gagal memuat laporan MFCA');
      setAnalyses([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const blob = await reportApi.mfcaExport({ from: startDate, to: endDate });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mfca-report-${startDate}-${endDate}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      success('Laporan MFCA berhasil diekspor');
    } catch (err: any) {
      toastError(err.message || 'Gagal mengekspor laporan');
    }
  };

  useEffect(() => {
    fetchAnalyses();
  }, []);

  useEffect(() => {
    fetchAnalyses();
  }, [startDate, endDate]);

  const columns: Column<MfcaReportRow>[] = [
    {
      key: 'runNumber',
      header: 'No. Run',
      render: (a) => (
        <span className="font-semibold text-brand-700">{a.runNumber}</span>
      ),
    },
    {
      key: 'productName',
      header: 'Produk',
      render: (a) => (
        <span className="text-xs text-text-primary">{a.productName}</span>
      ),
    },
    {
      key: 'productionDate',
      header: 'Tanggal Produksi',
      render: (a) => (
        <span className="text-xs text-text-secondary">
          {formatDate(a.productionDate)}
        </span>
      ),
    },
    {
      key: 'efficiency',
      header: 'Efisiensi Material',
      render: (a) => (
        <span className="text-xs font-semibold text-brand-700">
          {a.materialEfficiency.toFixed(1)}%
        </span>
      ),
    },
    {
      key: 'lossRate',
      header: 'Tingkat Loss',
      render: (a) => (
        <span className="text-xs font-semibold text-rose-600">
          {a.materialLossRate.toFixed(1)}%
        </span>
      ),
    },
    {
      key: 'lossCost',
      header: 'Biaya Loss',
      render: (a) => (
        <span className="text-xs text-text-secondary">
          Rp {a.materialLossCost.toLocaleString('id-ID')}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (a) => (
        <StatusBadge
          status={a.runStatus === 'CLOSED' ? 'active' : 'pending'}
          label={a.runStatus}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      align: 'right',
      render: (a) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setViewingAnalysis(a)}
          className="h-8 px-2 text-xs gap-1"
        >
          <Eye className="h-3.5 w-3.5 text-brand-700" />
          Detail
        </Button>
      ),
    },
  ];

  return (
    <AppShell
      title="Analisis MFCA (Material Flow Cost Accounting)"
      breadcrumb="Analisis / MFCA Analysis"
    >
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-text-primary tracking-tight">
            Laporan MFCA (Material Flow Cost Accounting)
          </h2>
          <p className="text-xs text-text-secondary mt-0.5">
            Analisis efisiensi material dan biaya loss per batch produksi
          </p>
        </div>

        <div className="flex gap-2">
          <DatePicker
            value={startDate}
            onChange={setStartDate}
            placeholder="Dari"
          />
          <DatePicker
            value={endDate}
            onChange={setEndDate}
            placeholder="Sampai"
          />
          <Button onClick={handleExport} className="shadow-sm gap-1.5">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Analysis Table */}
      <DataTable
        columns={columns}
        data={analyses}
        isLoading={isLoading}
        error={error}
        onRetry={fetchAnalyses}
        emptyTitle="Belum Ada Laporan MFCA"
        emptyDescription="Belum ada batch produksi yang ditutup dalam periode ini."
      />
    </AppShell>
  );
}
