import { http } from './httpClient.js';

export const ordersApi = {
  checkout: () => http.post('/orders/checkout'),
  list: (page = 1, limit = 10) => http.get(`/orders?page=${page}&limit=${limit}`),
  get: (id) => http.get(`/orders/${id}`),
  markReturned: (id) => http.patch(`/orders/${id}/return`),
};
