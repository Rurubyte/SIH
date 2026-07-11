export interface ParsedPagination {
  page: number;
  limit: number;
  skip: number;
}

export function parsePagination(query: {
  page?: string;
  limit?: string;
}): ParsedPagination {
  const page = Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1);
  const limitRaw = Number.parseInt(query.limit ?? "20", 10) || 20;
  const limit = Math.min(100, Math.max(1, limitRaw));
  return { page, limit, skip: (page - 1) * limit };
}

export function buildMeta(total: number, page: number, limit: number) {
  return {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit) || 1,
  };
}
