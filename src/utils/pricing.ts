import { BookingState, PriceBreakdown, Vehicle } from '../types';
import { LUXURY_FLEET } from '../data/fleet';
import { LUXURY_EXTRAS } from '../data/extras';
import { FIXED_BARCELONA_ROUTES } from '../data/routes';

export interface RouteCorridorInfo {
  region:
    | 'Barcelona Metro'
    | 'Catalonia Regional'
    | 'Spain Intercity'
    | 'Andorra Cross-Border'
    | 'France Cross-Border';
  isCrossBorder: boolean;
  tollsEur: number;
  note: string;
}

const ANDORRA_KEYWORDS = [
  'andorra',
  'la vella',
  'escaldes',
  'pas de la casa',
  'soldeu',
  'grandvalira',
  'ordino',
  'vallnord',
  'encamp',
  'canillo',
  'massana'
];

const FRANCE_KEYWORDS = [
  'france',
  'perpignan',
  'toulouse',
  'montpellier',
  'marseille',
  'lyon',
  'nice',
  'cannes',
  'monaco',
  'paris',
  'bordeaux',
  'biarritz',
  'carcassonne',
  'narbonne',
  'avignon',
  'nimes',
  'nîmes',
  'beziers',
  'béziers',
  'lille',
  'strasbourg',
  'aix-en-provence',
  'saint-tropez',
  'occitanie',
  'provence'
];

function isInAndorra(lat?: number, lng?: number, label = ''): boolean {
  const lower = label.toLowerCase();
  if (ANDORRA_KEYWORDS.some((k) => lower.includes(k))) return true;
  if (typeof lat === 'number' && typeof lng === 'number') {
    return lat >= 42.42 && lat <= 42.66 && lng >= 1.40 && lng <= 1.79;
  }
  return false;
}

export function isInBarcelonaMetro(lat?: number, lng?: number, label = ''): boolean {
  const lower = label.toLowerCase();
  if (
    lower.includes('barcelona') ||
    lower.includes('bcn') ||
    lower.includes('el prat') ||
    lower.includes('passeig de gràcia') ||
    lower.includes('passeig de gracia') ||
    lower.includes('sagrada') ||
    lower.includes('park güell') ||
    lower.includes('park guell') ||
    lower.includes('barceloneta') ||
    lower.includes('mandarin oriental') ||
    lower.includes('hotel arts') ||
    lower.includes('w barcelona') ||
    lower.includes('hotel vela') ||
    lower.includes('el palace') ||
    lower.includes('port de barcelona') ||
    lower.includes('camp nou')
  ) {
    return true;
  }
  if (typeof lat === 'number' && typeof lng === 'number') {
    return lat >= 41.22 && lat <= 41.52 && lng >= 1.92 && lng <= 2.28;
  }
  return false;
}

export function isBarcelonaAndorraPackage(state: BookingState): boolean {
  if (
    state.rideType === 'flat' &&
    (state.flatRouteId === 'bcn-andorra' || state.flatRouteId === 'bcn-pas-de-la-casa')
  ) {
    return true;
  }
  if (state.rideType === 'distance' && (!state.intermediateStops || state.intermediateStops.length === 0)) {
    const pickupIsAndorra = isInAndorra(state.pickupCoords?.lat, state.pickupCoords?.lng, state.pickup || '');
    const dropoffIsAndorra = isInAndorra(state.dropoffCoords?.lat, state.dropoffCoords?.lng, state.dropoff || '');
    const pickupIsBcn = isInBarcelonaMetro(state.pickupCoords?.lat, state.pickupCoords?.lng, state.pickup || '');
    const dropoffIsBcn = isInBarcelonaMetro(state.dropoffCoords?.lat, state.dropoffCoords?.lng, state.dropoff || '');
    return (pickupIsBcn && dropoffIsAndorra) || (pickupIsAndorra && dropoffIsBcn);
  }
  return false;
}

function isInFrance(lat?: number, lng?: number, label = ''): boolean {
  const lower = label.toLowerCase();
  if (FRANCE_KEYWORDS.some((k) => lower.includes(k))) return true;
  if (
    (lower.includes('spain') || lower.includes('españa') || lower.includes('espana')) &&
    !lower.includes('france')
  ) {
    return false;
  }
  if (typeof lat === 'number' && typeof lng === 'number') {
    // Exclude Andorra box first
    if (lat >= 42.42 && lat <= 42.66 && lng >= 1.40 && lng <= 1.79) return false;
    // Northern Spain Atlantic coast (west of Hendaye / Irún at lng -1.78) extends past lat 43.7
    if (lng < -1.78) {
      return lat >= 46.0 && lat <= 51.1 && lng >= -4.8;
    }
    // Rough mainland France north of the eastern/central Pyrenees border
    return (
      lat <= 51.1 &&
      lng <= 8.3 &&
      (lat > 43.42 || (lng > 1.78 && lat > 42.45))
    );
  }
  return false;
}

// Haversine formula with realistic road factor for city, Pyrenees/Andorra, and intercity highways
export function calculateHaversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const directDistance = R * c;

  // Dynamic road multiplier: tighter curves in cities & mountain passes, straighter on intercity motorways
  let roadFactor = 1.32;
  if (directDistance > 250) {
    roadFactor = 1.21; // AP-7 / A-2 / A-9 highways
  } else if (directDistance > 80) {
    roadFactor = 1.27; // Regional & Pyrenees highways
  }

  return Math.round(directDistance * roadFactor * 10) / 10;
}

export function detectRouteCorridor(state: BookingState): RouteCorridorInfo {
  const pickupLabel = state.pickup || '';
  const dropoffLabel = state.dropoff || '';
  const km = calculateEstimatedKilometers(state);

  const andorraRoute =
    isInAndorra(state.pickupCoords?.lat, state.pickupCoords?.lng, pickupLabel) ||
    isInAndorra(state.dropoffCoords?.lat, state.dropoffCoords?.lng, dropoffLabel) ||
    (state.rideType === 'flat' && (state.flatRouteId === 'bcn-andorra' || state.flatRouteId === 'bcn-pas-de-la-casa'));

  if (andorraRoute) {
    const isFixedAndorraPackage = isBarcelonaAndorraPackage(state);
    return {
      region: 'Andorra Cross-Border',
      isCrossBorder: true,
      tollsEur: isFixedAndorraPackage ? 0 : 22,
      note: isFixedAndorraPackage
        ? 'Fixed Andorra tour package — C-16 Tunnel del Cadí toll & border permit included.'
        : 'Includes C-16 Tunnel del Cadí mountain toll & Andorra border permit.'
    };
  }

  const franceRoute =
    isInFrance(state.pickupCoords?.lat, state.pickupCoords?.lng, pickupLabel) ||
    isInFrance(state.dropoffCoords?.lat, state.dropoffCoords?.lng, dropoffLabel) ||
    (state.rideType === 'flat' &&
      ['bcn-perpignan', 'bcn-montpellier', 'bcn-toulouse', 'bcn-nice', 'bcn-paris'].includes(state.flatRouteId));

  if (franceRoute) {
    const peage = Math.max(18, Math.min(85, Math.round(km * 0.07)));
    return {
      region: 'France Cross-Border',
      isCrossBorder: true,
      tollsEur: peage,
      note: 'Includes AP-7 / French A9 motorway péage & cross-border insurance.'
    };
  }

  if (km > 120) {
    const motorwayTolls = Math.max(10, Math.min(45, Math.round(km * 0.04)));
    return {
      region: 'Spain Intercity',
      isCrossBorder: false,
      tollsEur: motorwayTolls,
      note: 'Includes Spanish intercity motorway tolls.'
    };
  }

  if (km > 35) {
    return {
      region: 'Catalonia Regional',
      isCrossBorder: false,
      tollsEur: 8,
      note: 'Includes regional highway tolls.'
    };
  }

  return {
    region: 'Barcelona Metro',
    isCrossBorder: false,
    tollsEur: 0,
    note: 'City & airport permits included in base fare.'
  };
}

export function estimateDriveMinutes(state: BookingState, km?: number): number {
  if (state.rideType === 'flat') {
    const route = FIXED_BARCELONA_ROUTES.find((r) => r.id === state.flatRouteId);
    if (route) return state.isRoundTrip ? route.estimatedMinutes * 2 : route.estimatedMinutes;
  }
  if (state.rideType === 'hourly') {
    return Math.min(8, Math.max(1, state.hours)) * 60;
  }

  const distance = km ?? calculateEstimatedKilometers(state);
  const corridor = detectRouteCorridor(state);

  if (distance <= 20) {
    // Urban Barcelona speed (~30 km/h average + boarding buffer)
    return Math.max(14, Math.round(distance * 1.9 + 4));
  }
  if (corridor.region === 'Andorra Cross-Border') {
    // Pyrenees mountain corridors (~68 km/h average + border buffer)
    return Math.round((distance / 68) * 60 + 15);
  }
  if (distance <= 100) {
    // Regional motorways (~72 km/h)
    return Math.round((distance / 72) * 60 + 8);
  }
  // Long-distance Spanish / French autoroutes (~98 km/h average + rest buffer)
  return Math.round((distance / 98) * 60 + 15);
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} mins`;
  }
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins === 0 ? `${hrs}h` : `${hrs}h ${mins}m`;
}

export function calculateEstimatedKilometers(state: BookingState): number {
  if (state.rideType === 'flat') {
    const route = FIXED_BARCELONA_ROUTES.find((r) => r.id === state.flatRouteId);
    if (route) return state.isRoundTrip ? route.kilometers * 2 : route.kilometers;
  }
  if (state.rideType === 'hourly') {
    return Math.min(40, Math.min(8, Math.max(1, state.hours)) * 10);
  }

  if (state.pickupCoords && state.dropoffCoords) {
    let km = calculateHaversineKm(
      state.pickupCoords.lat,
      state.pickupCoords.lng,
      state.dropoffCoords.lat,
      state.dropoffCoords.lng
    );

    km = Math.max(4.5, km);

    if (state.intermediateStops && state.intermediateStops.length > 0) {
      km += state.intermediateStops.length * 6.5;
    }

    if (state.isRoundTrip) {
      km *= 2;
    }

    return Math.round(km * 10) / 10;
  }

  // Fallback estimation by text matching if coords missing
  let fallbackKm = 17;
  const combined = `${state.pickup || ''} ${state.dropoff || ''}`.toLowerCase();

  if (combined.includes('paris')) fallbackKm = 1035;
  else if (combined.includes('malaga') || combined.includes('málaga') || combined.includes('marbella')) fallbackKm = 995;
  else if (combined.includes('seville')) fallbackKm = 1005;
  else if (combined.includes('nice') || combined.includes('cannes')) fallbackKm = 665;
  else if (combined.includes('madrid')) fallbackKm = 620;
  else if (combined.includes('bilbao') || combined.includes('san sebastian') || combined.includes('san sebastián')) fallbackKm = 610;
  else if (combined.includes('lyon')) fallbackKm = 640;
  else if (combined.includes('marseille')) fallbackKm = 505;
  else if (combined.includes('bordeaux')) fallbackKm = 645;
  else if (combined.includes('toulouse')) fallbackKm = 395;
  else if (combined.includes('valencia')) fallbackKm = 350;
  else if (combined.includes('montpellier')) fallbackKm = 348;
  else if (combined.includes('zaragoza')) fallbackKm = 310;
  else if (combined.includes('andorra')) fallbackKm = 202;
  else if (combined.includes('pas de la casa') || combined.includes('grandvalira')) fallbackKm = 196;
  else if (combined.includes('perpignan')) fallbackKm = 195;
  else if (combined.includes('girona')) fallbackKm = 98;
  else if (combined.includes('costa brava') || combined.includes('lloret')) fallbackKm = 86;
  else if (combined.includes('montserrat')) fallbackKm = 58;
  else if (combined.includes('sitges')) fallbackKm = 36;

  if (state.isRoundTrip) fallbackKm *= 2;
  return fallbackKm;
}

export function calculateEstimatedMiles(state: BookingState): number {
  const km = calculateEstimatedKilometers(state);
  return Math.round(km * 0.621371 * 10) / 10;
}

// Progressive marginal per-km fare beyond the 20 km city/airport base allowance
// Calibrated to European Blacklane / executive private chauffeur rates (no cliff drops)
function calculateExtraDistanceFare(oneWayKm: number, basePerKmRate: number): number {
  let remaining = Math.max(0, oneWayKm - 20);
  const bracket1 = Math.min(remaining, 130); // 20–150 km: 100%
  remaining -= bracket1;
  const bracket2 = Math.min(remaining, 250); // 150–400 km: 90%
  remaining -= bracket2;
  const bracket3 = remaining; // 400+ km: 78%

  const fare =
    bracket1 * basePerKmRate +
    bracket2 * (basePerKmRate * 0.90) +
    bracket3 * (basePerKmRate * 0.78);

  return Math.round(fare * 100) / 100;
}

export function computeBookingPrice(state: BookingState, overrideVehicle?: Vehicle): PriceBreakdown {
  const vehicle = overrideVehicle || LUXURY_FLEET.find((v) => v.id === state.selectedVehicleId) || LUXURY_FLEET[0];

  let baseRate = vehicle.baseRate;
  let tripFare = 0;
  let outsideCitySurcharge = 0;
  const corridor = detectRouteCorridor(state);
  const isFixedAndorra = isBarcelonaAndorraPackage(state);
  const pickupInBcn = isInBarcelonaMetro(
    state.pickupCoords?.lat,
    state.pickupCoords?.lng,
    state.pickup || ''
  );
  const dropoffInBcn = isInBarcelonaMetro(
    state.dropoffCoords?.lat,
    state.dropoffCoords?.lng,
    state.dropoff || ''
  );
  const isOutsideCity =
    corridor.region !== 'Barcelona Metro' ||
    (Boolean(state.pickup) && !pickupInBcn) ||
    (state.rideType !== 'hourly' && Boolean(state.dropoff) && !dropoffInBcn);

  if (state.rideType === 'distance') {
    if (isFixedAndorra) {
      baseRate = 0;
      const oneWayPkg = vehicle.flatRates['bcn-andorra'] ?? 480;
      const returnPkg = vehicle.flatReturnRates?.['bcn-andorra'] ?? Math.round(oneWayPkg * 1.85);
      tripFare = state.isRoundTrip ? returnPkg : oneWayPkg;
    } else {
      const oneWayKm = state.isRoundTrip
        ? calculateEstimatedKilometers(state) / 2
        : calculateEstimatedKilometers(state);
      // Base rate (€55 Economy, €75 Business, €90 Group) covers up to 20 km in Barcelona city/airport transfers
      tripFare = calculateExtraDistanceFare(oneWayKm, vehicle.perMile);
      if (state.isRoundTrip) {
        // 100% outbound + 90% return leg (10% discount on return)
        const oneWayTotal = baseRate + tripFare;
        baseRate = Math.round(oneWayTotal * 0.9 * 100) / 100;
        tripFare = Math.round(oneWayTotal * 1.0 * 100) / 100;
      }
      if (isOutsideCity) {
        outsideCitySurcharge = Math.round((baseRate + tripFare) * 0.20 * 100) / 100;
      }
    }
  } else if (state.rideType === 'hourly') {
    baseRate = 0;
    tripFare = state.hours * vehicle.perHour;
    if (isOutsideCity) {
      outsideCitySurcharge = Math.round(tripFare * 0.20 * 100) / 100;
    }
  } else if (state.rideType === 'flat') {
    baseRate = 0; // Fixed route prices already include dispatch
    const matchedFixed = vehicle.flatRates[state.flatRouteId];
    const matchedReturnFixed = vehicle.flatReturnRates?.[state.flatRouteId];
    if (typeof matchedFixed === 'number') {
      tripFare = state.isRoundTrip
        ? typeof matchedReturnFixed === 'number'
          ? matchedReturnFixed
          : Math.round(matchedFixed * 1.85)
        : matchedFixed;
    } else {
      const route = FIXED_BARCELONA_ROUTES.find((r) => r.id === state.flatRouteId);
      const km = route ? route.kilometers : 18;
      const oneWayCalc = Math.round(vehicle.baseRate + calculateExtraDistanceFare(km, vehicle.perMile));
      tripFare = state.isRoundTrip ? Math.round(oneWayCalc * 1.85) : oneWayCalc;
      if (isOutsideCity) {
        outsideCitySurcharge = Math.round(tripFare * 0.20 * 100) / 100;
      }
    }
  }

  let extrasTotal = 0;
  Object.entries(state.selectedExtras || {}).forEach(([extraId, qty]) => {
    if (qty > 0) {
      const item = LUXURY_EXTRAS.find((e) => e.id === extraId);
      if (item) {
        extrasTotal += item.price * qty;
      }
    }
  });

  const tollsAndPermits = corridor.tollsEur;

  const rawSubtotal = baseRate + tripFare + outsideCitySurcharge + extrasTotal + tollsAndPermits;

  let discount = 0;
  if (state.promoDiscount > 0) {
    discount = Math.min(rawSubtotal, state.promoDiscount);
  }

  const discountedSubtotal = Math.max(0, rawSubtotal - discount);
  // 21% Spanish IVA is already included in the stated total fare
  const vatTax = Math.round((discountedSubtotal * (21 / 121)) * 100) / 100;
  const gratuityRate = (state.gratuityPercent || 0) / 100;
  const gratuity = discountedSubtotal * gratuityRate;
  const total = discountedSubtotal + gratuity;

  return {
    baseRate,
    tripFare,
    outsideCitySurcharge,
    extrasTotal,
    tollsAndPermits,
    subtotal: rawSubtotal,
    discount,
    vatTax,
    gratuity,
    total
  };
}
