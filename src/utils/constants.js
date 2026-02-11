export const COLORS = {
  primary: '#3b82f6',
  secondary: '#10b981',
  danger: '#ef4444',
  warning: '#f59e0b',
  info: '#06b6d4',
  light: '#f8fafc',
  dark: '#1e293b',
};

export const DRAWING_TOOLS = {
  PEN: 'pen',
  RECTANGLE: 'rectangle',
  CIRCLE: 'circle',
  LINE: 'line',
  TEXT: 'text',
  ERASER: 'eraser',
  SELECT: 'select',
};

export const ROOM_TYPES = {
  PUBLIC: 'public',
  PRIVATE: 'private',
  LINK_ONLY: 'link_only',
};

export const SESSION_STATUS = {
  ACTIVE: 'active',
  PAUSED: 'paused',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const FILE_TYPES = {
  PDF: 'pdf',
  IMAGE: 'image',
  DOCUMENT: 'document',
  VIDEO: 'video',
  AUDIO: 'audio',
  OTHER: 'other',
};

export const USER_ROLES = {
  HOST: 'host',
  PARTICIPANT: 'participant',
  VIEWER: 'viewer',
};

export const NOTIFICATION_TYPES = {
  MESSAGE: 'message',
  JOIN: 'join',
  LEAVE: 'leave',
  FILE_UPLOAD: 'file_upload',
  TIMER_END: 'timer_end',
  DRAWING: 'drawing',
};

export const STORAGE_KEYS = {
  USERNAME: 'collab_study_username',
  ROOMS: 'collab_study_rooms',
  PREFERENCES: 'collab_study_prefs',
  RECENT_ROOMS: 'collab_study_recent',
};