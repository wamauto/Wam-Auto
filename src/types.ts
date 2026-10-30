export type PageView = 'home' | 'about' | 'services' | 'entretien' | 'contact' | 'cgu' | 'rgpd' | '404';

export type ServiceTierId = 'express' | 'complet' | 'premium' | 'entretien-complet' | 'autre';

export type MotorType = 'all' | 'thermique' | 'hybride' | 'electrique';

export interface ServiceTier {
  id: ServiceTierId;
  name: string;
  tagline: string;
  price: number;
  duration: string;
  popular?: boolean;
  targetAudience: string;
  description: string;
  features: string[];
  pointsOfControl: string[];
}

export type MaintenanceCategory = 
  | 'electronique' 
  | 'vidange_filtres' 
  | 'freinage' 
  | 'electrique' 
  | 'moteur' 
  | 'autre';

export interface MaintenanceServiceItem {
  id: string;
  name: string;
  price: number | 'devis';
  unit?: string;
  hasAsterisk?: boolean;
  category: MaintenanceCategory;
  categoryLabel: string;
  description?: string;
  badge?: string;
}

export interface ContactFormData {
  fullName: string;
  phone: string;
  email: string;
  serviceId: ServiceTierId;
  motorType: 'thermique' | 'hybride' | 'electrique';
  vehicleBrandModel: string;
  vehiclePlateOrVin: string;
  vehicleYear: string;
  vehicleMileage: string;
  cityPostalCode: string;
  preferredDate: string;
  preferredTimeSlot: string;
  symptoms: string;
  customRequest?: string;
  message?: string;
  selectedMaintenanceItems?: string[];
}
