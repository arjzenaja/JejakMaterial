import { apiClient } from '../client';

export interface DashboardSummary {
  totalInputKg: number;
  totalProductKg: number;
  totalLossKg: number;
  materialEfficiency: number;
  materialLossRate: number;
  materialLossCostIdr: number;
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
