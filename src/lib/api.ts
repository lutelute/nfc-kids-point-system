import type {
  AuthStatusResponse,
  DashboardResponse,
  KidColor,
  KidDetailResponse,
  LiveSyncResponse,
} from '../../shared/types';

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });
  const data = (await res.json().catch(() => ({}))) as T & { message?: string };
  if (!res.ok) {
    throw new Error(data.message || `通信エラー (${res.status})`);
  }
  return data;
}

export const api = {
  getAuthStatus: () => requestJson<AuthStatusResponse>('/api/auth/status'),
  loginFamily: (pin: string) =>
    requestJson<{ status: string }>('/api/auth/family', {
      method: 'POST',
      body: JSON.stringify({ pin }),
    }),
  loginAdmin: (pin: string) =>
    requestJson<{ status: string }>('/api/auth/admin', {
      method: 'POST',
      body: JSON.stringify({ pin }),
    }),
  logout: (role?: 'admin' | 'family') =>
    requestJson<{ status: string }>(`/api/auth/logout${role ? `?role=${role}` : ''}`, {
      method: 'POST',
    }),

  getDashboard: () => requestJson<DashboardResponse>('/api/dashboard'),
  getLiveSync: () => requestJson<LiveSyncResponse>('/api/live'),
  getKidDetail: (id: string) => requestJson<KidDetailResponse>(`/api/kids/${encodeURIComponent(id)}`),

  updateKidAppearance: (id: string, payload: { avatar: string; color: KidColor }) =>
    requestJson<{ status: string; id: string; avatar: string; color: KidColor }>(
      `/api/kids/${encodeURIComponent(id)}/appearance`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    ),

  recordPoints: (payload: {
    kidId?: string;
    nfcId?: string;
    tagName?: string;
    points: number;
    note?: string;
    source?: string;
  }) =>
    requestJson<{
      status: string;
      message: string;
      eventId: number;
      points: number;
      kid: {
        id: string;
        name: string;
        avatar: string;
        totalEarned: number;
        balance: number;
        level: number;
        title: string;
        leveledUp: boolean;
      };
    }>('/api/points', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  undoEvent: (eventId: number) =>
    requestJson<{ status: string }>(`/api/events/${eventId}/undo`, { method: 'POST' }),

  redeemReward: (rewardId: string, kidId: string) =>
    requestJson<{
      status: string;
      eventId: number;
      kidName: string;
      rewardTitle: string;
      cost: number;
      newBalance: number;
    }>(`/api/rewards/${encodeURIComponent(rewardId)}/redeem`, {
      method: 'POST',
      body: JSON.stringify({ kidId }),
    }),

  createKid: (payload: { name: string; avatar: string; color: KidColor; nfcId?: string }) =>
    requestJson<{ status: string; id: string }>('/api/admin/kids', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateKid: (id: string, payload: { name?: string; avatar?: string; color?: KidColor }) =>
    requestJson<{ status: string }>(`/api/admin/kids/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteKid: (id: string) =>
    requestJson<{ status: string }>(`/api/admin/kids/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  upsertTag: (payload: { nfcId: string; kidId: string; label?: string; defaultPoints?: number }) =>
    requestJson<{ status: string }>('/api/admin/tags', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteTag: (nfcId: string) =>
    requestJson<{ status: string }>(`/api/admin/tags/${encodeURIComponent(nfcId)}`, {
      method: 'DELETE',
    }),

  createReward: (payload: { title: string; icon: string; cost: number; description?: string }) =>
    requestJson<{ status: string; id: string }>('/api/admin/rewards', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateReward: (id: string, payload: { title?: string; icon?: string; cost?: number; description?: string }) =>
    requestJson<{ status: string }>(`/api/admin/rewards/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteReward: (id: string) =>
    requestJson<{ status: string }>(`/api/admin/rewards/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  importCsv: (payload: { csvText: string; fallbackKidName?: string }) =>
    requestJson<{
      status: string;
      imported: number;
      duplicatesSkipped: number;
      parseSkipped: number;
      createdKids: string[];
    }>('/api/admin/import-csv', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
