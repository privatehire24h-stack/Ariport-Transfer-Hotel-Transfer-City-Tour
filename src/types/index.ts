export type RideType = 'distance' | 'hourly' | 'flat';

export type AppViewMode = 'rider' | 'driver' | 'driver_signup';
export type DeviceViewMode = 'desktop' | 'mobile';

export interface GeoCoordinate {
  lat: number;
  lng: number;
  name: string;
  shortName: string;
  category: 'airport' | 'hotel' | 'harbor' | 'landmark' | 'coastal' | 'city' | 'mountain';
  country?: 'ES' | 'AD' | 'FR';
}

export interface VehicleHighlight {
  title: string;
  description: string;
}

export interface Vehicle {
  id: string;
  name: string;
  modelsLabel?: string; // e.g. "Tesla Model Y / Model 3 or Lexus ES 300h"
  category: 'Economy' | 'Business' | 'Group' | 'Executive' | 'Group MPV' | 'First Class VIP' | 'Executive SUV' | 'Ultra Luxury';
  subtitle: string;
  image: string;
  gallery: {
    url: string;
    caption: string;
    type: 'exterior' | 'interior' | 'lounge' | 'trunk';
  }[];
  passengers: number;
  luggage: number;
  doors: number;
  transmission: string;
  drivetrain: string;
  features: string[];
  baseRate: number; // in EUR
  perMile: number; // in EUR per km
  perHour: number; // in EUR
  flatRates: Record<string, number>;
  flatReturnRates?: Record<string, number>;
  popularTag?: string;
  specs: {
    engine: string;
    interior: string;
    trunkVolume: string;
    wifi: boolean;
    water: boolean;
    climateZones: number;
    soundSystem: string;
  };
  highlights: VehicleHighlight[];
}

export interface FixedRoute {
  id: string;
  name: string;
  from: string;
  to: string;
  fromCoords: { lat: number; lng: number };
  toCoords: { lat: number; lng: number };
  kilometers: number;
  estimatedMinutes: number;
  zone: string;
  country?: 'ES' | 'AD' | 'FR';
  crossBorder?: boolean;
}

export interface ExtraService {
  id: string;
  title: string;
  description: string;
  price: number;
  iconName: string;
  category: 'concierge' | 'refreshments' | 'security' | 'family';
  maxAllowed: number;
}

export interface PassengerInfo {
  title: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  countryCode: string;
  flightNumber: string;
  airline: string;
  nameSignText: string;
  specialInstructions: string;
  paymentMethod: 'card' | 'apple_pay' | 'corporate' | 'cash';
}

export interface PriceBreakdown {
  baseRate: number;
  tripFare: number;
  outsideCitySurcharge?: number;
  extrasTotal: number;
  tollsAndPermits: number;
  subtotal: number;
  discount: number;
  vatTax: number;
  gratuity: number;
  total: number;
}

export interface DispatchChannelStatus {
  sent: boolean;
  target: string;
  reason?: string;
}

export interface DispatchStatus {
  state: 'sending' | 'sent' | 'partial' | 'manual_required';
  dispatchedAt?: string;
  messageText: string;
  whatsapp: DispatchChannelStatus;
  email: DispatchChannelStatus;
}

export interface BookingState {
  currentStep: number;
  rideType: RideType;
  pickup: string;
  dropoff: string;
  pickupCoords: { lat: number; lng: number };
  dropoffCoords: { lat: number; lng: number };
  intermediateStops: { address: string; coords?: { lat: number; lng: number } }[];
  isRoundTrip: boolean;
  returnDate: string;
  returnTime: string;
  hours: number;
  flatRouteId: string;
  date: string;
  time: string;
  passengers: number;
  luggage: number;
  selectedVehicleId: string;
  selectedExtras: Record<string, number>; // extraId -> quantity
  contact: PassengerInfo;
  gratuityPercent: number;
  promoCode: string;
  promoDiscount: number;
  termsAccepted: boolean;
  bookingReference?: string;
  createdAt?: string;
  dispatchStatus?: DispatchStatus;
}

export interface SavedBooking {
  id: string;
  createdAt: string;
  bookingState: BookingState;
  priceBreakdown: PriceBreakdown;
  status: 'Confirmed' | 'Chauffeur En Route' | 'At Terminal' | 'In Transit' | 'Completed';
  driver: {
    name: string;
    vehiclePlate: string;
    phone: string;
    rating: number;
    avatar: string;
  };
}

export interface DriverShiftStats {
  todayEarnings: number;
  tripsCompleted: number;
  rating: number;
  hoursOnline: number;
  gratuitiesEarned: number;
}

export interface DriverApplication {
  id: string;
  submittedAt: string;
  fullName: string;
  email: string;
  countryCode: string;
  phone: string;
  baseCity: string;
  serviceRegions: string[];
  languages: string[];
  yearsExperience: number;
  vehicleClass: 'Economy (Tesla / Lexus)' | 'Business (Mercedes-Benz E-Class)' | 'Group (Mercedes-Benz V-Class)';
  vehicleMakeModel: string;
  vehicleYear: number;
  vehicleColor: string;
  licensePlate: string;
  vtcLicenseNumber: string;
  licenseRegion: 'Spain' | 'Andorra' | 'France';
  availability: 'Full-time' | 'Part-time' | 'Weekends & Evenings' | 'Airport Transfers Only';
  notes: string;
  insuranceConfirmed: boolean;
  termsAccepted: boolean;
  status: 'Pending' | 'Approved' | 'Submitted';
  dispatchStatus?: DispatchStatus;
}
