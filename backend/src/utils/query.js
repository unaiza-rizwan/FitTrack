const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function paging(req, defLimit = 20, max = 100) {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(max, Math.max(1, parseInt(req.query.limit, 10) || defLimit));
  return { page, limit, skip: (page - 1) * limit };
}

function sortFrom(req, allowed, fallback = '-date') {
  const raw = String(req.query.sort || fallback);
  const field = raw.replace(/^-/, '');
  return allowed.includes(field) ? raw : fallback;
}

const pageMeta = (total, { page, limit }) => ({ total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) });

module.exports = { escapeRegex, paging, sortFrom, pageMeta };
