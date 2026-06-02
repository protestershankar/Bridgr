import { apiClient } from './client';

export interface KPICardData {
  title: string;
  value: number | string;
  changePercentage: number;
  timeframe: string;
}

export interface ChartDataPoint {
  label: string;
  value: number;
  comparisonValue?: number;
}

export interface DashboardAnalytics {
  kpis: KPICardData[];
  earningsOverTime: ChartDataPoint[];
  jobCompletionRate: ChartDataPoint[];
  userGrowth: ChartDataPoint[];
  platformFees: ChartDataPoint[];
}

export const analyticsApi = {
  getWorkerAnalytics: async (timeframe: '7d' | '30d' | 'all' = '30d'): Promise<DashboardAnalytics> => {
    const { data } = await apiClient.get<DashboardAnalytics>('/analytics/worker', {
      params: { timeframe },
    });
    return data;
  },

  getClientAnalytics: async (timeframe: '7d' | '30d' | 'all' = '30d'): Promise<DashboardAnalytics> => {
    const { data } = await apiClient.get<DashboardAnalytics>('/analytics/client', {
      params: { timeframe },
    });
    return data;
  },

  getAdminAnalytics: async (timeframe: '7d' | '30d' | 'all' = '30d'): Promise<DashboardAnalytics> => {
    const { data } = await apiClient.get<DashboardAnalytics>('/analytics/admin', {
      params: { timeframe },
    });
    return data;
  },
};
