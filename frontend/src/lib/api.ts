import axios, { AxiosError } from 'axios';
import type {
  AuthResponse,
  Server,
  ServerDetail,
  Channel,
  Message,
  Friend,
  DirectConversation,
  Notification,
  PageResponse,
  User,
  ApiError,
} from '../types';

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiError>) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && originalRequest) {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken && !originalRequest.url?.includes('/auth/refresh')) {
        try {
          const { data } = await axios.post<AuthResponse>('/api/v1/auth/refresh', {
            refreshToken,
          });
          localStorage.setItem('accessToken', data.accessToken);
          localStorage.setItem('refreshToken', data.refreshToken);
          originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
          return api(originalRequest);
        } catch {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const authApi = {
  register: (data: { username: string; email: string; password: string }) =>
    api.post<AuthResponse>('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post<AuthResponse>('/auth/login', data),
  refresh: (refreshToken: string) =>
    api.post<AuthResponse>('/auth/refresh', { refreshToken }),
  logout: () => api.post('/auth/logout'),
  me: () => api.get<User>('/auth/me'),
};

// Users
export const userApi = {
  getById: (id: string) => api.get<User>(`/users/${id}`),
  updateProfile: (data: { username?: string; displayName?: string; bio?: string; avatarUrl?: string }) =>
    api.put<User>('/users/me', data),
  search: (query: string) => api.get<User[]>('/users/search', { params: { query } }),
};

// Servers
export const serverApi = {
  create: (data: { name: string; description?: string; isPublic?: boolean }) =>
    api.post<Server>('/servers', data),
  getById: (id: string) => api.get<ServerDetail>(`/servers/${id}`),
  getMine: () => api.get<Server[]>('/servers'),
  update: (id: string, data: Partial<Server>) =>
    api.put<Server>(`/servers/${id}`, data),
  delete: (id: string) => api.delete(`/servers/${id}`),
  join: (inviteCode: string) => api.post('/servers/join', null, { params: { inviteCode } }),
  leave: (id: string) => api.post(`/servers/${id}/leave`),
  generateInvite: (id: string) => api.post<{ inviteCode: string }>(`/servers/${id}/invite`),
  getMembers: (id: string) => api.get(`/servers/${id}/members`),
  search: (query: string) => api.get<Server[]>('/servers/search', { params: { query } }),
};

// Channels
export const channelApi = {
  create: (serverId: string, data: { name: string; type: string; topic?: string; categoryId?: string; isPrivate?: boolean }) =>
    api.post<Channel>(`/servers/${serverId}/channels`, data),
  update: (serverId: string, channelId: string, data: { name?: string; topic?: string }) =>
    api.put<Channel>(`/servers/${serverId}/channels/${channelId}`, data),
  delete: (serverId: string, channelId: string) =>
    api.delete(`/servers/${serverId}/channels/${channelId}`),
};

// Messages
export const messageApi = {
  send: (channelId: string, data: { content: string; replyToId?: string; mentionEveryone?: boolean }) =>
    api.post<Message>(`/channels/${channelId}/messages`, data),
  get: (channelId: string, page = 0, size = 50) =>
    api.get<PageResponse<Message>>(`/channels/${channelId}/messages`, { params: { page, size } }),
  edit: (channelId: string, messageId: string, data: { content: string }) =>
    api.put<Message>(`/channels/${channelId}/messages/${messageId}`, data),
  delete: (channelId: string, messageId: string) =>
    api.delete(`/channels/${channelId}/messages/${messageId}`),
  addReaction: (channelId: string, messageId: string, emoji: string) =>
    api.post(`/channels/${channelId}/messages/${messageId}/reactions`, { emoji }),
  togglePin: (channelId: string, messageId: string) =>
    api.post(`/channels/${channelId}/messages/${messageId}/pin`),
  getPinned: (channelId: string) =>
    api.get<Message[]>(`/channels/${channelId}/messages/pinned`),
  search: (channelId: string, query: string, page = 0, size = 50) =>
    api.get<PageResponse<Message>>(`/channels/${channelId}/messages/search`, { params: { query, page, size } }),
};

// Friends
export const friendApi = {
  sendRequest: (usernameOrEmail: string) =>
    api.post<Friend>('/friends/requests', { usernameOrEmail }),
  accept: (requestId: string) =>
    api.post<Friend>(`/friends/requests/${requestId}/accept`),
  reject: (requestId: string) =>
    api.post(`/friends/requests/${requestId}/reject`),
  remove: (friendshipId: string) =>
    api.delete(`/friends/${friendshipId}`),
  block: (userId: string) =>
    api.post(`/friends/block/${userId}`),
  unblock: (userId: string) =>
    api.post(`/friends/unblock/${userId}`),
  getFriends: () => api.get<Friend[]>('/friends'),
  getPendingRequests: () => api.get<Friend[]>('/friends/requests'),
};

// Direct Messages
export const dmApi = {
  getConversations: () => api.get<DirectConversation[]>('/direct-messages/conversations'),
  getOrCreate: (userId: string) =>
    api.post<DirectConversation>(`/direct-messages/conversations/${userId}`),
  getMessages: (conversationId: string, page = 0, size = 50) =>
    api.get<PageResponse<Message>>(`/direct-messages/conversations/${conversationId}/messages`, { params: { page, size } }),
  send: (conversationId: string, content: string) =>
    api.post<Message>(`/direct-messages/conversations/${conversationId}/messages`, { content }),
  markRead: (conversationId: string) =>
    api.post(`/direct-messages/conversations/${conversationId}/read`),
};

// Notifications
export const notificationApi = {
  getAll: (page = 0, size = 20) =>
    api.get<PageResponse<Notification>>('/notifications', { params: { page, size } }),
  getUnread: () => api.get<Notification[]>('/notifications/unread'),
  getUnreadCount: () => api.get<{ count: number }>('/notifications/unread-count'),
  markRead: (id: string) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
};

// File Upload
export const fileApi = {
  upload: (channelId: string, files: File[]) => {
    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));
    return api.post(`/files/upload/${channelId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// AI / Gemini
export const aiApi = {
  chat: (message: string, history?: { role: string; text: string }[]) =>
    api.post<{ reply: string; mode: 'gemini' | 'simulated' | 'unavailable' }>('/ai/chat', { message, history: history || [] }),
};

// Dashboard
export const dashboardApi = {
  getUserStats: () => api.get<{
    totalMessages: number;
    messagesToday: number;
    messagesThisWeek: number;
    serversJoined: number;
    friendsCount: number;
  }>('/dashboard/user'),
  getAdminStats: () => api.get<{
    totalUsers: number;
    totalServers: number;
  }>('/dashboard/admin'),
  getServerStats: (serverId: string) => api.get<{
    totalMembers: number;
    totalChannels: number;
  }>(`/dashboard/servers/${serverId}`),
};

// Admin
export const adminApi = {
  getUsers: (page = 0, size = 20) =>
    api.get<PageResponse<User>>('/admin/users', { params: { page, size } }),
  getUserById: (id: string) =>
    api.get<User>(`/admin/users/${id}`),
  deleteUser: (id: string) =>
    api.delete(`/admin/users/${id}`),
  getServers: (page = 0, size = 20) =>
    api.get<PageResponse<Server>>('/admin/servers', { params: { page, size } }),
  deleteServer: (id: string) =>
    api.delete(`/admin/servers/${id}`),
  getServerChannels: (serverId: string) =>
    api.get<Channel[]>(`/admin/servers/${serverId}/channels`),
  getStats: () => api.get<{
    totalUsers: number;
    totalServers: number;
    totalMessages: number;
    activeUsersToday: number;
  }>('/admin/stats'),
};

export default api;
