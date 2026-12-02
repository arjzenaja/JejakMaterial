import { apiClient } from '../client';

export interface Member {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: 'OWNER' | 'ADMIN' | 'MANAGER' | 'STAFF' | 'VIEWER';
  createdAt: string;
}

export interface Invitation {
  id: string;
  userId: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'MANAGER' | 'STAFF' | 'VIEWER';
  invitedBy: string;
  createdAt: string;
  token: string;
}

export const userApi = {
  async list(): Promise<Member[]> {
    return apiClient<Member[]>('/users', { method: 'GET' });
  },

  async invite(email: string, role: Member['role']): Promise<{ token: string }> {
    return apiClient<{ token: string }>('/users', {
      method: 'POST',
      body: JSON.stringify({ email, role }),
    });
  },

  async updateRole(id: string, role: Member['role']): Promise<Member> {
    return apiClient<Member>(`/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
  },

  async remove(id: string): Promise<void> {
    await apiClient(`/users/${id}`, { method: 'DELETE' });
  },

  async listInvitations(): Promise<Invitation[]> {
    return apiClient<Invitation[]>('/users/invitations', { method: 'GET' });
  },

  async deleteInvitation(id: string): Promise<void> {
    await apiClient(`/users/invitations/${id}`, { method: 'DELETE' });
  },
};
