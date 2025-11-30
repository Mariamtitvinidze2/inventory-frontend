
export const LOCATIONS = [
  'Main Office',
  'Cavea Galleria',
  'Cavea Tbilisi Mall',
  'Cavea East Point',
  'Cavea City Mall'
] as const;

export type Location = typeof LOCATIONS[number];
