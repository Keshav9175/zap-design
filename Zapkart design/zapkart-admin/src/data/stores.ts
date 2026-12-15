import type { StoreRecord } from './types';

export const initialStores: StoreRecord[] = [
  { id: 'indiranagar', name: 'Indiranagar', address: '214, 100 Feet Road, Indiranagar, Bengaluru', pincodes: ['560038', '560008'], phone: '080 4011 2201', opensAt: '06:00', closesAt: '23:30', radiusKm: 3, etaMinutes: 9, status: 'open' },
  { id: 'koramangala', name: 'Koramangala', address: '38, 5th Block, 80 Feet Road, Koramangala, Bengaluru', pincodes: ['560034', '560095'], phone: '080 4011 2202', opensAt: '06:00', closesAt: '23:30', radiusKm: 3, etaMinutes: 13, status: 'open' },
  { id: 'hsr', name: 'HSR Layout', address: '91, 27th Main, Sector 1, HSR Layout, Bengaluru', pincodes: ['560102'], phone: '080 4011 2203', opensAt: '06:00', closesAt: '23:00', radiusKm: 4, etaMinutes: 11, status: 'paused', pauseReason: 'Power cut' },
  { id: 'jayanagar', name: 'Jayanagar', address: '12, 11th Main, 4th Block, Jayanagar, Bengaluru', pincodes: ['560011', '560041'], phone: '080 4011 2204', opensAt: '07:00', closesAt: '22:30', radiusKm: 3, etaMinutes: 10, status: 'open' },
  { id: 'whitefield', name: 'Whitefield', address: '7, ITPL Main Road, Whitefield, Bengaluru', pincodes: ['560066', '560048'], phone: '080 4011 2205', opensAt: '06:00', closesAt: '23:30', radiusKm: 5, etaMinutes: 12, status: 'open' },
  { id: 'hebbal', name: 'Hebbal', address: '55, Bellary Road, Hebbal, Bengaluru', pincodes: ['560024'], phone: '080 4011 2206', opensAt: '06:00', closesAt: '23:00', radiusKm: 4, etaMinutes: 12, status: 'setup' },
];
