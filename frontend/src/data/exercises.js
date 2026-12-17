/**
 * Starter exercise library with plain-language instructions.
 * Columns: name, muscle group, workout category, level, equipment, unit of effort, default sets, default reps (or seconds / minutes), steps (| separated), tip
 */
const RAW = [
  // Chest
  ['Push-up', 'Chest', 'strength', 'Beginner', 'None', 'reps', 3, 10, 'Start in a plank with hands under shoulders.|Lower your chest to the floor, elbows about 45 degrees from your body.|Push back up without letting your hips sag.', 'Too hard? Do it with your knees on the floor.'],
  ['Bench press', 'Chest', 'strength', 'Intermediate', 'Barbell and bench', 'reps', 4, 8, 'Lie on the bench, feet flat, hands slightly wider than shoulders on the bar.|Lower the bar to your mid chest under control.|Press up until your arms are straight.', 'Ask someone to spot you when the weight gets heavy.'],
  ['Dumbbell chest press', 'Chest', 'strength', 'Beginner', 'Dumbbells and bench', 'reps', 3, 10, 'Lie on a bench holding a dumbbell in each hand at chest level.|Press both up until your arms are straight.|Lower slowly back to chest level.', 'A safer, easier start than the barbell bench press.'],
  ['Incline dumbbell press', 'Chest', 'strength', 'Intermediate', 'Dumbbells and bench', 'reps', 3, 10, 'Set the bench to a slight slope and sit back with the dumbbells at your shoulders.|Press up and slightly together.|Lower slowly.', 'Keep your shoulder blades pulled back.'],
  ['Dumbbell fly', 'Chest', 'strength', 'Intermediate', 'Dumbbells and bench', 'reps', 3, 12, 'Lie on a bench with arms straight above your chest.|Open your arms wide with a slight bend in the elbows.|Squeeze them back together.', 'Use light weights. This move stretches the chest.'],
  // Back
  ['Pull-up', 'Back', 'strength', 'Intermediate', 'Pull-up bar', 'reps', 3, 6, 'Hang from the bar, hands a little wider than shoulders.|Pull your chest toward the bar.|Lower slowly until your arms are straight.', 'Cannot do one yet? Use a resistance band or do lat pulldowns.'],
  ['Lat pulldown', 'Back', 'strength', 'Beginner', 'Cable machine', 'reps', 3, 10, 'Sit and grip the bar wider than your shoulders.|Pull the bar down to your upper chest.|Let it rise slowly.', 'Think about pulling your elbows down, not your hands.'],
  ['Seated cable row', 'Back', 'strength', 'Beginner', 'Cable machine', 'reps', 3, 10, 'Sit tall with feet on the platform and knees slightly bent.|Pull the handle to your belly, squeezing your shoulder blades.|Return slowly.', 'Do not lean back to cheat the weight.'],
  ['Dumbbell row', 'Back', 'strength', 'Beginner', 'Dumbbell and bench', 'reps', 3, 10, 'Place one hand and knee on a bench, other hand holds a dumbbell.|Pull the dumbbell to your hip.|Lower slowly. Do all reps, then switch sides.', 'Keep your back flat like a table.'],
  ['Deadlift', 'Back', 'strength', 'Intermediate', 'Barbell', 'reps', 3, 5, 'Stand with the bar over your mid-foot, hinge at the hips and grip the bar.|Keep your back flat, push the floor away and stand tall.|Lower the bar by pushing your hips back.', 'Learn the movement with a very light bar first.'],
  ['Superman hold', 'Back', 'strength', 'Beginner', 'None', 'sec', 3, 20, 'Lie face down with arms stretched forward.|Lift arms, chest and legs a few centimetres off the floor.|Hold, then relax.', 'A gentle way to strengthen the lower back.'],
  // Legs
  ['Bodyweight squat', 'Legs', 'strength', 'Beginner', 'None', 'reps', 3, 12, 'Stand with feet shoulder width apart.|Sit your hips back and down as if onto a chair.|Push through your heels to stand.', 'Keep your chest up and knees in line with your toes.'],
  ['Goblet squat', 'Legs', 'strength', 'Beginner', 'Dumbbell', 'reps', 3, 10, 'Hold one dumbbell against your chest.|Squat down between your knees.|Stand back up.', 'Great for learning proper squat form.'],
  ['Barbell back squat', 'Legs', 'strength', 'Intermediate', 'Barbell and rack', 'reps', 4, 6, 'Rest the bar on your upper back, feet shoulder width.|Sit down and back until thighs are parallel to the floor.|Drive up through your heels.', 'Start light and add weight slowly.'],
  ['Walking lunges', 'Legs', 'strength', 'Beginner', 'None or dumbbells', 'reps', 3, 12, 'Step forward and lower your back knee toward the floor.|Push off the front foot and step into the next lunge.|Alternate legs.', 'Keep your front knee over your ankle.'],
  ['Romanian deadlift', 'Legs', 'strength', 'Intermediate', 'Barbell or dumbbells', 'reps', 3, 8, 'Hold the weight in front of your thighs.|Push your hips back, keeping legs almost straight, until you feel a hamstring stretch.|Squeeze your glutes to stand.', 'Keep the weight close to your legs.'],
  ['Glute bridge', 'Legs', 'strength', 'Beginner', 'None', 'reps', 3, 15, 'Lie on your back, knees bent, feet flat.|Lift your hips until your body is a straight line.|Squeeze at the top and lower.', 'Good for the hips and lower back.'],
  ['Leg press', 'Legs', 'strength', 'Beginner', 'Machine', 'reps', 3, 10, 'Sit and place feet shoulder width on the platform.|Lower the platform until knees are at about 90 degrees.|Press back up without locking your knees.', 'Keep your lower back on the seat.'],
  ['Calf raise', 'Legs', 'strength', 'Beginner', 'None', 'reps', 3, 15, 'Stand with feet hip width apart.|Rise onto your toes.|Lower slowly.', 'Hold a wall for balance.'],
  // Shoulders
  ['Overhead press', 'Shoulders', 'strength', 'Intermediate', 'Dumbbells or barbell', 'reps', 3, 8, 'Hold weights at shoulder height.|Press straight overhead until arms are straight.|Lower slowly to your shoulders.', 'Tighten your stomach so your back does not arch.'],
  ['Lateral raise', 'Shoulders', 'strength', 'Beginner', 'Dumbbells', 'reps', 3, 12, 'Stand with light dumbbells at your sides.|Raise arms out to the side to shoulder height.|Lower slowly.', 'Use light weights. Do not swing.'],
  ['Face pull', 'Shoulders', 'strength', 'Intermediate', 'Cable or band', 'reps', 3, 15, 'Pull a rope or band toward your face, elbows high.|Squeeze your shoulder blades together.|Return slowly.', 'Helps posture for desk workers.'],
  // Arms
  ['Bicep curl', 'Arms', 'strength', 'Beginner', 'Dumbbells', 'reps', 3, 12, 'Stand holding dumbbells, palms forward.|Curl them up to your shoulders.|Lower slowly.', 'Keep your elbows next to your ribs.'],
  ['Hammer curl', 'Arms', 'strength', 'Beginner', 'Dumbbells', 'reps', 3, 12, 'Hold dumbbells with palms facing each other.|Curl up without twisting your wrists.|Lower slowly.', 'Works the forearms too.'],
  ['Tricep dips (bench)', 'Arms', 'strength', 'Beginner', 'Bench or chair', 'reps', 3, 10, 'Sit on a bench edge, hands beside your hips, then slide forward.|Lower your body by bending elbows to 90 degrees.|Push back up.', 'Bend your knees to make it easier.'],
  ['Tricep pushdown', 'Arms', 'strength', 'Beginner', 'Cable machine', 'reps', 3, 12, 'Stand at the cable with elbows tucked in.|Push the handle down until arms are straight.|Return slowly.', 'Only your forearms should move.'],
  // Core
  ['Plank', 'Core', 'strength', 'Beginner', 'None', 'sec', 3, 30, 'Rest on your forearms and toes, body in a straight line.|Tighten your stomach and glutes.|Hold and breathe.', 'Stop when your hips start to sag.'],
  ['Crunch', 'Core', 'strength', 'Beginner', 'None', 'reps', 3, 15, 'Lie on your back, knees bent, hands by your ears.|Lift your shoulders off the floor.|Lower slowly.', 'Do not pull on your neck.'],
  ['Bicycle crunch', 'Core', 'strength', 'Beginner', 'None', 'reps', 3, 20, 'Lie on your back with legs lifted.|Bring one elbow to the opposite knee.|Switch sides in a smooth pedalling motion.', 'Slow and controlled beats fast.'],
  ['Russian twist', 'Core', 'strength', 'Intermediate', 'None or a weight', 'reps', 3, 20, 'Sit leaning back slightly with feet lifted.|Rotate your torso side to side.|Keep your chest up.', 'Keep feet on the floor to make it easier.'],
  ['Leg raise', 'Core', 'strength', 'Intermediate', 'None', 'reps', 3, 12, 'Lie flat with hands under your hips.|Raise straight legs to vertical.|Lower slowly without touching the floor.', 'Bend your knees if your back arches.'],
  ['Mountain climbers', 'Core', 'hiit', 'Beginner', 'None', 'sec', 3, 30, 'Start in a high plank.|Drive your knees toward your chest one after another.|Keep your hips low and steady.', 'Slow down if you lose form.'],
  // Cardio
  ['Brisk walking', 'Cardio', 'cardio', 'Beginner', 'None', 'min', 1, 30, 'Walk at a pace where you can talk but not sing.|Swing your arms and keep your head up.|Build up to 30 to 45 minutes.', 'The best place to begin. Walk every day.'],
  ['Jogging', 'Cardio', 'cardio', 'Beginner', 'None', 'min', 1, 20, 'Start with a 5 minute brisk walk.|Jog at an easy pace where you can still talk.|Walk when you need to, then jog again.', 'Try 1 minute jog, 2 minutes walk, repeated.'],
  ['Running', 'Cardio', 'cardio', 'Intermediate', 'None', 'min', 1, 30, 'Warm up with a 5 minute jog.|Hold a steady pace you can keep up.|Cool down by walking.', 'Increase total time by no more than 10 percent a week.'],
  ['Cycling', 'Cardio', 'cardio', 'Beginner', 'Bicycle', 'min', 1, 30, 'Pedal at a steady pace on flat ground.|Keep your back straight.|Add gentle hills as you improve.', 'Easy on the knees.'],
  ['Jump rope', 'Cardio', 'cardio', 'Intermediate', 'Jump rope', 'min', 1, 10, 'Hold the handles at hip height.|Jump just high enough for the rope to pass.|Land softly on the balls of your feet.', 'Start with 30 seconds on, 30 seconds rest.'],
  ['Swimming', 'Cardio', 'cardio', 'Beginner', 'Pool', 'min', 1, 30, 'Swim at an easy, steady pace.|Rest at the wall when needed.|Mix strokes.', 'Gentle on joints, works the whole body.'],
  ['Stair climbing', 'Cardio', 'cardio', 'Beginner', 'Stairs', 'min', 1, 15, 'Climb at a steady pace, holding the rail if needed.|Place your whole foot on each step.|Walk down slowly.', 'A great way to raise your heart rate.'],
  ['Jumping jacks', 'Cardio', 'hiit', 'Beginner', 'None', 'sec', 3, 40, 'Stand with feet together.|Jump out, arms overhead.|Jump back to the start.', 'Good warm-up.'],
  // HIIT
  ['Burpees', 'Full body', 'hiit', 'Intermediate', 'None', 'reps', 4, 10, 'Squat down and place your hands on the floor.|Jump your feet back to a plank, then forward again.|Jump up with arms overhead.', 'Skip the jump or push-up to make it easier.'],
  ['High knees', 'Full body', 'hiit', 'Beginner', 'None', 'sec', 4, 30, 'Run on the spot lifting knees to hip height.|Pump your arms.|Stay on your toes.', 'Rest 30 seconds between rounds.'],
  ['Kettlebell swing', 'Full body', 'hiit', 'Intermediate', 'Kettlebell', 'reps', 4, 15, 'Hinge at the hips with the kettlebell between your legs.|Snap your hips forward to swing it to chest height.|Let it swing back and repeat.', 'The power comes from your hips, not your arms.'],
  // Flexibility / yoga
  ['Sun salutation', 'Full body', 'yoga', 'Beginner', 'Mat', 'reps', 5, 1, 'Stand tall, raise arms, then fold forward.|Step back to plank, lower down, rise into cobra.|Push back to downward dog, step forward and stand.', 'Move with your breath, one breath per movement.'],
  ['Downward dog', 'Full body', 'yoga', 'Beginner', 'Mat', 'sec', 3, 30, 'Start on hands and knees.|Lift your hips up and back so your body forms an upside-down V.|Press your heels toward the floor.', 'Bend your knees if your hamstrings feel tight.'],
  ["Child's pose", 'Back', 'yoga', 'Beginner', 'Mat', 'sec', 2, 45, 'Kneel and sit back on your heels.|Fold forward with arms stretched ahead.|Breathe slowly.', 'A resting pose. Use it any time.'],
  ['Cat-cow', 'Back', 'yoga', 'Beginner', 'Mat', 'reps', 2, 10, 'Start on hands and knees.|Arch your back and look up as you breathe in.|Round your back and tuck your chin as you breathe out.', 'Loosens a stiff back.'],
  ['Cobra pose', 'Back', 'yoga', 'Beginner', 'Mat', 'sec', 3, 20, 'Lie face down, hands under shoulders.|Press up, lifting your chest while hips stay down.|Hold and breathe.', 'Keep your shoulders away from your ears.'],
  ['Hamstring stretch', 'Legs', 'flexibility', 'Beginner', 'None', 'sec', 2, 30, 'Sit with one leg straight and the other bent.|Reach toward the toes of the straight leg.|Hold, then switch.', 'Stretch until it pulls gently. It should never hurt.'],
  ['Warrior II', 'Legs', 'yoga', 'Beginner', 'Mat', 'sec', 2, 30, 'Step your feet wide, bend your front knee.|Stretch your arms out to the sides.|Look over your front hand and hold.', 'Keep your front knee over your ankle.'],
];

export const EXERCISES = RAW.map(([name, group, category, level, equipment, unit, sets, reps, steps, tip], i) => ({
  id: i, name, group, category, level, equipment, unit, sets, reps, steps: steps.split('|'), tip,
}));

export const GROUPS = [...new Set(EXERCISES.map((e) => e.group))];
export const EQUIPMENT_NONE = (e) => /^none/i.test(e.equipment) || /mat/i.test(e.equipment);

const byName = new Map(EXERCISES.map((e) => [e.name.toLowerCase(), e]));
export const findExercise = (name) => byName.get(String(name || '').trim().toLowerCase());

export const unitLabel = (e) => (e.unit === 'sec' ? 'seconds' : e.unit === 'min' ? 'minutes' : 'reps');
export const effort = (e) => (e.unit === 'min' ? `${e.reps} min` : `${e.sets} sets of ${e.reps} ${unitLabel(e)}`);
