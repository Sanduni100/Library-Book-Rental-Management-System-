export function buildPagination(page, limit, total) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 };
}

export const parsePaging = (query, { defaultLimit = 10, maxLimit = 50 } = {}) => ({
  page: Math.max(1, parseInt(query.page, 10) || 1),
  limit: Math.min(maxLimit, Math.max(1, parseInt(query.limit, 10) || defaultLimit)),
});
