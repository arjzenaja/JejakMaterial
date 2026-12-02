import { apiClient } from '../client';

export interface Facility {
  id: string;
  organizationId: string;
  code: string;
  name: string;
  location: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FacilityListParams {
  limit?: number;
  offset?: number;
}

export interface CreateFacilityPayload {
  code: string;
  name: string;
  location?: string;
}

export interface UpdateFacilityPayload {
  code?: string;
  name?: string;
  location?: string;
}

export const facilitiesApi = {
  async list(params?: FacilityListParams): Promise<Facility[]> {
    return apiClient<Facility[]>('/facilities', {
      method: 'GET',
      params: params as Record<string, string | number>,
    });
  },

  async get(id: string): Promise<Facility> {
    return apiClient<Facility>(`/facilities/${id}`, {
      method: 'GET',
    });
  },

  async create(data: CreateFacilityPayload): Promise<Facility> {
    return apiClient<Facility>('/facilities', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async update(id: string, data: UpdateFacilityPayload): Promise<Facility> {
    return apiClient<Facility>(`/facilities/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },
};

export const facilityApi = facilitiesApi;
