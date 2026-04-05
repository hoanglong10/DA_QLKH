// src/services/user.service.ts
import { apiFetch } from '@/lib/api-client';
import type { User, UpdateProfilePayload, ChangePasswordPayload } from '@/types/user';

type ApiResponse<T> = {
  data: T;
  message?: string;
  success?: boolean;
};

const BASE_URL = '/api/users';

export async function getCurrentUser(): Promise<User> {
  const res = await apiFetch<ApiResponse<User>>(`${BASE_URL}/me`);
  return res.data;
}

export async function updateProfile(payload: UpdateProfilePayload): Promise<User> {
  const res = await apiFetch<ApiResponse<User>>(`${BASE_URL}/me`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function changePassword(payload: ChangePasswordPayload): Promise<void> {
  await apiFetch<ApiResponse<void>>(`${BASE_URL}/me/password`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function uploadAvatar(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await apiFetch<ApiResponse<{ url: string }>>(`${BASE_URL}/me/avatar`, {
    method: 'POST',
    body: formData,
    headers: {}, // Let browser set Content-Type for FormData
  });
  return res.data.url;
}
