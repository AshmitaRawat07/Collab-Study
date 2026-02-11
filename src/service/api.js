import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('token');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// API endpoints
export const studyApi = {
  // Room management
  createRoom: (data) => api.post('/rooms', data),
  getRoom: (roomId) => api.get(`/rooms/${roomId}`),
  updateRoom: (roomId, data) => api.put(`/rooms/${roomId}`, data),
  deleteRoom: (roomId) => api.delete(`/rooms/${roomId}`),
  
  // User management
  joinRoom: (roomId, userId) => api.post(`/rooms/${roomId}/join`, { userId }),
  leaveRoom: (roomId, userId) => api.post(`/rooms/${roomId}/leave`, { userId }),
  
  // File management
  uploadFile: (roomId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/rooms/${roomId}/files`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  
  getFiles: (roomId) => api.get(`/rooms/${roomId}/files`),
  deleteFile: (roomId, fileId) => api.delete(`/rooms/${roomId}/files/${fileId}`),
  
  // Document management
  saveDocument: (roomId, document) => api.post(`/rooms/${roomId}/documents`, document),
  getDocuments: (roomId) => api.get(`/rooms/${roomId}/documents`),
  updateDocument: (roomId, docId, updates) => api.put(`/rooms/${roomId}/documents/${docId}`, updates),
  
  // Analytics
  getRoomAnalytics: (roomId) => api.get(`/rooms/${roomId}/analytics`),
  getUserAnalytics: (userId) => api.get(`/users/${userId}/analytics`),
};

export default api;