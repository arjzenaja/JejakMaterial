import { apiClient } from '../client';

export interface DashboardSummary {
  totalInputKg: string;
  totalProductKg: string;
  totalLossKg: string;
  materialEfficiency: string;
  materialLossRate: string;
  materialLossCostIdr: string;
  productionRuns: number;
}

export const dashboardApi = {
  async summary(params?: { from?: string; to?: string }): Promise<DashboardSummary> {
    return apiClient<DashboardSummary>('/dashboard/summary', {
      method: 'GET',
      params: params as Record<string, string>,
    });
  },
};
