export function img(id: string, w = 1400) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;
}

export function avatar(id: string) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=480&h=480&q=80&crop=faces`;
}

export const MEAL_PHOTOS = [
  'photo-1414235077428-338989a2e8c0',
  'photo-1476224203421-9ac39bcb3327',
  'photo-1467003909585-2f8a72700288',
  'photo-1540189549336-e6e99c3679fe',
  'photo-1482049016688-2d3e1b311543',
  'photo-1569718212165-3a8278d5f624',
  'photo-1551183053-bf91a1d81141',
  'photo-1488477181946-6428a0291777',
  'photo-1509440159596-0249088772ff',
  'photo-1568901346375-23c9450c58cd',
  'photo-1455619452474-d2be8b1e70cd',
  'photo-1579871494447-9811cf80d66c',
].map((id) => img(id, 1200));

export const AVATAR_CHOICES = [
  'photo-1494790108377-be9c29b29330',
  'photo-1534528741775-53994a69daeb',
  'photo-1438761681033-6461ffad8d80',
  'photo-1544005313-94ddf0286df2',
  'photo-1517841905240-472988babdf9',
  'photo-1524504388940-b1c1722653e1',
  'photo-1488426862026-3ee34a7d66df',
  'photo-1531123897727-8f129e1688ce',
].map((id) => avatar(id));
