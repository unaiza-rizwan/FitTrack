const router = require('express').Router();
const PDFDocument = require('pdfkit');
const Workout = require('../models/Workout');
const Meal = require('../models/Meal');
const Progress = require('../models/Progress');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { protect } = require('../middleware/auth');
const { toCSV } = require('../utils/csv');
const { rangeFrom, dayStr } = require('../utils/dates');

router.use(protect);

const TYPES = {
  workouts: {
    title: 'Workout report',
    load: (uid, r) => Workout.find({ user: uid, date: { $gte: r.fromDate, $lte: r.toDate } }).sort('date'),
    columns: [
      { label: 'Date', value: (w) => dayStr(w.date) },
      { label: 'Workout', key: 'name' },
      { label: 'Category', key: 'category' },
      { label: 'Status', key: 'status' },
      { label: 'Duration (min)', key: 'durationMin' },
      { label: 'Exercises', value: (w) => w.exercises.map((e) => `${e.name} ${e.sets}x${e.reps}${e.weight ? ` @${e.weight}kg` : ''}`).join('; ') },
      { label: 'Tags', value: (w) => w.tags.join(', ') },
    ],
  },
  nutrition: {
    title: 'Nutrition report',
    load: (uid, r) => Meal.find({ user: uid, date: { $gte: r.fromDate, $lte: r.toDate } }).sort('date'),
    columns: [
      { label: 'Date', value: (m) => dayStr(m.date) },
      { label: 'Meal', key: 'mealType' },
      { label: 'Foods', value: (m) => m.items.map((i) => `${i.name} (${i.quantity} ${i.unit})`).join('; ') },
      { label: 'Calories', key: 'calories' },
      { label: 'Protein (g)', key: 'protein' },
      { label: 'Carbs (g)', key: 'carbs' },
      { label: 'Fat (g)', key: 'fat' },
    ],
  },
  progress: {
    title: 'Progress report',
    load: (uid, r) => Progress.find({ user: uid, date: { $gte: r.fromDate, $lte: r.toDate } }).sort('date'),
    columns: [
      { label: 'Date', value: (p) => dayStr(p.date) },
      { label: 'Weight (kg)', key: 'weightKg' },
      { label: 'Body fat (%)', key: 'bodyFat' },
      { label: 'Chest (cm)', value: (p) => p.measurements?.chest },
      { label: 'Waist (cm)', value: (p) => p.measurements?.waist },
      { label: 'Hips (cm)', value: (p) => p.measurements?.hips },
      { label: 'Arms (cm)', value: (p) => p.measurements?.arms },
      { label: 'Thighs (cm)', value: (p) => p.measurements?.thighs },
      { label: 'Performance', value: (p) => p.metrics.map((m) => `${m.name}: ${m.value}${m.unit ? ` ${m.unit}` : ''}`).join('; ') },
    ],
  },
};

const cellText = (c, row) => {
  const v = typeof c.value === 'function' ? c.value(row) : row[c.key];
  return v === undefined || v === null ? '-' : String(v);
};

function pdfTable(doc, columns, rows) {
  // keep the PDF readable: show the most useful columns, wrapped
  const usable = doc.page.width - 80;
  const widths = columns.map((c) => (/Foods|Exercises|Performance/.test(c.label) ? 3 : 1));
  const total = widths.reduce((a, b) => a + b, 0);
  const w = widths.map((x) => (x / total) * usable);

  const drawRow = (cells, bold, fill) => {
    const heights = cells.map((t, i) => doc.heightOfString(t, { width: w[i] - 6 }));
    const h = Math.max(...heights) + 8;
    if (doc.y + h > doc.page.height - 50) { doc.addPage(); }
    const y = doc.y;
    if (fill) doc.rect(40, y, usable, h).fill(fill).fillColor('#10201a');
    let x = 40;
    doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(8).fillColor(bold ? '#10201a' : '#1c2b24');
    cells.forEach((t, i) => { doc.text(t, x + 3, y + 4, { width: w[i] - 6 }); x += w[i]; });
    doc.y = y + h;
  };
  drawRow(columns.map((c) => c.label), true, '#d4f26b');
  rows.forEach((r, i) => drawRow(columns.map((c) => cellText(c, r)), false, i % 2 ? '#f1f4ea' : null));
}

router.get(
  '/:type',
  asyncHandler(async (req, res) => {
    const def = TYPES[req.params.type];
    if (!def) throw new ApiError(404, 'Unknown report. Choose workouts, nutrition or progress.');
    const format = req.query.format === 'pdf' ? 'pdf' : 'csv';
    const range = rangeFrom(req, 30);
    const rows = await def.load(req.user._id, range);
    const base = `fittrack-${req.params.type}-${range.from}-to-${range.to}`;

    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${base}.csv"`);
      return res.send(toCSV(def.columns, rows));
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${base}.pdf"`);
    const doc = new PDFDocument({ size: 'A4', margin: 40, info: { Title: def.title, Author: 'FitTrack' } });
    doc.pipe(res);
    doc.rect(0, 0, doc.page.width, 90).fill('#10201a');
    doc.fillColor('#d4f26b').font('Helvetica-Bold').fontSize(22).text('FitTrack', 40, 30);
    doc.fillColor('#ffffff').font('Helvetica').fontSize(11).text(`${def.title}  |  ${range.from} to ${range.to}`, 40, 58);
    doc.fillColor('#1c2b24').fontSize(10).text(`Prepared for ${req.user.name} (@${req.user.username})`, 40, 105);
    doc.moveDown(0.3).text(`${rows.length} ${rows.length === 1 ? 'entry' : 'entries'}`);

    if (req.params.type === 'nutrition' && rows.length) {
      const kcal = rows.reduce((s, m) => s + m.calories, 0);
      const days = new Set(rows.map((m) => dayStr(m.date))).size;
      doc.text(`Average ${Math.round(kcal / days)} kcal per logged day across ${days} days`);
    }
    if (req.params.type === 'progress') {
      const w = rows.filter((p) => p.weightKg != null);
      if (w.length > 1) doc.text(`Weight change: ${(w[w.length - 1].weightKg - w[0].weightKg).toFixed(1)} kg (${w[0].weightKg} to ${w[w.length - 1].weightKg})`);
    }
    if (req.params.type === 'workouts') {
      const done = rows.filter((x) => x.status === 'completed');
      doc.text(`${done.length} completed, ${done.reduce((s, x) => s + (x.durationMin || 0), 0)} minutes trained`);
    }
    doc.moveDown();
    if (!rows.length) doc.text('No entries in this date range.');
    else pdfTable(doc, def.columns, rows);
    doc.end();
    return undefined;
  })
);

module.exports = router;
