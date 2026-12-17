import { Link } from 'react-router-dom';
import { PageHead } from '../components/ui';

export const FAQ = [
  ['How do I log a workout?', 'Open Workouts, choose New workout, add exercises with sets, reps and weight, then save. Tap Complete on the workout card when you finish it.'],
  ['How do I switch between kg/cm and lb/in?', 'Go to Settings, then Preferences, and pick Metric or Imperial. Your data is stored in metric and converted for display, so you can switch back at any time.'],
  ['Why is my streak at zero?', 'A streak counts consecutive days with at least one completed workout. Workouts that are still marked Planned do not count.'],
  ['How do reminders work?', 'Create a reminder with a time and days. At that time you get a notification inside FitTrack, and a browser pop-up if you allowed browser alerts.'],
  ['Can I export my data?', 'Yes. Reports lets you download workouts, nutrition and progress as PDF or CSV. Settings, then Privacy and data, lets you download everything as JSON.'],
  ['Who can see my profile?', 'Only what you allow. In Settings, then Privacy and data, you can make your profile private or choose whether workouts and weight log are shown.'],
  ['How do I delete my account?', 'Settings, Privacy and data, Delete my account. This removes your profile and all of your data permanently.'],
  ['The charts are empty. What now?', 'Analytics only counts completed workouts and logged meals in the chosen date range. Complete a workout, log a meal, or choose a longer range.'],
];

const GUIDES = [
  ['Get started in five minutes', [
    'Create an account and, if you like, add a profile picture.',
    'Open Settings and set your units, daily calorie target and weekly workout target.',
    'Add your first weight and measurements in Progress.',
    'Plan a workout in Workouts and complete it when you are done.',
    'Return to the Dashboard to see your week at a glance.',
  ]],
  ['Track a workout', [
    'Workouts, then New workout.',
    'Choose a category (strength, cardio, yoga and more) and add tags such as "legs" to find it later.',
    'Add each exercise with sets, reps, weight and notes.',
    'Save, then press Complete when finished. You get a notification and your streak updates.',
  ]],
  ['Log your meals', [
    'Nutrition, then Log a meal.',
    'Pick breakfast, lunch, dinner or snack, then add food items with calories and macros.',
    'The ring on top shows calories against your daily target, with the protein, carbs and fat split.',
    'Use the arrows to review other days, and the History table to search past meals.',
  ]],
  ['Follow your progress', [
    'Progress, then Record progress. Add weight, body fat, measurements or a performance metric such as a 5K time.',
    'Charts update straight away. Use the dropdown to switch between metrics.',
    'Create a weight goal in Goals and it updates automatically each time you log your weight.',
  ]],
  ['Understand your analytics', [
    'Analytics, then Workouts: frequency per week, training time, lifting progress per exercise, and exercise history.',
    'Analytics, then Nutrition: daily calories against target, macro split, calories by meal and your most logged foods.',
    'Use the range selector to look at the last 7 to 90 days.',
  ]],
  ['Use the community', [
    'Community, then Forum: ask questions, reply and like posts.',
    'Community, then People: find members and follow them. They get a notification when you follow.',
    'You get a notification when someone replies to your post.',
  ]],
];

export default function Help() {
  return (
    <div className="page" style={{ maxWidth: 940 }}>
      <PageHead title="Help guide">Short tutorials and answers to common questions. Still stuck? <Link to="/support"><b>Contact support</b></Link>.</PageHead>
      <div className="grid cols-2">
        {GUIDES.map(([title, steps]) => (
          <section key={title} className="card prose"><h2>{title}</h2><ol>{steps.map((s) => <li key={s}>{s}</li>)}</ol></section>
        ))}
      </div>
      <section className="card faq"><h2 style={{ marginBottom: 6 }}>Frequently asked questions</h2>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
      <section className="card prose">
        <h2>Keyboard and accessibility</h2>
        <ul>
          <li>Press Tab to move between controls. A "Skip to content" link appears first.</li>
          <li>Dialogs close with Escape. Charts have text alternatives and the data is also available in tables.</li>
          <li>FitTrack works on phones and tablets: on small screens the main sections are in the bar at the bottom.</li>
        </ul>
      </section>
    </div>
  );
}
