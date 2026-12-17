/**
 * Records the walkthrough video required by the project documentation ("video displaying complete working of the application").
 *
 * 1. Start MongoDB, then:  npm run seed   (creates the demo account with ~8 weeks of data)
 * 2. Start the app:        npm run dev    (from the project root)
 * 3. One-time setup:       cd frontend && npm i -D playwright && npx playwright install chromium
 * 4. Record:               npm run demo:video      ->  frontend/demo-video/fittrack-walkthrough.webm
 *
 * Optional: E2E_URL=http://localhost:5173  DEMO_USER=demo@fittrack.app  DEMO_PASS=Demo1234
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const URL = process.env.E2E_URL || 'http://localhost:5173';
const USER = process.env.DEMO_USER || 'demo@fittrack.app';
const PASS = process.env.DEMO_PASS || 'Demo1234';
const OUT = path.join(__dirname, '..', 'demo-video');

const wait = (page, ms = 1800) => page.waitForTimeout(ms);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1360, height: 820 }, recordVideo: { dir: OUT, size: { width: 1360, height: 820 } } });
  const page = await ctx.newPage();
  const nav = async (name) => { await page.getByRole('link', { name, exact: true }).first().click(); await wait(page); };
  const scroll = async (y) => { await page.mouse.wheel(0, y); await wait(page, 1200); };

  // login
  await page.goto(`${URL}/login`); await wait(page, 2200);
  await page.getByLabel('Username or email').fill(USER);
  await page.getByLabel('Password').fill(PASS);
  await page.getByRole('button', { name: 'Log in' }).click(); await wait(page, 2500);
  await scroll(500); await scroll(-500);

  // workouts: create one
  await nav('Workouts');
  await page.getByRole('button', { name: 'New workout' }).click(); await wait(page, 800);
  await page.getByLabel('Workout name').fill('Demo: full body'); 
  await page.getByLabel('Duration (minutes)').fill('45');
  await page.getByLabel('Exercise', { exact: true }).fill('Squat');
  await page.getByLabel('Weight (kg)').fill('70'); await wait(page, 800);
  await page.getByRole('button', { name: 'Add workout' }).click(); await wait(page, 1500);
  await page.getByRole('button', { name: 'Complete' }).first().click(); await wait(page, 1800);

  // nutrition: log a meal
  await nav('Nutrition');
  await page.getByRole('button', { name: 'Log a meal' }).click(); await wait(page, 800);
  await page.getByLabel('Food').fill('Chicken salad');
  await page.getByLabel('Calories', { exact: true }).fill('420');
  await page.getByRole('button', { name: 'Log meal' }).click(); await wait(page, 2000);

  // progress, goals, analytics
  await nav('Progress'); await scroll(600); await scroll(-600);
  await nav('Goals');
  await nav('Analytics'); await scroll(700); await scroll(-700);
  await page.getByRole('button', { name: 'Nutrition' }).click(); await wait(page, 2200); await scroll(600);

  // community, search, notifications, reminders, reports, settings, support, help
  await nav('Community'); await page.getByRole('button', { name: 'People' }).click(); await wait(page, 1500);
  await nav('Search'); await page.getByLabel('Search', { exact: true }).fill('squat'); await wait(page, 2000);
  await nav('Notifications'); await nav('Reminders');
  await nav('Reports');
  await nav('Settings'); await page.getByRole('button', { name: 'Preferences' }).click(); await wait(page, 1200);
  await page.getByRole('button', { name: 'Light' }).click(); await wait(page, 1800);
  await page.getByRole('button', { name: 'Dark' }).click(); await wait(page, 1200);
  await nav('Support'); await nav('Help guide'); await scroll(700);

  const video = page.video();
  await ctx.close(); await browser.close();
  const target = path.join(OUT, 'fittrack-walkthrough.webm');
  fs.renameSync(await video.path(), target);
  console.log('Saved', target);
})().catch((e) => { console.error(e); process.exit(1); });
