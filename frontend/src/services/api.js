import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const uploadLog = async (file) => {
  const formData = new FormData();
  formData.append('logFile', file);
  
  const response = await api.post('/logs/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  
  return response.data;
};

export const getAllLogs = async () => {
  const response = await api.get('/logs');
  return response.data;
};

export const getLogById = async (id) => {
  const response = await api.get(`/logs/${id}`);
  return response.data;
};

export const deleteLog = async (id) => {
  const response = await api.delete(`/logs/${id}`);
  return response.data;
};

export const getStats = async () => {
  const response = await api.get('/logs/stats');
  return response.data;
};

export default api;
