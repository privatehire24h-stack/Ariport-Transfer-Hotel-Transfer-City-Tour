import { FixedRoute, GeoCoordinate } from '../types';

export const BARCELONA_COORDINATES: Record<string, GeoCoordinate> = {
  // === BARCELONA & CATALONIA ===
  bcn_t1: {
    lat: 41.2882,
    lng: 2.0722,
    name: 'Barcelona-El Prat Airport (BCN) - Terminal 1 VIP Arrivals, Spain',
    shortName: 'BCN Airport T1',
    category: 'airport',
    country: 'ES'
  },
  bcn_t2: {
    lat: 41.3032,
    lng: 2.0833,
    name: 'Barcelona-El Prat Airport (BCN) - Terminal 2 Executive, Spain',
    shortName: 'BCN Airport T2',
    category: 'airport',
    country: 'ES'
  },
  mandarin_oriental: {
    lat: 41.3916,
    lng: 2.1649,
    name: 'Mandarin Oriental Barcelona, Passeig de Gràcia 38-40, Spain',
    shortName: 'Mandarin Oriental, Barcelona',
    category: 'hotel',
    country: 'ES'
  },
  w_barcelona: {
    lat: 41.3688,
    lng: 2.1901,
    name: 'W Barcelona (Hotel Vela), Plaça Rosa dels Vents 1, Spain',
    shortName: 'W Barcelona (Hotel Vela)',
    category: 'hotel',
    country: 'ES'
  },
  hotel_arts: {
    lat: 41.3860,
    lng: 2.1963,
    name: 'Hotel Arts Barcelona (Ritz-Carlton), Port Olímpic, Spain',
    shortName: 'Hotel Arts (Port Olímpic)',
    category: 'hotel',
    country: 'ES'
  },
  el_palace: {
    lat: 41.3923,
    lng: 2.1706,
    name: 'El Palace Hotel Barcelona, Gran Via de les Corts Catalanes 668, Spain',
    shortName: 'El Palace Hotel',
    category: 'hotel',
    country: 'ES'
  },
  port_cruises: {
    lat: 41.3621,
    lng: 2.1764,
    name: 'Port de Barcelona - Moll Adossat Cruise Terminals, Spain',
    shortName: 'Port de Barcelona (Cruises)',
    category: 'harbor',
    country: 'ES'
  },
  sagrada_familia: {
    lat: 41.4036,
    lng: 2.1744,
    name: 'Basílica de la Sagrada Família, Carrer de Mallorca 401, Barcelona, Spain',
    shortName: 'Sagrada Família',
    category: 'landmark',
    country: 'ES'
  },
  park_guell: {
    lat: 41.4145,
    lng: 2.1527,
    name: "Park Güell (Gaudí Monumental Zone), Carrer d'Olot 7, Barcelona, Spain",
    shortName: 'Park Güell (Gaudí)',
    category: 'landmark',
    country: 'ES'
  },
  barceloneta_beach: {
    lat: 41.3784,
    lng: 2.1896,
    name: 'Platja de la Barceloneta (Beachfront Promenade), Barcelona, Spain',
    shortName: 'Barceloneta Beach',
    category: 'coastal',
    country: 'ES'
  },
  camp_nou: {
    lat: 41.3809,
    lng: 2.1228,
    name: 'Spotify Camp Nou & Pedralbes Executive District, Barcelona, Spain',
    shortName: 'Camp Nou / Pedralbes',
    category: 'landmark',
    country: 'ES'
  },
  sitges: {
    lat: 41.2372,
    lng: 1.8059,
    name: 'Sitges Coastal Promenade & Terramar Golf Club, Spain',
    shortName: 'Sitges Resort',
    category: 'coastal',
    country: 'ES'
  },
  montserrat: {
    lat: 41.5932,
    lng: 1.8375,
    name: 'Montserrat Sanctuary & Benedictine Abbey, Catalonia, Spain',
    shortName: 'Montserrat Monastery',
    category: 'mountain',
    country: 'ES'
  },
  costa_brava: {
    lat: 41.6999,
    lng: 2.8456,
    name: 'Costa Brava - Lloret de Mar & Tossa de Mar Villas, Spain',
    shortName: 'Costa Brava (Tossa/Lloret)',
    category: 'coastal',
    country: 'ES'
  },
  girona_airport: {
    lat: 41.9009,
    lng: 2.7606,
    name: 'Girona-Costa Brava Airport (GRO) Executive Gate, Spain',
    shortName: 'Girona Airport (GRO)',
    category: 'airport',
    country: 'ES'
  },
  tarragona: {
    lat: 41.1189,
    lng: 1.2445,
    name: 'Tarragona City Centre & PortAventura Resort, Spain',
    shortName: 'Tarragona / PortAventura',
    category: 'city',
    country: 'ES'
  },
  lleida: {
    lat: 41.6176,
    lng: 0.6200,
    name: 'Lleida City Centre & AVE Station, Catalonia, Spain',
    shortName: 'Lleida',
    category: 'city',
    country: 'ES'
  },

  // === SPAIN MAJOR CITIES ===
  madrid: {
    lat: 40.4168,
    lng: -3.7038,
    name: 'Madrid City Centre (Salamanca / Puerta del Sol), Spain',
    shortName: 'Madrid Centre',
    category: 'city',
    country: 'ES'
  },
  madrid_airport: {
    lat: 40.4983,
    lng: -3.5676,
    name: 'Adolfo Suárez Madrid-Barajas Airport (MAD), Spain',
    shortName: 'Madrid Airport (MAD)',
    category: 'airport',
    country: 'ES'
  },
  valencia: {
    lat: 39.4699,
    lng: -0.3763,
    name: 'Valencia City Centre & City of Arts and Sciences, Spain',
    shortName: 'Valencia',
    category: 'city',
    country: 'ES'
  },
  zaragoza: {
    lat: 41.6488,
    lng: -0.8891,
    name: 'Zaragoza City Centre & Delicias AVE Hub, Spain',
    shortName: 'Zaragoza',
    category: 'city',
    country: 'ES'
  },
  seville: {
    lat: 37.3891,
    lng: -5.9845,
    name: 'Seville Historic Centre & Santa Justa, Andalusia, Spain',
    shortName: 'Seville',
    category: 'city',
    country: 'ES'
  },
  malaga: {
    lat: 36.7213,
    lng: -4.4214,
    name: 'Málaga City Centre & Costa del Sol Airport (AGP), Spain',
    shortName: 'Málaga (Costa del Sol)',
    category: 'coastal',
    country: 'ES'
  },
  marbella: {
    lat: 36.5099,
    lng: -4.8863,
    name: 'Marbella Golden Mile & Puerto Banús, Spain',
    shortName: 'Marbella / Puerto Banús',
    category: 'coastal',
    country: 'ES'
  },
  alicante: {
    lat: 38.3452,
    lng: -0.4815,
    name: 'Alicante City Centre & Costa Blanca Marina, Spain',
    shortName: 'Alicante',
    category: 'coastal',
    country: 'ES'
  },
  bilbao: {
    lat: 43.2630,
    lng: -2.9350,
    name: 'Bilbao City Centre & Guggenheim District, Basque Country, Spain',
    shortName: 'Bilbao',
    category: 'city',
    country: 'ES'
  },
  san_sebastian: {
    lat: 43.3183,
    lng: -1.9812,
    name: 'San Sebastián (Donostia) - La Concha Bay, Spain',
    shortName: 'San Sebastián',
    category: 'coastal',
    country: 'ES'
  },
  granada: {
    lat: 37.1773,
    lng: -3.5986,
    name: 'Granada City Centre & Alhambra District, Spain',
    shortName: 'Granada',
    category: 'landmark',
    country: 'ES'
  },
  pamplona: {
    lat: 42.8125,
    lng: -1.6458,
    name: 'Pamplona City Centre, Navarre, Spain',
    shortName: 'Pamplona',
    category: 'city',
    country: 'ES'
  },
  figueres: {
    lat: 42.2665,
    lng: 2.9616,
    name: 'Figueres (Dalí Museum & AVE Station), Catalonia, Spain',
    shortName: 'Figueres',
    category: 'landmark',
    country: 'ES'
  },

  // === ANDORRA ===
  andorra_la_vella: {
    lat: 42.5063,
    lng: 1.5218,
    name: 'Andorra la Vella City Centre, Principality of Andorra',
    shortName: 'Andorra la Vella',
    category: 'mountain',
    country: 'AD'
  },
  escaldes_engordany: {
    lat: 42.5089,
    lng: 1.5390,
    name: 'Escaldes-Engordany (Caldea Spa & Shopping Mile), Andorra',
    shortName: 'Escaldes-Engordany',
    category: 'mountain',
    country: 'AD'
  },
  pas_de_la_casa: {
    lat: 42.5427,
    lng: 1.7336,
    name: 'Pas de la Casa (Grandvalira Ski Resort & French Border), Andorra',
    shortName: 'Pas de la Casa',
    category: 'mountain',
    country: 'AD'
  },
  soldeu: {
    lat: 42.5767,
    lng: 1.6672,
    name: 'Soldeu & El Tarter (Grandvalira Luxury Chalets), Andorra',
    shortName: 'Soldeu (Grandvalira)',
    category: 'mountain',
    country: 'AD'
  },
  ordino: {
    lat: 42.5562,
    lng: 1.5332,
    name: 'Ordino & Vallnord Ski Valley, Principality of Andorra',
    shortName: 'Ordino (Vallnord)',
    category: 'mountain',
    country: 'AD'
  },

  // === FRANCE ===
  perpignan: {
    lat: 42.6887,
    lng: 2.8948,
    name: 'Perpignan City Centre & TGV Station, Occitanie, France',
    shortName: 'Perpignan',
    category: 'city',
    country: 'FR'
  },
  carcassonne: {
    lat: 43.2130,
    lng: 2.3491,
    name: 'Carcassonne Medieval Citadel & Airport (CCF), France',
    shortName: 'Carcassonne',
    category: 'landmark',
    country: 'FR'
  },
  toulouse: {
    lat: 43.6047,
    lng: 1.4442,
    name: 'Toulouse City Centre & Blagnac Airport (TLS), France',
    shortName: 'Toulouse',
    category: 'city',
    country: 'FR'
  },
  montpellier: {
    lat: 43.6108,
    lng: 3.8767,
    name: 'Montpellier Place de la Comédie & Airport (MPL), France',
    shortName: 'Montpellier',
    category: 'city',
    country: 'FR'
  },
  marseille: {
    lat: 43.2965,
    lng: 5.3698,
    name: 'Marseille Vieux-Port & Provence Airport (MRS), France',
    shortName: 'Marseille',
    category: 'harbor',
    country: 'FR'
  },
  lyon: {
    lat: 45.7640,
    lng: 4.8357,
    name: 'Lyon Presqu’île & Saint-Exupéry Airport (LYS), France',
    shortName: 'Lyon',
    category: 'city',
    country: 'FR'
  },
  nice: {
    lat: 43.7102,
    lng: 7.2620,
    name: 'Nice Promenade des Anglais & Côte d’Azur Airport (NCE), France',
    shortName: 'Nice (Côte d’Azur)',
    category: 'coastal',
    country: 'FR'
  },
  cannes: {
    lat: 43.5528,
    lng: 7.0174,
    name: 'Cannes La Croisette & Palais des Festivals, France',
    shortName: 'Cannes',
    category: 'coastal',
    country: 'FR'
  },
  bordeaux: {
    lat: 44.8378,
    lng: -0.5792,
    name: 'Bordeaux City Centre & Wine District, France',
    shortName: 'Bordeaux',
    category: 'city',
    country: 'FR'
  },
  biarritz: {
    lat: 43.4832,
    lng: -1.5586,
    name: 'Biarritz Grande Plage & Pays Basque Airport (BIQ), France',
    shortName: 'Biarritz',
    category: 'coastal',
    country: 'FR'
  },
  paris: {
    lat: 48.8566,
    lng: 2.3522,
    name: 'Paris Central (Champs-Élysées / 8th Arrondissement), France',
    shortName: 'Paris Centre',
    category: 'city',
    country: 'FR'
  },
  paris_cdg: {
    lat: 49.0097,
    lng: 2.5479,
    name: 'Paris Charles de Gaulle Airport (CDG), France',
    shortName: 'Paris CDG Airport',
    category: 'airport',
    country: 'FR'
  }
};

export const FIXED_BARCELONA_ROUTES: FixedRoute[] = [
  // === BARCELONA & CATALONIA ===
  {
    id: 'bcn-passeig',
    name: 'BCN Airport T1/T2 ⇄ Passeig de Gràcia / Eixample Centre',
    from: BARCELONA_COORDINATES.bcn_t1.name,
    to: BARCELONA_COORDINATES.mandarin_oriental.name,
    fromCoords: { lat: 41.2882, lng: 2.0722 },
    toCoords: { lat: 41.3916, lng: 2.1649 },
    kilometers: 16.5,
    estimatedMinutes: 25,
    zone: 'Barcelona City',
    country: 'ES'
  },
  {
    id: 'bcn-wela',
    name: 'BCN Airport ⇄ W Barcelona (Hotel Vela) / Port Vell',
    from: BARCELONA_COORDINATES.bcn_t1.name,
    to: BARCELONA_COORDINATES.w_barcelona.name,
    fromCoords: { lat: 41.2882, lng: 2.0722 },
    toCoords: { lat: 41.3688, lng: 2.1901 },
    kilometers: 17.8,
    estimatedMinutes: 22,
    zone: 'Port & Beach',
    country: 'ES'
  },
  {
    id: 'bcn-sagrada',
    name: 'BCN Airport T1/T2 ⇄ Sagrada Família & Eixample Monumental',
    from: BARCELONA_COORDINATES.bcn_t1.name,
    to: BARCELONA_COORDINATES.sagrada_familia.name,
    fromCoords: { lat: 41.2882, lng: 2.0722 },
    toCoords: { lat: 41.4036, lng: 2.1744 },
    kilometers: 18.2,
    estimatedMinutes: 28,
    zone: 'Barcelona Landmark',
    country: 'ES'
  },
  {
    id: 'bcn-parkguell',
    name: 'BCN Airport / City Centre ⇄ Park Güell & Gràcia Heights',
    from: BARCELONA_COORDINATES.bcn_t1.name,
    to: BARCELONA_COORDINATES.park_guell.name,
    fromCoords: { lat: 41.2882, lng: 2.0722 },
    toCoords: { lat: 41.4145, lng: 2.1527 },
    kilometers: 21.4,
    estimatedMinutes: 32,
    zone: 'Barcelona Heritage',
    country: 'ES'
  },
  {
    id: 'centre-barceloneta',
    name: 'Passeig de Gràcia / City Centre ⇄ Barceloneta Beachfront',
    from: BARCELONA_COORDINATES.mandarin_oriental.name,
    to: BARCELONA_COORDINATES.barceloneta_beach.name,
    fromCoords: { lat: 41.3916, lng: 2.1649 },
    toCoords: { lat: 41.3784, lng: 2.1896 },
    kilometers: 5.6,
    estimatedMinutes: 14,
    zone: 'Beach & Coastal',
    country: 'ES'
  },
  {
    id: 'bcn-cruises',
    name: 'BCN Airport ⇄ Port de Barcelona Cruise Terminal',
    from: BARCELONA_COORDINATES.bcn_t1.name,
    to: BARCELONA_COORDINATES.port_cruises.name,
    fromCoords: { lat: 41.2882, lng: 2.0722 },
    toCoords: { lat: 41.3621, lng: 2.1764 },
    kilometers: 14.2,
    estimatedMinutes: 18,
    zone: 'Port Cruise Transfer',
    country: 'ES'
  },
  {
    id: 'bcn-sitges',
    name: 'Barcelona Centre / BCN Airport ⇄ Sitges Coastal Enclave',
    from: BARCELONA_COORDINATES.bcn_t1.name,
    to: BARCELONA_COORDINATES.sitges.name,
    fromCoords: { lat: 41.2882, lng: 2.0722 },
    toCoords: { lat: 41.2372, lng: 1.8059 },
    kilometers: 32.5,
    estimatedMinutes: 30,
    zone: 'Costa del Garraf',
    country: 'ES'
  },
  {
    id: 'bcn-montserrat',
    name: 'Barcelona ⇄ Montserrat Mountain Sanctuary Tour',
    from: BARCELONA_COORDINATES.mandarin_oriental.name,
    to: BARCELONA_COORDINATES.montserrat.name,
    fromCoords: { lat: 41.3916, lng: 2.1649 },
    toCoords: { lat: 41.5932, lng: 1.8375 },
    kilometers: 58.0,
    estimatedMinutes: 55,
    zone: 'Catalonia Highlands',
    country: 'ES'
  },
  {
    id: 'bcn-costa-brava',
    name: 'Barcelona ⇄ Costa Brava (Lloret / Tossa de Mar)',
    from: BARCELONA_COORDINATES.bcn_t1.name,
    to: BARCELONA_COORDINATES.costa_brava.name,
    fromCoords: { lat: 41.2882, lng: 2.0722 },
    toCoords: { lat: 41.6999, lng: 2.8456 },
    kilometers: 86.0,
    estimatedMinutes: 75,
    zone: 'Costa Brava VIP',
    country: 'ES'
  },

  // === ANDORRA CROSS-BORDER ROUTES ===
  {
    id: 'bcn-andorra',
    name: 'Barcelona / BCN Airport ⇄ Andorra la Vella (Principality of Andorra)',
    from: BARCELONA_COORDINATES.bcn_t1.name,
    to: BARCELONA_COORDINATES.andorra_la_vella.name,
    fromCoords: { lat: 41.2882, lng: 2.0722 },
    toCoords: { lat: 42.5063, lng: 1.5218 },
    kilometers: 202.0,
    estimatedMinutes: 175,
    zone: 'Andorra Cross-Border',
    country: 'AD',
    crossBorder: true
  },
  {
    id: 'bcn-pas-de-la-casa',
    name: 'Barcelona ⇄ Pas de la Casa & Grandvalira Ski Resort (Andorra)',
    from: BARCELONA_COORDINATES.bcn_t1.name,
    to: BARCELONA_COORDINATES.pas_de_la_casa.name,
    fromCoords: { lat: 41.2882, lng: 2.0722 },
    toCoords: { lat: 42.5427, lng: 1.7336 },
    kilometers: 196.0,
    estimatedMinutes: 170,
    zone: 'Andorra Ski Transfer',
    country: 'AD',
    crossBorder: true
  },

  // === FRANCE CROSS-BORDER ROUTES ===
  {
    id: 'bcn-perpignan',
    name: 'Barcelona / BCN Airport ⇄ Perpignan (Occitanie, France)',
    from: BARCELONA_COORDINATES.bcn_t1.name,
    to: BARCELONA_COORDINATES.perpignan.name,
    fromCoords: { lat: 41.2882, lng: 2.0722 },
    toCoords: { lat: 42.6887, lng: 2.8948 },
    kilometers: 195.0,
    estimatedMinutes: 135,
    zone: 'France Cross-Border',
    country: 'FR',
    crossBorder: true
  },
  {
    id: 'bcn-montpellier',
    name: 'Barcelona ⇄ Montpellier (South of France)',
    from: BARCELONA_COORDINATES.bcn_t1.name,
    to: BARCELONA_COORDINATES.montpellier.name,
    fromCoords: { lat: 41.2882, lng: 2.0722 },
    toCoords: { lat: 43.6108, lng: 3.8767 },
    kilometers: 348.0,
    estimatedMinutes: 220,
    zone: 'France Cross-Border',
    country: 'FR',
    crossBorder: true
  },
  {
    id: 'bcn-toulouse',
    name: 'Barcelona ⇄ Toulouse / Blagnac Airport (France)',
    from: BARCELONA_COORDINATES.bcn_t1.name,
    to: BARCELONA_COORDINATES.toulouse.name,
    fromCoords: { lat: 41.2882, lng: 2.0722 },
    toCoords: { lat: 43.6047, lng: 1.4442 },
    kilometers: 395.0,
    estimatedMinutes: 245,
    zone: 'France Cross-Border',
    country: 'FR',
    crossBorder: true
  },
  {
    id: 'bcn-nice',
    name: 'Barcelona ⇄ Nice / Côte d’Azur & Cannes (France)',
    from: BARCELONA_COORDINATES.bcn_t1.name,
    to: BARCELONA_COORDINATES.nice.name,
    fromCoords: { lat: 41.2882, lng: 2.0722 },
    toCoords: { lat: 43.7102, lng: 7.2620 },
    kilometers: 665.0,
    estimatedMinutes: 405,
    zone: 'French Riviera VIP',
    country: 'FR',
    crossBorder: true
  },
  {
    id: 'bcn-paris',
    name: 'Barcelona ⇄ Paris Central / CDG Airport (France)',
    from: BARCELONA_COORDINATES.mandarin_oriental.name,
    to: BARCELONA_COORDINATES.paris.name,
    fromCoords: { lat: 41.3916, lng: 2.1649 },
    toCoords: { lat: 48.8566, lng: 2.3522 },
    kilometers: 1035.0,
    estimatedMinutes: 610,
    zone: 'France Long-Haul',
    country: 'FR',
    crossBorder: true
  },

  // === SPAIN INTERCITY ROUTES ===
  {
    id: 'bcn-zaragoza',
    name: 'Barcelona ⇄ Zaragoza (Aragon, Spain)',
    from: BARCELONA_COORDINATES.bcn_t1.name,
    to: BARCELONA_COORDINATES.zaragoza.name,
    fromCoords: { lat: 41.2882, lng: 2.0722 },
    toCoords: { lat: 41.6488, lng: -0.8891 },
    kilometers: 310.0,
    estimatedMinutes: 195,
    zone: 'Spain Intercity',
    country: 'ES'
  },
  {
    id: 'bcn-valencia',
    name: 'Barcelona ⇄ Valencia (Levante Coast, Spain)',
    from: BARCELONA_COORDINATES.bcn_t1.name,
    to: BARCELONA_COORDINATES.valencia.name,
    fromCoords: { lat: 41.2882, lng: 2.0722 },
    toCoords: { lat: 39.4699, lng: -0.3763 },
    kilometers: 350.0,
    estimatedMinutes: 225,
    zone: 'Spain Intercity',
    country: 'ES'
  },
  {
    id: 'bcn-bilbao',
    name: 'Barcelona ⇄ Bilbao / San Sebastián (Basque Country)',
    from: BARCELONA_COORDINATES.mandarin_oriental.name,
    to: BARCELONA_COORDINATES.bilbao.name,
    fromCoords: { lat: 41.3916, lng: 2.1649 },
    toCoords: { lat: 43.2630, lng: -2.9350 },
    kilometers: 610.0,
    estimatedMinutes: 370,
    zone: 'Spain Intercity',
    country: 'ES'
  },
  {
    id: 'bcn-madrid',
    name: 'Barcelona ⇄ Madrid City Centre / Barajas Airport (MAD)',
    from: BARCELONA_COORDINATES.mandarin_oriental.name,
    to: BARCELONA_COORDINATES.madrid.name,
    fromCoords: { lat: 41.3916, lng: 2.1649 },
    toCoords: { lat: 40.4168, lng: -3.7038 },
    kilometers: 620.0,
    estimatedMinutes: 375,
    zone: 'Spain Capital Transfer',
    country: 'ES'
  }
];

export const BARCELONA_POPULAR_PRESETS = Object.values(BARCELONA_COORDINATES);
export const ALL_SERVICE_DESTINATIONS = BARCELONA_POPULAR_PRESETS;
