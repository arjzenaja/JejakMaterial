import { apiClient } from '../client';

export interface MfcaReportRow {
  id: string;
  runNumber: string;
  productName: string;
  productionDate: string;
  runStatus: string;
  inputKg: string;
  productKg: string;
  lossKg: string;
  returnedKg: string;
  varianceKg: string;
  materialEfficiency: string;
  materialLossRate: string;
  materialLossCost: string;
}

export const reportApi = {
  async mfca(params?: { from?: string; to?: string }): Promise<MfcaReportRow[]> {
    return apiClient<MfcaReportRow[]>('/reports/mfca', {
      method: 'GET',
      params: params as Record<string, string>,
    });
  },

  async mfcaExport(params?: { from?: string; to?: string }): Promise<Blob> {
    const url = new URL('/api/v1/reports/mfca/export', window.location.origin);
    if (params?.from) url.searchParams.set('from', params.from);
    if (params?.to) url.searchParams.set('to', params.to);
    const response = await fetch(url.toString(), { credentials: 'include' });
    if (!response.ok) throw new Error('Export gagal');
    return response.blob();
  },
};
