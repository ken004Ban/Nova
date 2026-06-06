export type Category =
  | 'morning'
  | 'physical'
  | 'nutrition'
  | 'mental'
  | 'career'
  | 'learning'
  | 'household'
  | 'social'
  | 'rest';

export type CategoryTheme = {
  color: string;
  softBg: string;
  label: string;
};

export const CATEGORY_THEMES: Record<Category, CategoryTheme> = {
  morning: { color: '#F5A623', softBg: '#3D2A08', label: 'Morning' },
  physical: { color: '#4CC98A', softBg: '#1A3D2E', label: 'Physical' },
  nutrition: { color: '#68D9A4', softBg: '#1A3D2C', label: 'Nutrition' },
  mental: { color: '#A78BFA', softBg: '#2D2850', label: 'Mental' },
  career: { color: '#60A5FA', softBg: '#162240', label: 'Career' },
  learning: { color: '#F472B6', softBg: '#3D1230', label: 'Learning' },
  household: { color: '#94A3B8', softBg: '#1E2430', label: 'Household' },
  social: { color: '#FB923C', softBg: '#3D1F0A', label: 'Social' },
  rest: { color: '#34D399', softBg: '#0F3020', label: 'Rest' },
};

export const ALL_CATEGORIES: Category[] = [
  'morning',
  'physical',
  'nutrition',
  'mental',
  'career',
  'learning',
  'household',
  'social',
  'rest',
];
