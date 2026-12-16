import { http } from './httpClient.js';

export const booksApi = {
  /** @param {string} queryString e.g. "q=dune&category=Fiction&page=2" */
  list: (queryString = '') => http.get(`/books?${queryString}`),
  get: (id) => http.get(`/books/${id}`),
  create: (formData) => http.upload('/books', formData),
  update: (id, formData) => http.upload(`/books/${id}`, formData, 'PUT'),
  remove: (id) => http.delete(`/books/${id}`),
};
