import { img } from '../lib/photos';
import type { PersistedState } from '../store/types';
import type { Entry, Folder, Review, SharedList } from '../types';
import { PEOPLE } from './people';
import { assertRestaurant } from './restaurants';

const photo = (id: string) => img(id, 1400);

function visit(partial: Omit<Entry, 'status' | 'notes' | 'photos' | 'folderIds'> & Partial<Entry>): Entry {
  return {
    notes: '',
    photos: [],
    folderIds: [],
    ...partial,
    status: 'visited',
  };
}

function want(partial: Omit<Entry, 'status' | 'notes' | 'photos' | 'folderIds'> & Partial<Entry>): Entry {
  return {
    notes: '',
    photos: [],
    folderIds: [],
    ...partial,
    status: 'want',
  };
}

const folders: Folder[] = [
  { id: 'folder-cafes', name: 'Cafes', createdAt: '2026-04-06T00:00:00.000Z' },
  { id: 'folder-fine', name: 'Fine Dining', createdAt: '2026-04-06T00:00:00.000Z' },
  { id: 'folder-brunch', name: 'Brunch', createdAt: '2026-09-12T00:00:00.000Z' },
  { id: 'folder-hotpot', name: 'Hotpot', createdAt: '2026-08-30T00:00:00.000Z' },
];

const entries: Entry[] = [
  visit({
    restaurantId: 'burnt-ends',
    savedAt: '2026-10-01T00:00:00.000Z',
    visitedAt: '2026-11-02T12:00:00.000Z',
    rating: 5,
    spend: 168,
    notes: 'The beef marmalade is as good as everyone says. We stayed for the bun.',
    photos: [photo('photo-1544025162-d76694265947')],
    folderIds: ['folder-fine'],
  }),
  visit({
    restaurantId: 'tian-tian',
    savedAt: '2026-10-10T00:00:00.000Z',
    visitedAt: '2026-10-18T02:00:00.000Z',
    rating: 4,
    spend: 8,
    notes: 'Chilli on the side, rice still fragrant. A perfect Tuesday.',
    photos: [photo('photo-1512058564366-18510be2db19')],
  }),
  visit({
    restaurantId: 'ps-cafe',
    savedAt: '2026-09-01T00:00:00.000Z',
    visitedAt: '2026-09-12T02:00:00.000Z',
    rating: 4,
    spend: 46,
    notes: 'Truffle eggs and a table by the window. Brunch that did not feel rushed.',
    photos: [photo('photo-1495214783159-3503fd1b572d'), photo('photo-1482049016688-2d3e1b311543')],
    folderIds: ['folder-brunch'],
  }),
  visit({
    restaurantId: 'haidilao',
    savedAt: '2026-08-01T00:00:00.000Z',
    visitedAt: '2026-08-30T12:00:00.000Z',
    rating: 4,
    spend: 72,
    notes: 'Tomato broth, hand-pulled noodles, a table of six. Exactly the night it needed to be.',
    photos: [photo('photo-1563245372-f21724e3856d')],
    folderIds: ['folder-hotpot'],
  }),
  visit({
    restaurantId: 'septime',
    savedAt: '2026-05-01T00:00:00.000Z',
    visitedAt: '2026-06-14T12:00:00.000Z',
    rating: 5,
    spend: 96,
    notes: 'Lunch, not dinner. Every plate felt like it had been edited.',
    photos: [photo('photo-1414235077428-338989a2e8c0')],
    folderIds: ['folder-fine'],
  }),
  visit({
    restaurantId: 'roscioli',
    savedAt: '2026-05-01T00:00:00.000Z',
    visitedAt: '2026-06-11T12:00:00.000Z',
    rating: 5,
    spend: 64,
    notes: 'Carbonara, then a walk with no destination. Rome at its most persuasive.',
    photos: [photo('photo-1551183053-bf91a1d81141')],
  }),
  visit({
    restaurantId: 'kikunoi',
    savedAt: '2026-03-01T00:00:00.000Z',
    visitedAt: '2026-04-02T03:00:00.000Z',
    rating: 5,
    spend: 28000,
    notes: 'Kaiseki that moved at the right pace. The dashi is still with me.',
    photos: [photo('photo-1414235077428-338989a2e8c0'), photo('photo-1600891964092-4316c288032e')],
    folderIds: ['folder-fine'],
  }),
  visit({
    restaurantId: 'afuri',
    savedAt: '2026-03-12T00:00:00.000Z',
    visitedAt: '2026-04-03T03:00:00.000Z',
    rating: 4,
    spend: 1800,
    notes: 'Yuzu shio after a long walk. The clip did not exaggerate.',
    photos: [photo('photo-1569718212165-3a8278d5f624')],
    sourceUrl: 'https://www.tiktok.com/@tokyo.tables/video/718273640001',
    sourcePlatform: 'tiktok',
  }),
  visit({
    restaurantId: 'onibus',
    savedAt: '2026-03-12T00:00:00.000Z',
    visitedAt: '2026-04-04T01:00:00.000Z',
    rating: 5,
    spend: 980,
    notes: 'A quiet hour in Nakameguro. I did not want to leave.',
    photos: [photo('photo-1495474472287-4d71bcdd2085')],
    folderIds: ['folder-cafes'],
  }),
  visit({
    restaurantId: 'arabica-kyoto',
    savedAt: '2026-03-20T00:00:00.000Z',
    visitedAt: '2026-04-05T02:00:00.000Z',
    rating: 4,
    spend: 1100,
    notes: 'Spanish latte, then the long way down through Higashiyama.',
    photos: [photo('photo-1497935586351-b67a49e012bf')],
    folderIds: ['folder-cafes'],
    sourceUrl: 'https://www.instagram.com/reel/CkyotoArabica/',
    sourcePlatform: 'instagram',
  }),
  visit({
    restaurantId: 'onion-anguk',
    savedAt: '2025-11-01T00:00:00.000Z',
    visitedAt: '2025-11-20T02:00:00.000Z',
    rating: 4,
    spend: 16000,
    notes: 'The roll, still warm, in a hanok that knows exactly what it is.',
    photos: [photo('photo-1554118811-1e0d58224f24')],
    folderIds: ['folder-cafes'],
  }),
  want({
    restaurantId: 'tempura-kondo',
    savedAt: '2026-11-20T08:00:00.000Z',
    notes: 'From a Ginza clip. Ask for the counter if it is free.',
    sourceUrl: 'https://www.tiktok.com/@tokyo.tables/video/7291847362518291',
    sourcePlatform: 'tiktok',
  }),
  want({
    restaurantId: 'jay-fai',
    savedAt: '2026-11-12T08:00:00.000Z',
    notes: 'Crab omelette. Go early or accept the queue.',
    sourceUrl: 'https://www.tiktok.com/@bkk.nights/video/8821001',
    sourcePlatform: 'tiktok',
  }),
  want({
    restaurantId: 'francescana',
    savedAt: '2026-10-02T08:00:00.000Z',
    notes: 'For the Modena weekend, whenever that happens.',
  }),
  want({
    restaurantId: 'via-carota',
    savedAt: '2026-09-18T08:00:00.000Z',
    notes: 'No booking. The green salad first.',
    sourceUrl: 'https://www.youtube.com/shorts/aK91mQvia',
    sourcePlatform: 'youtube',
  }),
  want({
    restaurantId: 'sorn',
    savedAt: '2026-08-14T08:00:00.000Z',
    notes: 'Priya says this is the one to book before the flights.',
  }),
  want({
    restaurantId: 'fergburger',
    savedAt: '2026-07-01T08:00:00.000Z',
    notes: 'Queenstown, whenever the south trip happens.',
  }),
  want({
    restaurantId: 'jungsik',
    savedAt: '2026-06-22T08:00:00.000Z',
  }),
  want({
    restaurantId: 'kichi-kichi',
    savedAt: '2026-11-28T08:00:00.000Z',
    notes: 'The omelette clip. Sit at the counter.',
    sourceUrl: 'https://www.tiktok.com/@kyoto.bites/video/441298',
    sourcePlatform: 'tiktok',
  }),
];

const lists: SharedList[] = [
  {
    id: 'japan-2027',
    title: 'Japan Trip 2027',
    description: 'A slow week between Tokyo and Kyoto. Nothing before ten.',
    ownerId: 'me',
    collaboratorIds: ['haruto'],
    entries: [
      { restaurantId: 'tempura-kondo', addedBy: 'me', votes: ['me', 'haruto'] },
      { restaurantId: 'kikunoi', addedBy: 'me', votes: ['me', 'haruto', 'priya'] },
      { restaurantId: 'den', addedBy: 'haruto', votes: ['haruto'] },
      { restaurantId: 'kichi-kichi', addedBy: 'me', votes: ['me'] },
      { restaurantId: 'arabica-kyoto', addedBy: 'haruto', votes: ['haruto', 'me'] },
      { restaurantId: 'kanesaka', addedBy: 'haruto', votes: ['haruto'] },
    ],
  },
  {
    id: 'bangkok-nights',
    title: 'Bangkok After Dark',
    description: 'Woks, queues, and one very serious table.',
    ownerId: 'me',
    collaboratorIds: ['priya'],
    entries: [
      { restaurantId: 'jay-fai', addedBy: 'priya', votes: ['priya', 'me'] },
      { restaurantId: 'err', addedBy: 'me', votes: ['me'] },
      { restaurantId: 'sorn', addedBy: 'priya', votes: ['priya', 'me'] },
      { restaurantId: 'thip-samai', addedBy: 'me', votes: ['me', 'priya'] },
    ],
  },
  {
    id: 'sg-cafes',
    title: 'Best Cafes in Singapore',
    description: 'The short list for a slow morning.',
    ownerId: 'me',
    collaboratorIds: [],
    entries: [
      { restaurantId: 'ps-cafe', addedBy: 'me', votes: ['me', 'priya'] },
      { restaurantId: 'tiong-bahru', addedBy: 'me', votes: ['me'] },
    ],
  },
  {
    id: 'seoul-48',
    title: 'Seoul in 48 Hours',
    description: 'Jun’s route, if you only have a weekend.',
    ownerId: 'jun',
    collaboratorIds: [],
    entries: [
      { restaurantId: 'onion-anguk', addedBy: 'jun', votes: ['jun'] },
      { restaurantId: 'gwangjang', addedBy: 'jun', votes: ['jun', 'priya'] },
      { restaurantId: 'anthracite', addedBy: 'jun', votes: ['jun'] },
      { restaurantId: 'born-and-bred', addedBy: 'jun', votes: ['jun'] },
    ],
  },
  {
    id: 'paris-walk',
    title: 'A Slow Day in Paris',
    description: 'Bakery, a long coffee, and one table worth dressing for.',
    ownerId: 'lena',
    collaboratorIds: ['camille'],
    entries: [
      { restaurantId: 'du-pain', addedBy: 'lena', votes: ['lena', 'camille'] },
      { restaurantId: 'cafe-de-flore', addedBy: 'camille', votes: ['camille'] },
      { restaurantId: 'clamato', addedBy: 'lena', votes: ['lena', 'camille'] },
      { restaurantId: 'septime', addedBy: 'lena', votes: ['lena', 'camille', 'me'] },
    ],
  },
  {
    id: 'worth-the-flight',
    title: 'Fine Dining Worth the Flight',
    description: 'Priya’s list of tables that justify the ticket.',
    ownerId: 'priya',
    collaboratorIds: [],
    entries: [
      { restaurantId: 'odette', addedBy: 'priya', votes: ['priya'] },
      { restaurantId: 'septime', addedBy: 'priya', votes: ['priya', 'lena'] },
      { restaurantId: 'kikunoi', addedBy: 'priya', votes: ['priya', 'haruto'] },
      { restaurantId: 'francescana', addedBy: 'priya', votes: ['priya', 'mia'] },
      { restaurantId: 'jungsik', addedBy: 'priya', votes: ['jun'] },
      { restaurantId: 'sorn', addedBy: 'priya', votes: ['priya'] },
    ],
  },
  {
    id: 'nyc-no-res',
    title: 'New York, No Reservations',
    description: 'Walk in, or don’t bother.',
    ownerId: 'elena',
    collaboratorIds: [],
    entries: [
      { restaurantId: 'via-carota', addedBy: 'elena', votes: ['elena'] },
      { restaurantId: 'russ', addedBy: 'elena', votes: ['elena', 'noah'] },
      { restaurantId: 'kato', addedBy: 'elena', votes: ['elena'] },
      { restaurantId: 'swan', addedBy: 'elena', votes: ['elena', 'noah'] },
    ],
  },
  {
    id: 'auckland-lunch',
    title: 'Auckland Long Lunch',
    description: 'From a morning bun to somewhere you stay too long.',
    ownerId: 'noah',
    collaboratorIds: [],
    entries: [
      { restaurantId: 'amano', addedBy: 'noah', votes: ['noah'] },
      { restaurantId: 'depot', addedBy: 'noah', votes: ['noah'] },
      { restaurantId: 'sidart', addedBy: 'noah', votes: ['noah'] },
      { restaurantId: 'french-cafe', addedBy: 'noah', votes: ['noah'] },
    ],
  },
  {
    id: 'kyoto-slowly',
    title: 'Kyoto, Slowly',
    description: 'Haruto’s route for a city that punishes a rushed day.',
    ownerId: 'haruto',
    collaboratorIds: [],
    entries: [
      { restaurantId: 'kikunoi', addedBy: 'haruto', votes: ['haruto', 'me'] },
      { restaurantId: 'arabica-kyoto', addedBy: 'haruto', votes: ['haruto', 'camille'] },
      { restaurantId: 'kichi-kichi', addedBy: 'haruto', votes: ['haruto'] },
    ],
  },
  {
    id: 'birthday',
    title: 'Restaurants to Try with Friends',
    description: 'A shared list for birthdays that deserve a table.',
    ownerId: 'lena',
    collaboratorIds: ['me'],
    entries: [
      { restaurantId: 'septime', addedBy: 'lena', votes: ['lena', 'me'] },
      { restaurantId: 'burnt-ends', addedBy: 'me', votes: ['me', 'priya'] },
      { restaurantId: 'frenchie', addedBy: 'lena', votes: ['lena'] },
      { restaurantId: 'odette', addedBy: 'me', votes: ['me'] },
    ],
  },
];

function buildReviews(): Review[] {
  const reviews: Review[] = [];
  for (const person of PEOPLE) {
    for (const item of person.visits) {
      assertRestaurant(item.restaurantId);
      reviews.push({
        id: `rev_${person.id}_${item.restaurantId}`,
        userId: person.id,
        restaurantId: item.restaurantId,
        rating: item.rating,
        text: item.note,
        photos: item.photos,
        spend: item.spend,
        visitedAt: item.visitedAt,
        likes: [],
        comments: [],
      });
    }
    for (const item of person.want) assertRestaurant(item.restaurantId);
    for (const ids of Object.values(person.favourites)) ids.forEach((id) => assertRestaurant(id));
  }
  for (const entry of entries) {
    assertRestaurant(entry.restaurantId);
    if (entry.status !== 'visited' || !entry.visitedAt || !entry.rating) continue;
    reviews.push({
      id: `rev_me_${entry.restaurantId}`,
      userId: 'me',
      restaurantId: entry.restaurantId,
      rating: entry.rating,
      text: entry.notes,
      photos: entry.photos,
      spend: entry.spend,
      visitedAt: entry.visitedAt,
      likes: entry.restaurantId === 'kikunoi' ? ['haruto', 'priya'] : entry.restaurantId === 'septime' ? ['lena'] : [],
      comments:
        entry.restaurantId === 'kikunoi'
          ? [
              {
                id: 'c1',
                userId: 'haruto',
                text: 'That dashi. I am glad you sat for the long menu.',
                createdAt: '2026-04-03T08:00:00.000Z',
              },
            ]
          : entry.restaurantId === 'septime'
            ? [
                {
                  id: 'c2',
                  userId: 'lena',
                  text: 'Lunch is the right seating. Come back for Clamato the same day.',
                  createdAt: '2026-06-15T08:00:00.000Z',
                },
              ]
            : [],
    });
  }
  const priyaJay = reviews.find((review) => review.id === 'rev_priya_jay-fai');
  if (priyaJay) {
    priyaJay.likes = ['me'];
    priyaJay.comments = [
      {
        id: 'c3',
        userId: 'me',
        text: 'Adding this to the Bangkok list. How early did you queue?',
        createdAt: '2026-02-04T08:00:00.000Z',
      },
    ];
  }
  return reviews;
}

export function buildSeed(): PersistedState {
  return {
    version: 1,
    selectedCountry: 'Japan',
    travel: { name: 'Singapore', country: 'Singapore', lat: 1.3521, lng: 103.8198 },
    profile: {
      name: 'Ava Lin',
      handle: 'ava.eats',
      bio: 'Editor, traveller, and a loyal regular wherever the rice is good.',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=480&h=480&q=80&crop=faces',
      city: 'Singapore',
      country: 'Singapore',
      followerCount: 486,
    },
    entries,
    folders,
    favourites: {
      Japan: ['kikunoi', 'onibus', 'afuri', 'arabica-kyoto'],
      Singapore: ['burnt-ends', 'tian-tian', 'ps-cafe'],
      France: ['septime'],
    },
    following: ['haruto', 'lena', 'jun', 'priya', 'noah', 'camille'],
    lists,
    reviews: buildReviews(),
  };
}

export type { PersistedState };
