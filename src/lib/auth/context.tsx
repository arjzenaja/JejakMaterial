'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import type { Organization, User } from '@/types';
import { authClient } from '@/lib/auth-client';
import { hasPermission as checkPermission } from "@/lib/roles";
import { ROLE_RANK } from '@/server/permissions';

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

interface AuthContextType {
  user: User | null;
  organization: Organization | null;
  role: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  createOrganization: (name: string) => Promise<Organization>;
  logout: () => Promise<void>;
  hasPermission: (permissionCode: string) => boolean;
}

interface MeResponse {
  user: { id: string; name: string; email: string };
  organization: Organization | null;
  role: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending } = authClient.useSession();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [orgLoading, setOrgLoading] = useState(true);

  const hasPermission = (permissionCode: string): boolean => {
    return checkPermission(role, permissionCode);
  };

  useEffect(() => {
    if (!session?.user) {
      setOrganization(null);
      setRole(null);
      setOrgLoading(false);
      return;
    }
    setOrgLoading(true);
    fetch('/api/v1/me', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        const data = json?.data as MeResponse | null;
        setOrganization(data?.organization ?? null);
        setRole(data?.role ?? null);
        setOrgLoading(false);
      })
      .catch(() => {
        setOrganization(null);
        setRole(null);
        setOrgLoading(false);
      });
  }, [session?.user]);

  const login = async (email: string, password: string) => {
    const result = await authClient.signIn.email({ email, password });
    if (result.error) throw new Error(result.error.message || 'Login gagal');
    if (!result.data?.user) throw new Error('Login berhasil tapi sesi tidak ditemukan');
    return result.data.user as User;
  };

  const register = async ({ name, email, password }: RegisterPayload) => {
    const result = await authClient.signUp.email({ name, email, password });
    if (result.error) throw new Error(result.error.message || 'Registrasi gagal');
    if (!result.data?.user) throw new Error('Registrasi berhasil tapi sesi tidak ditemukan');
    return result.data.user as User;
  };

  const createOrganization = async (name: string) => {
    const res = await fetch('/api/v1/organizations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ name }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => null);
      throw new Error(err?.error?.message || 'Gagal membuat organisasi');
    }
    const json = await res.json();
    const org = json.data;
    setOrganization(org);
    setRole('OWNER'); // Backend always creates OWNER membership
    return org;
  };

  const logout = async () => {
    await authClient.signOut();
    setOrganization(null);
  };

  const user = session?.user
    ? { ...session.user, organization_id: organization?.id ?? null }
    : null;

  return (
    <AuthContext.Provider
      value={{
        user,
        organization,
        role,
        isLoading: isPending || orgLoading,
        isAuthenticated: !!session?.user,
        login,
        register,
        createOrganization,
        logout,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
