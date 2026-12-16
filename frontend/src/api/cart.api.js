import { http } from './httpClient.js';

export const cartApi = {
  get: () => http.get('/cart'),
  addItem: (bookId, format, quantity) => http.post('/cart/items', { bookId, format, quantity }),
  updateItem: (itemId, quantity) => http.patch(`/cart/items/${itemId}`, { quantity }),
  removeItem: (itemId) => http.delete(`/cart/items/${itemId}`),
  merge: (items) => http.post('/cart/merge', { items }),
  preview: (items) => http.post('/cart/preview', { items }),
};
