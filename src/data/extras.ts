import { ExtraService } from '../types';

export const LUXURY_EXTRAS: ExtraService[] = [
  {
    id: 'booster-seat',
    title: 'Booster Seat',
    description: 'Certified child booster seat sanitized and fitted in the rear cabin prior to pick-up.',
    price: 10,
    iconName: 'Armchair',
    category: 'family',
    maxAllowed: 3
  },
  {
    id: 'baby-seat',
    title: 'Baby Seat',
    description: 'ISOFIX infant or toddler safety seat securely pre-installed before your chauffeur arrives.',
    price: 20,
    iconName: 'Baby',
    category: 'family',
    maxAllowed: 2
  },
  {
    id: 'welcome-sign-tablet',
    title: 'Welcome Sign Board with Digital Tablet',
    description: 'Personal meet-and-greet inside arrivals displaying your name on a digital tablet, with full luggage assistance.',
    price: 30,
    iconName: 'Tablet',
    category: 'concierge',
    maxAllowed: 1
  },
  {
    id: 'complimentary-water',
    title: 'Chilled Bottled Water',
    description: 'Complimentary still mineral water provided free of charge for every passenger on all rides.',
    price: 0,
    iconName: 'Droplets',
    category: 'refreshments',
    maxAllowed: 1
  }
];

export const VALID_PROMO_CODES: Record<string, { discountPercent?: number; discountAmount?: number; desc: string }> = {
  'MRDRIVER10': { discountPercent: 10, desc: '10% Off Your Transfer' },
  'BCNWELCOME': { discountAmount: 10, desc: '€10 Barcelona Welcome Credit' }
};
