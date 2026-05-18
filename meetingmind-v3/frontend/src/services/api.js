import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const analyzeMeeting = (transcript, inputType = 'text') =>
  api.post('/meetings/analyze', { transcript, inputType });

export const transcribeAudio = (file) => {
  const form = new FormData();
  form.append('audio', file);
  return api.post('/meetings/transcribe', form, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const getHistory = () => api.get('/meetings/history');

export const getMeeting = (id) => api.get(`/meetings/${id}`);

export const updateTask = (meetingId, taskIndex, done) =>
  api.patch(`/meetings/${meetingId}/task/${taskIndex}`, { done });

export const deleteMeeting = (id) => api.delete(`/meetings/${id}`);

export const getStats = () => api.get('/meetings/stats/overview');

export default api;
