// End-to-end tests. Start the API (with a test database) and the frontend first:
//   MONGO_URI=mongodb://127.0.0.1:27017/fittrack_e2e npm --prefix backend start
//   npm --prefix frontend run dev
// then: npm --prefix frontend run test:e2e  (needs: npm i -D @playwright/test && npx playwright install chromium)
module.exports = {
  testDir: './e2e',
  timeout: 60000,
  use: { baseURL: process.env.E2E_URL || 'http://localhost:5173', trace: 'retain-on-failure' },
  projects: [{ name: 'desktop', use: { viewport: { width: 1360, height: 860 } } }, { name: 'mobile', use: { viewport: { width: 390, height: 800 } } }],
};
