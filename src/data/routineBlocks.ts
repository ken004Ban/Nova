import type { Category } from '../theme/categories';

export type RoutineBlock = {
  id: string;
  phase: string;
  startTime: string;
  duration: string;
  title: string;
  category: Category;
  icon: string;
  detail: string;
};

export const ROUTINE_BLOCKS: RoutineBlock[] = [
  {
    id: 'wake_hydrate',
    phase: 'Early Morning',
    startTime: '05:30',
    duration: '15 min',
    title: 'Wake & Hydrate',
    category: 'morning',
    icon: 'sunny-outline',
    detail:
      'Rise without snoozing. Drink 500 ml of water immediately. Open a window — natural light anchors your circadian rhythm and lifts cortisol to a healthy morning peak.',
  },
  {
    id: 'mindfulness',
    phase: 'Early Morning',
    startTime: '05:45',
    duration: '20 min',
    title: 'Mindfulness & Breathwork',
    category: 'mental',
    icon: 'leaf-outline',
    detail:
      'Sit quietly for 10 min of meditation — breath-focus or body scan. Follow with 5 min of intentional journaling: 3 gratitudes, 1 intention for the day. Optional 5 min of gentle stretching.',
  },
  {
    id: 'exercise',
    phase: 'Early Morning',
    startTime: '06:05',
    duration: '55 min',
    title: 'Exercise',
    category: 'physical',
    icon: 'barbell-outline',
    detail:
      'Alternate daily: strength training (Mon/Wed/Fri) and cardio or yoga (Tue/Thu/Sat). Sunday is full rest or a leisure walk. Aim for 150+ min moderate activity per week across sessions.',
  },
  {
    id: 'morning_hygiene',
    phase: 'Early Morning',
    startTime: '07:00',
    duration: '30 min',
    title: 'Morning Hygiene & Prepare',
    category: 'morning',
    icon: 'water-outline',
    detail:
      'Shower, skin care, dress. Lay out everything you need the night before to keep this frictionless. A tidy, intentional morning appearance builds mental readiness.',
  },
  {
    id: 'breakfast',
    phase: 'Morning',
    startTime: '07:30',
    duration: '30 min',
    title: 'Nourishing Breakfast',
    category: 'nutrition',
    icon: 'restaurant-outline',
    detail:
      'Whole-food breakfast: protein (eggs, Greek yoghurt, legumes), complex carbs, and healthy fats. Eat without screens. This sets blood-sugar stability for the next 4–5 hours.',
  },
  {
    id: 'deep_work_1',
    phase: 'Morning',
    startTime: '08:00',
    duration: '3 hr',
    title: 'Deep Work Block 1',
    category: 'career',
    icon: 'code-slash-outline',
    detail:
      'Your highest-focus, highest-value work: development tasks, complex problem solving, writing, or business strategy. Phone on DND. Use Pomodoro (50/10) if focus drifts. No meetings in this window.',
  },
  {
    id: 'movement_break',
    phase: 'Morning',
    startTime: '11:00',
    duration: '15 min',
    title: 'Movement Break',
    category: 'physical',
    icon: 'walk-outline',
    detail:
      'Step away from the screen. Walk outside or do a brief stretch circuit. Resets focus and counters prolonged sitting. Hydrate.',
  },
  {
    id: 'deep_work_2',
    phase: 'Morning',
    startTime: '11:15',
    duration: '75 min',
    title: 'Deep Work Block 2',
    category: 'career',
    icon: 'laptop-outline',
    detail:
      'Continue primary work or tackle secondary priorities: emails, client communication, code reviews, meetings. Keep this lower-cognitive if deep work block 1 was intense.',
  },
  {
    id: 'lunch',
    phase: 'Midday',
    startTime: '12:30',
    duration: '45 min',
    title: 'Lunch & Screen-Free Break',
    category: 'nutrition',
    icon: 'nutrition-outline',
    detail:
      'Balanced meal with vegetables, lean protein, and whole grains. Eat away from your desk. No work talk or screens — this rest is non-negotiable for afternoon energy.',
  },
  {
    id: 'nap',
    phase: 'Midday',
    startTime: '13:15',
    duration: '20 min',
    title: 'Rest or Short Nap',
    category: 'rest',
    icon: 'moon-outline',
    detail:
      'A 10–20 min nap or simply lying with eyes closed significantly restores alertness. Set an alarm; don\'t exceed 25 min or it disrupts night sleep.',
  },
  {
    id: 'learning',
    phase: 'Midday',
    startTime: '13:35',
    duration: '55 min',
    title: 'Learning Block',
    category: 'learning',
    icon: 'book-outline',
    detail:
      'Dedicated personal development: a technical course, reading a non-fiction book, language practice, or studying for a certification. Keep a log of what you cover each day.',
  },
  {
    id: 'collab_work',
    phase: 'Afternoon',
    startTime: '14:30',
    duration: '2.5 hr',
    title: 'Collaborative & Admin Work',
    category: 'career',
    icon: 'chatbubbles-outline',
    detail:
      'Meetings, calls, follow-ups, job applications, proposals, and correspondence. Creative work if energy allows. This time slot suits tasks requiring communication more than deep solo focus.',
  },
  {
    id: 'household',
    phase: 'Afternoon',
    startTime: '17:00',
    duration: '30 min',
    title: 'Household Tasks',
    category: 'household',
    icon: 'home-outline',
    detail:
      'A short daily sweep prevents weekend pile-up: tidy one area, wipe surfaces, laundry cycle, prep for tomorrow (bag, clothes, meal prep). Batch grocery planning on one fixed day.',
  },
  {
    id: 'personal_admin',
    phase: 'Afternoon',
    startTime: '17:30',
    duration: '30 min',
    title: 'Personal Admin & Finance',
    category: 'household',
    icon: 'calculator-outline',
    detail:
      'Bills, budgets, scheduling, business paperwork. Keep a running to-do list for this slot. Monthly: review income/expenses and savings progress.',
  },
  {
    id: 'dinner',
    phase: 'Evening',
    startTime: '18:00',
    duration: '45 min',
    title: 'Dinner — Cook & Eat Mindfully',
    category: 'nutrition',
    icon: 'flame-outline',
    detail:
      'Cook when possible — it\'s cheaper, healthier, and a mindful activity. Eat with family or housemates when you can. No screens at the table. Prioritise vegetables, protein, and whole grains.',
  },
  {
    id: 'social',
    phase: 'Evening',
    startTime: '18:45',
    duration: '45 min',
    title: 'Social & Relationships',
    category: 'social',
    icon: 'people-outline',
    detail:
      'Intentional connection: call a friend or family member, have a real conversation with housemates, or spend quality time with a partner. Relationships are a primary driver of long-term well-being.',
  },
  {
    id: 'hobby',
    phase: 'Evening',
    startTime: '19:30',
    duration: '45 min',
    title: 'Creative or Hobby Time',
    category: 'social',
    icon: 'color-palette-outline',
    detail:
      'Whatever recharges you purely for joy: side project, music, drawing, gaming, gardening, cooking something new. Protect this time — it\'s not a reward, it\'s maintenance.',
  },
  {
    id: 'evening_walk',
    phase: 'Evening',
    startTime: '20:15',
    duration: '30 min',
    title: 'Light Exercise or Walk',
    category: 'physical',
    icon: 'partly-sunny-outline',
    detail:
      'An evening stroll reduces cortisol, aids digestion, and improves sleep quality. Keep it easy — this isn\'t a workout, just gentle movement and fresh air.',
  },
  {
    id: 'review_plan',
    phase: 'Evening',
    startTime: '20:45',
    duration: '30 min',
    title: 'Review, Plan & Reflect',
    category: 'career',
    icon: 'checkmark-done-outline',
    detail:
      'Review what you accomplished today. Check tomorrow\'s schedule and set 3 priorities. Update project lists. 5 min of personal reflection — what went well, what to adjust.',
  },
  {
    id: 'reading',
    phase: 'Wind-down',
    startTime: '21:15',
    duration: '30 min',
    title: 'Reading',
    category: 'learning',
    icon: 'library-outline',
    detail:
      'Physical book or e-ink reader only — no backlit screens. Fiction, biography, philosophy — anything that isn\'t work. Reading before sleep accelerates falling asleep and improves retention.',
  },
  {
    id: 'evening_hygiene',
    phase: 'Wind-down',
    startTime: '21:45',
    duration: '15 min',
    title: 'Evening Hygiene & Wind-down',
    category: 'rest',
    icon: 'sparkles-outline',
    detail:
      'Skin care, brushing teeth, any nighttime stretching. Dim lights 60 min before bed. No work email or social media after 21:00. Signal to your body that the day is closing.',
  },
  {
    id: 'prep_tomorrow',
    phase: 'Wind-down',
    startTime: '22:00',
    duration: '15 min',
    title: 'Prepare for Tomorrow',
    category: 'household',
    icon: 'bag-outline',
    detail:
      'Lay out clothes, pack bag, prep breakfast ingredients if needed. This 5-minute act the night before removes 20 minutes of morning friction.',
  },
  {
    id: 'gratitude_journal',
    phase: 'Wind-down',
    startTime: '22:15',
    duration: '15 min',
    title: 'Gratitude & Journal Close',
    category: 'mental',
    icon: 'pencil-outline',
    detail:
      'One or two sentences about what was good today. Closes the mental loop on the day and reduces overnight rumination. No electronics — pen and paper.',
  },
  {
    id: 'sleep',
    phase: 'Wind-down',
    startTime: '22:30',
    duration: '8 hr',
    title: 'Sleep',
    category: 'rest',
    icon: 'bed-outline',
    detail:
      'Target 7.5–9 hours. Cool room (17–19°C), dark, quiet. Consistent bedtime and wake time — even weekends — is the single biggest lever for sleep quality. Phone charging outside the bedroom.',
  },
];
