import { RESTAURANTS } from './restaurants';
import type { Platform } from '../types';

export type IdentifyResult = {
  platform: Platform;
  restaurantIds: string[];
  confidence: 'high' | 'medium' | 'low';
};

const SAMPLES: { url: string; platform: Platform; ids: string[]; label: string }[] = [
  {
    label: 'TikTok · tempura in Ginza',
    url: 'https://www.tiktok.com/@tokyo.tables/video/7291847362518291',
    platform: 'tiktok',
    ids: ['tempura-kondo'],
  },
  {
    label: 'TikTok · a few Bangkok kitchens',
    url: 'https://www.tiktok.com/@bkk.nights/video/8827163540091',
    platform: 'tiktok',
    ids: ['jay-fai', 'thip-samai', 'err'],
  },
  {
    label: 'Instagram · Burnt Ends',
    url: 'https://www.instagram.com/reel/Cx8kL2QpA9d/',
    platform: 'instagram',
    ids: ['burnt-ends'],
  },
  {
    label: 'YouTube · a West Village table',
    url: 'https://www.youtube.com/shorts/aK91mQvia',
    platform: 'youtube',
    ids: ['via-carota'],
  },
];

const KEYWORDS: { test: RegExp; ids: string[] }[] = [
  { test: /tempura|kondo|ginza/, ids: ['tempura-kondo'] },
  { test: /jay ?fai|yaowarat/, ids: ['jay-fai'] },
  { test: /bangkok|bkk/, ids: ['jay-fai', 'thip-samai', 'err'] },
  { test: /burnt ends|dempsey/, ids: ['burnt-ends'] },
  { test: /via carota|west village/, ids: ['via-carota'] },
  { test: /septime|charonne/, ids: ['septime'] },
  { test: /kyoto/, ids: ['kikunoi', 'arabica-kyoto', 'kichi-kichi'] },
  { test: /ramen|afuri|ebisu/, ids: ['afuri'] },
  { test: /sushi|kanesaka/, ids: ['kanesaka'] },
  { test: /paris/, ids: ['septime', 'pink-mamma', 'frenchie'] },
  { test: /seoul|anguk|gwangjang/, ids: ['jungsik', 'onion-anguk', 'gwangjang'] },
  { test: /rome|roscioli|trastevere/, ids: ['roscioli', 'da-enzo'] },
  { test: /queenstown|fergburger|ferg\b/, ids: ['fergburger'] },
  { test: /hotpot|hai di lao|haidilao/, ids: ['haidilao'] },
  { test: /gelato|giolitti|pantheon/, ids: ['giolitti'] },
  { test: /oyster|swan/, ids: ['swan'] },
  { test: /omurice|pontocho|kichi/, ids: ['kichi-kichi'] },
];

export const SAMPLE_LINKS = SAMPLES.map(({ label, url, platform }) => ({ label, url, platform }));

function platformOf(url: string): Platform {
  const value = url.toLowerCase();
  if (value.includes('tiktok.com')) return 'tiktok';
  if (value.includes('instagram.com') || value.includes('instagr.am')) return 'instagram';
  if (value.includes('youtube.com') || value.includes('youtu.be')) return 'youtube';
  return 'web';
}

function normalise(url: string) {
  return url.trim().replace(/\/+$/, '').toLowerCase();
}

export function identifyLink(raw: string): IdentifyResult {
  const url = raw.trim();
  const platform = platformOf(url);
  if (!url) return { platform, restaurantIds: [], confidence: 'low' };

  const sample = SAMPLES.find((item) => normalise(item.url) === normalise(url));
  if (sample) {
    return {
      platform: sample.platform,
      restaurantIds: sample.ids,
      confidence: sample.ids.length > 1 ? 'medium' : 'high',
    };
  }

  const haystack = url.toLowerCase();
  const named = RESTAURANTS.filter((restaurant) => {
    const name = restaurant.name.toLowerCase();
    return haystack.includes(name) || haystack.includes(restaurant.id.replace(/-/g, ' '));
  }).map((restaurant) => restaurant.id);
  if (named.length) {
    return { platform, restaurantIds: named.slice(0, 4), confidence: named.length === 1 ? 'high' : 'medium' };
  }

  const keyword = KEYWORDS.find((item) => item.test.test(haystack));
  if (keyword) {
    return {
      platform,
      restaurantIds: keyword.ids,
      confidence: keyword.ids.length === 1 ? 'high' : 'medium',
    };
  }

  return { platform, restaurantIds: [], confidence: 'low' };
}
