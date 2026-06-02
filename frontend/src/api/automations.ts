import { apiClient } from './client';

export interface AutomationRule {
  id: string;
  name: string;
  trigger: string;
  action: string;
  conditions: Record<string, unknown>;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export const automationsApi = {
  getAll: async (): Promise<AutomationRule[]> => {
    const { data } = await apiClient.get<AutomationRule[]>('/automations');
    return data;
  },

  getById: async (id: string): Promise<AutomationRule> => {
    const { data } = await apiClient.get<AutomationRule>(`/automations/${id}`);
    return data;
  },

  create: async (rule: Omit<AutomationRule, 'id' | 'createdAt' | 'updatedAt'>): Promise<AutomationRule> => {
    const { data } = await apiClient.post<AutomationRule>('/automations', rule);
    return data;
  },

  update: async (id: string, rule: Partial<AutomationRule>): Promise<AutomationRule> => {
    const { data } = await apiClient.put<AutomationRule>(`/automations/${id}`, rule);
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/automations/${id}`);
  },

  toggleActive: async (id: string, isActive: boolean): Promise<AutomationRule> => {
    const { data } = await apiClient.post<AutomationRule>(`/automations/${id}/toggle`, { isActive });
    return data;
  },
};
