export class ApiError extends Error {
  status: number;
  data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export class ValidationError extends ApiError {
  errors: Record<string, string[]>;
  constructor(message: string, errors: Record<string, string[]>) {
    super(message, 422, errors);
    this.name = 'ValidationError';
    this.errors = errors;
  }
}

export class AuthError extends ApiError {
  constructor(message: string = 'Sesi telah berakhir atau Anda belum login.') {
    super(message, 401);
    this.name = 'AuthError';
  }
}

export class PermissionError extends ApiError {
  constructor(message: string = 'Anda tidak memiliki hak akses untuk tindakan ini.') {
    super(message, 403);
    this.name = 'PermissionError';
  }
}

export class NotFoundError extends ApiError {
  constructor(message: string = 'Data tidak ditemukan.') {
    super(message, 404);
    this.name = 'NotFoundError';
  }
}

export class ServerError extends ApiError {
  constructor(message: string = 'Terjadi kesalahan pada server backend.') {
    super(message, 500);
    this.name = 'ServerError';
  }
}

// shortcut: relative base URL (same-origin); upgrade to env var when multi-domain deployment needed
const API_BASE_URL = '/api/v1';

export interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined | null>;
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { params, headers = {}, ...rest } = options;

  let url = endpoint.startsWith('http')
    ? endpoint
    : `${API_BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  if (params) {
    const searchParams = new URLSearchParams();
    for (const [key, val] of Object.entries(params)) {
      if (val !== undefined && val !== null && val !== '') {
        searchParams.append(key, String(val));
      }
    }
    const queryString = searchParams.toString();
    if (queryString) {
      url += (url.includes('?') ? '&' : '?') + queryString;
    }
  }

  const defaultHeaders: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };

  const response = await fetch(url, {
    ...rest,
    credentials: 'include',
    headers: {
      ...defaultHeaders,
      ...(headers as Record<string, string>),
    },
  });

  let responseData: any = null;
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    try {
      responseData = await response.json();
    } catch {
      responseData = null;
    }
  } else {
    try {
      const text = await response.text();
      responseData = text ? { message: text } : null;
    } catch {
      responseData = null;
    }
  }

  if (!response.ok) {
    const message =
      responseData?.error?.message ||
      responseData?.message ||
      `Permintaan gagal dengan status ${response.status} (${response.statusText})`;

    if (response.status === 401) {
      throw new AuthError(message);
    }
    if (response.status === 403) {
      throw new PermissionError(message);
    }
    if (response.status === 404) {
      throw new NotFoundError(message);
    }
    if (response.status === 422 || response.status === 400) {
      // shortcut: map {details:[{field,message}]} to {field:[message]}; upgrade when multiple errors per field needed
      const details = responseData?.error?.details || responseData?.errors || [];
      const errors: Record<string, string[]> = {};
      if (Array.isArray(details)) {
        for (const d of details) {
          if (d.field) errors[d.field] = [d.message || 'Invalid'];
        }
      }
      throw new ValidationError(message, errors);
    }
    if (response.status >= 500) {
      throw new ServerError(message);
    }
    throw new ApiError(message, response.status, responseData);
  }

  // shortcut: unwrap {data} envelope; upgrade when meta/pagination needed
  return (responseData?.data ?? responseData) as T;
}
