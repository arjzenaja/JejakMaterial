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
  email: string;
  role: 'ADMIN' | 'MANAGER' | 'STAFF' | 'VIEWER';
  status: 'PENDING' | 'ACCEPTED' | 'REVOKED' | 'EXPIRED';
  expiresAt: string;
  invitedBy: string;
  inviterName: string;
  createdAt: string;
}

export const userApi = {
  async list(): Promise<Member[]> {
    return apiClient<Member[]>('/users', { method: 'GET' });
  },

  async invite(email: string, role: Member['role']): Promise<{ invitationUrl: string }> {
    return apiClient<{ invitationUrl: string }>('/users/invitations', {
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

  async resendInvitation(id: string): Promise<{ invitationUrl: string }> {
    return apiClient<{ invitationUrl: string }>(`/users/invitations/${id}`, { method: 'POST' });
  },

  async revokeInvitation(id: string): Promise<void> {
    await apiClient(`/users/invitations/${id}`, { method: 'DELETE' });
  },
};
