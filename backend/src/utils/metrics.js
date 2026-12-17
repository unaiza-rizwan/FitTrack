/** Tiny in-process metrics, exposed on /api/health for monitoring */
const state = { startedAt: Date.now(), requests: 0, errors: 0, slow: 0, totalMs: 0 };

module.exports = {
  record(ms, status) {
    state.requests += 1;
    state.totalMs += ms;
    if (status >= 500) state.errors += 1;
    if (ms > 1500) state.slow += 1;
  },
  snapshot() {
    return {
      uptimeSeconds: Math.round(process.uptime()),
      requests: state.requests,
      serverErrors: state.errors,
      slowRequests: state.slow,
      avgResponseMs: state.requests ? Math.round(state.totalMs / state.requests) : 0,
    };
  },
};
