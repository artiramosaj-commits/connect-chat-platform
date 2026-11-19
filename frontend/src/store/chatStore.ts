import { create } from 'zustand';
import type { Message, Channel, DirectConversation } from '../types';
import { messageApi, dmApi } from '../lib/api';

interface ChatState {
  messages: Message[];
  currentChannel: Channel | null;
  conversations: DirectConversation[];
  currentConversation: DirectConversation | null;
  isLoading: boolean;
  hasMore: boolean;
  page: number;
  error: string | null;
  typingUsers: Record<string, string[]>;

  fetchMessages: (channelId: string, page?: number) => Promise<void>;
  sendMessage: (channelId: string, content: string, replyToId?: string) => Promise<Message>;
  loadMore: (channelId: string) => Promise<void>;
  setCurrentChannel: (channel: Channel | null) => void;
  addMessage: (message: Message) => void;
  updateMessage: (messageId: string, updates: Partial<Message>) => void;
  removeMessage: (messageId: string) => void;
  editMessage: (channelId: string, messageId: string, content: string) => Promise<Message>;
  deleteMessage: (channelId: string, messageId: string) => Promise<void>;
  addReaction: (channelId: string, messageId: string, emoji: string) => Promise<void>;

  fetchConversations: () => Promise<void>;
  fetchDirectMessages: (conversationId: string) => Promise<void>;
  sendDirectMessage: (conversationId: string, content: string) => Promise<void>;
  setCurrentConversation: (conv: DirectConversation | null) => void;

  setTyping: (channelId: string, userId: string, username: string) => void;
  clearTyping: (channelId: string, userId: string) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  currentChannel: null,
  conversations: [],
  currentConversation: null,
  isLoading: false,
  hasMore: true,
  page: 0,
  error: null,
  typingUsers: {},

  fetchMessages: async (channelId, page = 0) => {
    try {
      set({ isLoading: true });
      const { data } = await messageApi.get(channelId, page);
      set({
        messages: page === 0 ? data.content : [...data.content, ...get().messages],
        hasMore: !data.last,
        page: data.page,
        isLoading: false,
      });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to fetch messages', isLoading: false });
    }
  },

  sendMessage: async (channelId, content, replyToId) => {
    const { data } = await messageApi.send(channelId, { content, replyToId });
    set((state) => state.messages.some((m) => m.id === data.id)
      ? state
      : { messages: [...state.messages, data] });
    return data;
  },

  loadMore: async (channelId) => {
    const { page, hasMore, isLoading } = get();
    if (!hasMore || isLoading) return;
    await get().fetchMessages(channelId, page + 1);
  },

  setCurrentChannel: (channel) => {
    set((state) =>
      channel
        ? state.currentChannel?.id === channel.id
          ? state
          : { currentChannel: channel, messages: [], page: 0, hasMore: true }
        : { currentChannel: null, messages: [], page: 0, hasMore: true }
    );
  },

  addMessage: (message) => {
    set((state) => state.messages.some((m) => m.id === message.id)
      ? state
      : { messages: [...state.messages, message] });
  },

  updateMessage: (messageId, updates) => {
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === messageId ? { ...m, ...updates } : m
      ),
    }));
  },

  removeMessage: (messageId) => {
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === messageId ? { ...m, isDeleted: true, content: '' } : m
      ),
    }));
  },

  editMessage: async (channelId, messageId, content) => {
    const { data } = await messageApi.edit(channelId, messageId, { content });
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === messageId ? { ...m, content: data.content, isEdited: true } : m
      ),
    }));
    return data;
  },

  deleteMessage: async (channelId, messageId) => {
    await messageApi.delete(channelId, messageId);
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === messageId ? { ...m, isDeleted: true, content: '' } : m
      ),
    }));
  },

  addReaction: async (channelId, messageId, emoji) => {
    await messageApi.addReaction(channelId, messageId, emoji);
    const { data } = await messageApi.get(channelId, 0);
    const updated = data.content.find((m) => m.id === messageId);
    if (updated) {
      set((state) => ({
        messages: state.messages.map((m) => (m.id === messageId ? updated : m)),
      }));
    }
  },

  fetchConversations: async () => {
    try {
      const { data } = await dmApi.getConversations();
      set({ conversations: data });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to fetch conversations' });
    }
  },

  fetchDirectMessages: async (conversationId) => {
    try {
      set({ isLoading: true });
      const { data } = await dmApi.getMessages(conversationId);
      set({ messages: data.content, hasMore: !data.last, page: data.page, isLoading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to fetch messages', isLoading: false });
    }
  },

  sendDirectMessage: async (conversationId, content) => {
    const { data } = await dmApi.send(conversationId, content);
    set((state) => state.messages.some((m) => m.id === data.id)
      ? state
      : { messages: [...state.messages, data] });
  },

  setCurrentConversation: (conv) => {
    set({ currentConversation: conv, messages: [], page: 0, hasMore: true });
  },

  setTyping: (channelId, userId, username) => {
    set((state) => {
      const existing = state.typingUsers[channelId] || [];
      if (!existing.some((u) => u.startsWith(userId))) {
        return { typingUsers: { ...state.typingUsers, [channelId]: [...existing, `${userId}:${username}`] } };
      }
      return state;
    });
  },

  clearTyping: (channelId, userId) => {
    set((state) => {
      const existing = state.typingUsers[channelId] || [];
      return {
        typingUsers: {
          ...state.typingUsers,
          [channelId]: existing.filter((u) => !u.startsWith(userId)),
        },
      };
    });
  },
}));
