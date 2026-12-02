'use client';

import React, { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { MetricCard } from '@/components/data-display/MetricCard';
import { DateRangeFilter } from '@/components/forms/DateRangeFilter';
import { LoadingState } from '@/components/data-display/LoadingState';
import { ErrorState } from '@/components/data-display/ErrorState';
import { dashboardApi, DashboardSummary } from '@/lib/api/endpoints/dashboard';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { formatDate } from '@/lib/utils';
import {
  Package,
  Factory,
  AlertCircle,
  TrendingUp,
  Scale,
} from 'lucide-react';

export default function DashboardPage() {
  const [startDate, setStartDate] = useState('2026-11-01');
  const [endDate, setEndDate] = useState('2026-11-30');
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [joinBanner, setJoinBanner] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('joined') === '1') {
      const org = sessionStorage.getItem('lastJoinedOrg') || 'organisasi';
      setJoinBanner(org);
      sessionStorage.removeItem('lastJoinedOrg');
      window.history.replaceState({}, '', '/dashboard');
      setTimeout(() => setJoinBanner(null), 5000);
    }
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await dashboardApi.summary({ from: startDate, to: endDate });
      setSummary(data);
    } catch (err: any) {
      setError(err.message || 'Gagal memuat data dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [startDate, endDate]);

  return (
    <AppShell title="Dashboard Operasional" breadcrumb="Utama / Ringkasan">
      {joinBanner && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center justify-between">
          <p className="text-sm text-green-800">
            Berhasil bergabung dengan <strong>{joinBanner}</strong> sebagai member.
          </p>
          <button onClick={() => setJoinBanner(null)} className="text-green-600 hover:text-green-800">
            ✕
          </button>
        </div>
      )}
      {/* Top filter bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-text-primary tracking-tight">
            Ringkasan Aktivitas Material & MFCA
          </h2>
          <p className="text-xs text-text-secondary mt-0.5">
            Monitoring kuantitas transaksi gudang dan aliran produksi secara real-time.
          </p>
        </div>

        <DateRangeFilter
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
        />
      </div>

      {isLoading ? (
        <LoadingState message="Memuat ringkasan KPI dan grafik..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchDashboardData} />
      ) : (
        <div className="space-y-6">
          {/* KPI Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Total Input Material"
              value={summary?.totalInputKg ?? 0}
              unit="kg"
              description="Material masuk produksi"
              icon={<Package className="h-5 w-5" />}
            />
            <MetricCard
              title="Total Produk Jadi"
              value={summary?.totalProductKg ?? 0}
              unit="kg"
              description="Output produksi"
              icon={<Factory className="h-5 w-5" />}
            />
            <MetricCard
              title="Total Loss Material"
              value={summary?.totalLossKg ?? 0}
              unit="kg"
              description="Material hilang/terbuang"
              icon={<AlertCircle className="h-5 w-5" />}
            />
            <MetricCard
              title="Batch Produksi"
              value={summary?.productionRuns ?? 0}
              unit="run"
              description="Total run dalam periode"
              icon={<TrendingUp className="h-5 w-5" />}
            />
          </div>

          {/* MFCA Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-card border border-border bg-surface p-5 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-text-primary">
                  Material Efficiency
                </h3>
                <Scale className="h-5 w-5 text-brand-700" />
              </div>
              <div className="text-3xl font-bold text-text-primary">
                {Number(summary?.materialEfficiency ?? 0).toFixed(1)}%
              </div>
              <p className="text-xs text-text-secondary mt-1">
                Rasio produk terhadap input material
              </p>
            </div>

            <div className="rounded-card border border-border bg-surface p-5 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-text-primary">
                  Material Loss Rate
                </h3>
                <AlertCircle className="h-5 w-5 text-rose-600" />
              </div>
              <div className="text-3xl font-bold text-rose-600">
                {Number(summary?.materialLossRate ?? 0).toFixed(1)}%
              </div>
              <p className="text-xs text-text-secondary mt-1">
                Biaya loss: Rp {Number(summary?.materialLossCostIdr ?? 0).toLocaleString('id-ID')}
              </p>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
