import { apiClient } from '../client';

export interface Material {
  id: string;
  organizationId: string;
  code: string;
  name: string;
  unit: string;
  unitCostPerKg: string;
  isActive: boolean;
  createdAt: string;
}

export interface MaterialListParams {
  limit?: number;
  offset?: number;
}

export interface CreateMaterialPayload {
  code: string;
  name: string;
  unit: string;
  unitCostPerKg: string;
}

export interface UpdateMaterialPayload {
  code?: string;
  name?: string;
  unit?: string;
  unitCostPerKg?: string;
}

export const materialsApi = {
  async list(params?: MaterialListParams): Promise<Material[]> {
    return apiClient<Material[]>('/materials', {
      method: 'GET',
      params: params as Record<string, string | number>,
    });
  },

  async get(id: string): Promise<Material> {
    return apiClient<Material>(`/materials/${id}`, {
      method: 'GET',
    });
  },

  async create(data: CreateMaterialPayload): Promise<Material> {
    return apiClient<Material>('/materials', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async update(id: string, data: UpdateMaterialPayload): Promise<Material> {
    return apiClient<Material>(`/materials/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  async deactivate(id: string): Promise<Material> {
    return apiClient<Material>(`/materials/${id}`, {
      method: 'DELETE',
    });
  },
};

export const materialApi = materialsApi;
