import { http } from './httpClient.js';

export const authApi = {
  login: (email, password) => http.post('/auth/login', { email, password }),
  register: (name, email, password) => http.post('/auth/register', { name, email, password }),
  me: () => http.get('/auth/me'),
};
