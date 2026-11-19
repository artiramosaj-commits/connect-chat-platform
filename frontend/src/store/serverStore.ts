import { create } from 'zustand';
import type { Server, Channel, Member } from '../types';
import { serverApi, channelApi } from '../lib/api';

interface ServerState {
  servers: Server[];
  currentServer: Server | null;
  channels: Channel[];
  members: Member[];
  isLoading: boolean;
  error: string | null;
  fetchServers: () => Promise<void>;
  fetchServer: (id: string) => Promise<void>;
  createServer: (name: string, description?: string) => Promise<Server>;
  deleteServer: (id: string) => Promise<void>;
  joinServer: (inviteCode: string) => Promise<void>;
  leaveServer: (id: string) => Promise<void>;
  createChannel: (serverId: string, data: { name: string; type: string }) => Promise<void>;
  deleteChannel: (serverId: string, channelId: string) => Promise<void>;
  setCurrentServer: (server: Server | null) => void;
  clearError: () => void;
}

export const useServerStore = create<ServerState>((set, get) => ({
  servers: [],
  currentServer: null,
  channels: [],
  members: [],
  isLoading: false,
  error: null,

  fetchServers: async () => {
    try {
      set({ isLoading: true });
      const { data } = await serverApi.getMine();
      set({ servers: data, isLoading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to fetch servers', isLoading: false });
    }
  },

  fetchServer: async (id) => {
    try {
      set({ isLoading: true });
      const { data } = await serverApi.getById(id);
      set({
        currentServer: data,
        channels: data.channels,
        members: data.members,
        isLoading: false,
      });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to fetch server', isLoading: false });
    }
  },

  createServer: async (name, description) => {
    const { data } = await serverApi.create({ name, description });
    set((state) => ({ servers: [...state.servers, data] }));
    return data;
  },

  deleteServer: async (id) => {
    await serverApi.delete(id);
    set((state) => ({
      servers: state.servers.filter((s) => s.id !== id),
      currentServer: state.currentServer?.id === id ? null : state.currentServer,
    }));
  },

  joinServer: async (inviteCode) => {
    await serverApi.join(inviteCode);
    await get().fetchServers();
  },

  leaveServer: async (id) => {
    await serverApi.leave(id);
    set((state) => ({
      servers: state.servers.filter((s) => s.id !== id),
      currentServer: state.currentServer?.id === id ? null : state.currentServer,
    }));
  },

  createChannel: async (serverId, data) => {
    const channel = await channelApi.create(serverId, data);
    set((state) => ({ channels: [...state.channels, channel.data] }));
  },

  deleteChannel: async (serverId, channelId) => {
    await channelApi.delete(serverId, channelId);
    set((state) => ({
      channels: state.channels.filter((c) => c.id !== channelId),
    }));
  },

  setCurrentServer: (server) => set({ currentServer: server }),
  clearError: () => set({ error: null }),
}));
