/**
 * Shared pagination helper for backend API endpoints
 */

function paginateItems(items = [], pageParam, limitParam, defaultLimit = 10) {
  const total = Array.isArray(items) ? items.length : 0;
  const limit = Math.min(100, Math.max(1, parseInt(limitParam, 10) || defaultLimit));
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const requestedPage = Math.max(1, parseInt(pageParam, 10) || 1);
  const page = Math.min(requestedPage, totalPages);
  const start = (page - 1) * limit;

  return {
    items: (items || []).slice(start, start + limit),
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1
    }
  };
}

module.exports = { paginateItems };
