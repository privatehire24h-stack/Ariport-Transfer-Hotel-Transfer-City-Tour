import { Vehicle } from '../types';
import teslaExterior from '../assets/images/tesla_model_exterior_1797983859904.jpg';
import teslaInterior from '../assets/images/tesla_model_interior_1797983871407.jpg';
import lexusExterior from '../assets/images/lexus_es_exterior_1797983859894.jpg';
import lexusInterior from '../assets/images/lexus_es_interior_1797983884375.jpg';
import mercedesEExterior from '../assets/images/mercedes_e_exterior_1797983859927.jpg';
import mercedesEInterior from '../assets/images/mercedes_e_interior_clean_1797983883416.jpg';
import mercedesVExterior from '../assets/images/mercedes_v_exterior_1797983860844.jpg';
import mercedesVInterior from '../assets/images/mercedes_v_interior_1797983872852.jpg';

export const LUXURY_FLEET: Vehicle[] = [
  {
    id: 'economy-tesla',
    name: 'Tesla or Lexus',
    modelsLabel: 'Tesla Model S / Model 3 or Lexus ES 300h Hybrid',
    subtitle: 'Economy Class · Electric & Self-Charging Hybrid Sedan',
    category: 'Economy',
    image: teslaExterior,
    gallery: [
      {
        url: teslaExterior,
        caption: 'Tesla Model S — Obsidian Black Exterior',
        type: 'exterior'
      },
      {
        url: lexusExterior,
        caption: 'Lexus ES 300h Hybrid — Obsidian Black Exterior',
        type: 'exterior'
      },
      {
        url: teslaInterior,
        caption: 'Tesla Cabin — Panoramic Roof & Center Display',
        type: 'interior'
      },
      {
        url: lexusInterior,
        caption: 'Lexus ES Rear Lounge — Leather Seats & Legroom',
        type: 'lounge'
      }
    ],
    passengers: 4,
    luggage: 3,
    doors: 4,
    transmission: 'Automatic (EV / E-CVT Hybrid)',
    drivetrain: 'Dual Motor AWD / Self-Charging Hybrid',
    baseRate: 55,
    perMile: 1.85, // EUR per extra km beyond 20 km (progressive Blacklane-calibrated tiers)
    perHour: 55,
    popularTag: 'Best Value · €55',
    features: [
      'Zero-emission Tesla EV or quiet Lexus Hybrid sedan',
      'Full Barcelona ZBE low-emission zone clearance',
      'Air conditioning, Wi-Fi & fast USB-C phone charging',
      'Complimentary chilled bottled water on every journey',
      '60-minute complimentary airport flight tracking & wait'
    ],
    flatRates: {
      'bcn-passeig': 55,
      'bcn-wela': 55,
      'bcn-sagrada': 55,
      'bcn-parkguell': 55,
      'centre-barceloneta': 55,
      'bcn-cruises': 55,
      'bcn-sitges': 95,
      'bcn-montserrat': 150,
      'bcn-costa-brava': 213,
      'bcn-andorra': 480,
      'bcn-pas-de-la-casa': 480
    },
    flatReturnRates: {
      'bcn-andorra': 850,
      'bcn-pas-de-la-casa': 850
    },
    specs: {
      engine: 'Tesla Dual Motor EV / Lexus 2.5L Hybrid (218 hp)',
      interior: 'Premium Black Leather with Acoustic Glazing',
      trunkVolume: '454L – 709L (3 large suitcases + carry-ons)',
      wifi: true,
      water: true,
      climateZones: 2,
      soundSystem: 'Premium Surround Sound with Noise Reduction'
    },
    highlights: [
      {
        title: 'Best Everyday Fare',
        description: 'Competitive transparent pricing for airport pickups, city transfers, and intercity rides across Spain, Andorra, and France.'
      },
      {
        title: 'Quiet Eco Cabin',
        description: 'Smooth electric or hybrid ride with full low-emission city center access.'
      },
      {
        title: 'Comfortable for 4',
        description: 'Generous rear legroom and trunk capacity for up to 3 standard suitcases.'
      }
    ]
  },
  {
    id: 'mercedes-e-class',
    name: 'Mercedes-Benz EQE / E-Class',
    modelsLabel: 'Mercedes-Benz EQE Electric or E-Class Sedan (W214)',
    subtitle: 'Business Class · Executive Electric & Sedan',
    category: 'Business',
    image: mercedesEExterior,
    gallery: [
      {
        url: mercedesEExterior,
        caption: 'Mercedes-Benz E-Class (W214) — Obsidian Black Exterior',
        type: 'exterior'
      },
      {
        url: mercedesEInterior,
        caption: 'Mercedes-Benz E-Class — Rear Leather Cabin & Ambient Trim',
        type: 'interior'
      }
    ],
    passengers: 3,
    luggage: 2,
    doors: 4,
    transmission: 'Automatic 9G-TRONIC',
    drivetrain: 'RWD / 4MATIC All-Wheel Drive',
    baseRate: 75,
    perMile: 2.38, // EUR per extra km beyond 20 km (progressive Blacklane-calibrated tiers)
    perHour: 75,
    popularTag: 'Business · €75',
    features: [
      'Latest W214 Mercedes-Benz E-Class executive sedan',
      'Acoustic laminated privacy glass & ambient lighting',
      'High-speed Wi-Fi hotspot & multi-device fast chargers',
      'Complimentary chilled water & suited chauffeur',
      'Flight tracking with meet-and-greet arrivals service'
    ],
    flatRates: {
      'bcn-passeig': 75,
      'bcn-wela': 75,
      'bcn-sagrada': 75,
      'bcn-parkguell': 75,
      'centre-barceloneta': 75,
      'bcn-cruises': 75,
      'bcn-sitges': 125,
      'bcn-montserrat': 199,
      'bcn-costa-brava': 279,
      'bcn-andorra': 610,
      'bcn-pas-de-la-casa': 610
    },
    flatReturnRates: {
      'bcn-andorra': 1160,
      'bcn-pas-de-la-casa': 1160
    },
    specs: {
      engine: '2.0L Turbocharged Mild-Hybrid (204 hp)',
      interior: 'Anthracite Nappa Leather with Warm Ambient Trim',
      trunkVolume: '540 Liters (2 large suitcases + 2 carry-ons)',
      wifi: true,
      water: true,
      climateZones: 2,
      soundSystem: 'Burmester® Surround Sound System'
    },
    highlights: [
      {
        title: 'Corporate Executive Standard',
        description: 'Ideal for business travelers, hotel transfers, client meetings, and long-distance trips to Madrid, Andorra, or France.'
      },
      {
        title: 'Whisper-Quiet Cabin',
        description: 'Double-laminated acoustic glass and smooth air-tuned suspension for calls and rest on the road.'
      },
      {
        title: 'Executive Rear Comfort',
        description: 'Fold-down center armrest, cup holders, dedicated climate vents, and rear charging ports.'
      }
    ]
  },
  {
    id: 'mercedes-v-class',
    name: 'Mercedes-Benz V-Class',
    modelsLabel: 'Mercedes-Benz V-Class XL (7 Seats)',
    subtitle: 'Group Class · Spacious Family & Business MPV',
    category: 'Group',
    image: mercedesVExterior,
    gallery: [
      {
        url: mercedesVExterior,
        caption: 'Mercedes-Benz V-Class XL — Airport VIP Exterior',
        type: 'exterior'
      },
      {
        url: mercedesVInterior,
        caption: 'Mercedes-Benz V-Class — Face-to-Face VIP Leather Lounge',
        type: 'lounge'
      },
      {
        url: '/assets/aistudio/MR_DRIVER_Scene_2_-_5-Star_Hotel_Arrival_d80f7c0f.png',
        caption: 'MR DRIVER Mercedes-Benz V-Class — 5-Star Hotel Arrival',
        type: 'exterior'
      }
    ],
    passengers: 7,
    luggage: 7,
    doors: 5,
    transmission: 'Automatic 9G-TRONIC',
    drivetrain: 'RWD / 4MATIC All-Wheel Drive',
    baseRate: 90,
    perMile: 2.88, // EUR per extra km beyond 20 km (progressive Blacklane-calibrated tiers)
    perHour: 90,
    popularTag: 'Group (7 Pax) · €90',
    features: [
      'Extra-long cabin with seating for up to 7 passengers',
      'Conference-style leather captain chairs with folding table',
      'Power sliding doors & privacy blinds on rear windows',
      'Complimentary chilled water & room for 7 suitcases',
      'Ideal for families, cruises, ski trips to Andorra & groups'
    ],
    flatRates: {
      'bcn-passeig': 90,
      'bcn-wela': 90,
      'bcn-sagrada': 90,
      'bcn-parkguell': 90,
      'centre-barceloneta': 90,
      'bcn-cruises': 90,
      'bcn-sitges': 150,
      'bcn-montserrat': 239,
      'bcn-costa-brava': 336,
      'bcn-andorra': 740,
      'bcn-pas-de-la-casa': 740
    },
    flatReturnRates: {
      'bcn-andorra': 1400,
      'bcn-pas-de-la-casa': 1400
    },
    specs: {
      engine: '2.0L OM654 Turbo Diesel Mild-Hybrid (237 hp)',
      interior: 'Quilted Black Lugano Leather Captain Chairs',
      trunkVolume: '1,410 Liters (7 large suitcases + carry-ons)',
      wifi: true,
      water: true,
      climateZones: 3,
      soundSystem: 'Burmester® Surround Sound System'
    },
    highlights: [
      {
        title: 'Built for Groups & Families',
        description: 'Travel together in one spacious Mercedes van instead of splitting into two separate taxis.'
      },
      {
        title: 'Conference Lounge Layout',
        description: 'Face-to-face captain seating with folding table for work or relaxed conversation.'
      },
      {
        title: 'Ski & Cruise Luggage Ready',
        description: 'Extra-long wheelbase fits 7 full suitcases, strollers, golf bags, or Andorra ski equipment comfortably.'
      }
    ]
  }
];
