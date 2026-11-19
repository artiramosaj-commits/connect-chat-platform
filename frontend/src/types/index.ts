export interface User {
  id: string;
  username: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
  bio: string | null;
  role: 'USER' | 'ADMIN';
  status: 'ONLINE' | 'IDLE' | 'DO_NOT_DISTURB' | 'OFFLINE';
  lastSeenAt: string | null;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

export interface Server {
  id: string;
  name: string;
  description: string | null;
  iconUrl: string | null;
  bannerUrl: string | null;
  inviteCode: string;
  isPublic: boolean;
  maxMembers: number;
  memberCount: number;
  ownerId: string;
  ownerUsername: string;
  createdAt: string;
}

export interface ServerDetail extends Server {
  channels: Channel[];
  categories: Category[];
  roles: Role[];
  members: Member[];
}

export interface Channel {
  id: string;
  name: string;
  topic: string | null;
  type: 'TEXT' | 'VOICE' | 'CATEGORY';
  position: number;
  isPrivate: boolean;
  slowModeDelay: number;
  isArchived: boolean;
  serverId: string;
  categoryId: string | null;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  position: number;
  serverId: string;
  createdAt: string;
}

export interface Message {
  id: string;
  content: string;
  type: string;
  isEdited: boolean;
  isPinned: boolean;
  isDeleted: boolean;
  senderId: string;
  senderUsername: string;
  senderDisplayName: string;
  senderAvatarUrl: string | null;
  channelId: string;
  replyToId: string | null;
  attachments: Attachment[];
  reactions: Reaction[];
  mentionedUsers: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Attachment {
  id: string;
  fileName: string;
  fileUrl: string;
  thumbnailUrl: string | null;
  contentType: string;
  fileSize: number;
  isImage: boolean;
  width: number | null;
  height: number | null;
}

export interface Reaction {
  id: string;
  emoji: string;
  userId: string;
  username: string;
  messageId: string;
}

export interface Role {
  id: string;
  name: string;
  color: string | null;
  position: number;
  isMentionable: boolean;
  isHoisted: boolean;
  type: string;
  permissions: string[];
  memberCount: number;
}

export interface Member {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  nickname: string | null;
  status: string;
  joinedAt: string;
  roleId: string | null;
  roleName: string | null;
  roleColor: string | null;
}

export interface Friend {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  status: string;
  friendshipStatus: string;
  lastSeenAt: string | null;
  createdAt: string;
}

export interface DirectConversation {
  id: string;
  otherUserId: string;
  otherUsername: string;
  otherDisplayName: string;
  otherAvatarUrl: string | null;
  otherStatus: string;
  lastMessage: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  body: string | null;
  isRead: boolean;
  referenceId: string | null;
  referenceUrl: string | null;
  actorId: string | null;
  actorUsername: string | null;
  actorAvatarUrl: string | null;
  createdAt: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  first: boolean;
}

export interface ApiError {
  status: number;
  error: string;
  message: string;
  path: string;
  timestamp: string;
  validationErrors?: Record<string, string>;
}
