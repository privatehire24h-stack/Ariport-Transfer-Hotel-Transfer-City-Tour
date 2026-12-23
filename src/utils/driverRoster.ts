import { DriverApplication } from '../types';
import { DRIVER_APPS_STORAGE_KEY } from '../components/DriverSignupPage';

export interface RosterDriver {
  id: string;
  name: string;
  phone: string;
  vehicleLabel: string;
  plate: string;
  city: string;
  status: 'Approved' | 'Pending';
  isDefault?: boolean;
  rating: number;
}

export const DEFAULT_DRIVER: RosterDriver = {
  id: 'default-jordi',
  name: 'Jordi Soler',
  phone: '+34 662 524 244',
  vehicleLabel: 'Mercedes-Benz E-Class',
  plate: '7824 MLX (Barcelona)',
  city: 'Barcelona',
  status: 'Approved',
  isDefault: true,
  rating: 4.99
};

export function loadDriverApplications(): DriverApplication[] {
  try {
    const raw = localStorage.getItem(DRIVER_APPS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return [];
}

export function buildDriverRoster(apps: DriverApplication[]): RosterDriver[] {
  return [
    DEFAULT_DRIVER,
    ...apps.map((app) => ({
      id: app.id,
      name: app.fullName,
      phone: `${app.countryCode ? app.countryCode + ' ' : ''}${app.phone}`.trim(),
      vehicleLabel: app.vehicleMakeModel || app.vehicleClass,
      plate: `${app.licensePlate} (${app.baseCity})`,
      city: app.baseCity,
      status: app.status === 'Approved' ? ('Approved' as const) : ('Pending' as const),
      rating: 5.0
    }))
  ];
}
