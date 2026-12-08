export type CityPageId =
  | 'city-roubaix'
  | 'city-tourcoing'
  | 'city-lille'
  | 'city-croix'
  | 'city-villeneuve-dascq'
  | 'city-wattrelos';

export type PageView =
  | 'home'
  | 'about'
  | 'services'
  | 'entretien'
  | 'outillage'
  | 'pieces'
  | 'contact'
  | 'cgu'
  | 'cgv'
  | 'rgpd'
  | 'commande-confirmee'
  | '404'
  | CityPageId;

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

export type ToolDomain =
  | 'Rangement & servantes'
  | 'Coffrets & outillage'
  | 'Levage & équipement d’atelier'
  | 'Pneumatique & compresseurs'
  | 'Électroportatif & consommables'
  | 'Batterie : chargeurs & boosters'
  | 'Éclairage'
  | 'Soudage'
  | 'Électricité & groupes électrogènes'
  | 'Chauffage d’atelier'
  | 'Nettoyage'
  | 'Fluides : vidange, gasoil, AdBlue'
  | 'Équipement véhicule'
  | 'EPI & vêtements de travail'
  | 'Signalisation & éclairage véhicule'
  | 'Jardin, hiver & extérieur'
  | 'Produits techniques & aérosols'
  | (string & {});

export interface ToolDocument {
  label: string;
  url: string;
}

export interface ToolProduct {
  id: string;
  sku: string;
  name: string;
  brand: string;
  productType: string;
  domain: ToolDomain;
  price: number;
  originalPrice?: number;
  inStock: boolean;
  stockLabel?: string;
  image?: string;
  images?: string[];
  imageFit?: 'cover' | 'contain';
  svgIconKey?: 'wrench' | 'scanner' | 'gauge' | 'brake' | 'battery' | 'jack';
  shortDesc: string;
  longDesc?: string;
  specs: string[];
  documents?: ToolDocument[];
  compatibility?: string;
  warranty?: string;
  weightKg?: number;
  weightNote?: string;
  componentWeightsKg?: number[];
  shippingRelayPrice?: number;
  shippingHomePrice?: number;
  shippingNote?: string;
  featured?: boolean;
  isPack?: boolean;
  moduleDetails?: { title: string; items: string[] }[];
  variants?: ToolProductVariant[];
  versionOptionLabel?: string;
  versionOptions?: { id: string; label: string; sublabel?: string }[];
  topOptions?: { id: string; label: string }[];
}

export interface ToolProductVariant {
  id: string;
  sku: string;
  versionId: string;
  versionLabel: string;
  topId?: string;
  topLabel?: string;
  price: number;
  weightKg?: number;
  warranty: string;
  image: string;
  images: string[];
  summary?: string;
  moduleDetails?: { title: string; items: string[] }[];
}

export interface ToolCartItem {
  product: ToolProduct;
  quantity: number;
}

export type ToolDeliveryMode = 'pickup' | 'relay' | 'home' | 'relay_cocolis' | 'home_cocolis';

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
