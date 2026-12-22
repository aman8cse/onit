export type UserRole = 'customer' | 'client' | 'oem' | 'provider' | 'admin';

export type BookingStatus =
  | 'pending'
  | 'assigned'
  | 'accepted'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface ServiceCategory {
  id: string;
  slug: string;
  name: string;
  shortDesc: string;
  description: string;
  icon: string;
  imageUrl: string;
  startingPrice: number;
  avgSlaMinutes: number;
  rating: number;
  completedJobs: number;
  requiresProductDetails: boolean;
  subServices: string[];
  popularBrands: string[];
  active: boolean;
  includedHighlights: string[];
}

export interface Technician {
  id: string;
  name: string;
  skillCategories: string[]; // service slugs
  primarySkill: string;
  rating: number;
  totalJobs: number;
  experienceYears: number;
  pinCodes: string[];
  availability: 'available' | 'busy' | 'offline';
  verified: boolean;
  kycStatus: 'verified' | 'pending' | 'rejected';
  badge: string;
  earningsTotal: number;
  monthlyEarnings: number;
  phoneMasked: string; // Never exposed publicly on PIN search
  avatarInitials: string;
}

export interface PinCodeArea {
  pinCode: string;
  city: string;
  locality: string;
  state: string;
  active: boolean;
  surgeMultiplier: number;
}

export interface PinSearchResult {
  pinCode: string;
  area: PinCodeArea | null;
  serviceable: boolean;
  technicianCount: number;
  availableCategories: ServiceCategory[];
  technicians: Array<
    Pick<
      Technician,
      | 'id'
      | 'name'
      | 'primarySkill'
      | 'skillCategories'
      | 'rating'
      | 'totalJobs'
      | 'experienceYears'
      | 'availability'
      | 'verified'
      | 'badge'
      | 'avatarInitials'
    >
  >;
  meta: {
    fetchedAt: string;
    latencyMs: number;
  };
}

export interface Booking {
  id: string;
  ticketId: string;
  source: 'customer' | 'client' | 'oem' | 'qr' | 'chatbot';
  customerName: string;
  mobile: string;
  pinCode: string;
  address: string;
  serviceSlug: string;
  serviceName: string;
  serviceRequired: string;
  productDetails?: string;
  brandName?: string;
  problemDescription: string;
  preferredDate: string;
  preferredTime: string;
  imagePreview?: string;
  status: BookingStatus;
  technicianId?: string;
  technicianName?: string;
  completionOtp: string;
  estimatedAmount: number;
  warrantyType?: 'warranty' | 'non_warranty' | 'amc';
  partsUsed?: string;
  tatHours?: number;
  companyName?: string;
  siteName?: string;
  beforeImage?: string;
  afterImage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  customerName: string;
  rating: number;
  message: string;
  date: string;
  serviceSlug: string;
  serviceName: string;
  ticketId?: string;
  verifiedBooking: boolean;
  status: 'approved' | 'pending' | 'rejected';
}

export interface VlogItem {
  id: string;
  title: string;
  description: string;
  category: 'Service Tips' | 'Technician Stories' | 'Safety' | 'ONIT Updates';
  youtubeId: string;
  thumbnailUrl: string;
  duration: string;
  publishedAt: string;
  views: string;
}

export interface CorporateSite {
  id: string;
  siteName: string;
  city: string;
  pinCode: string;
  address: string;
  activeTickets: number;
  contactPerson: string;
}

export interface InvoiceItem {
  id: string;
  invoiceNo: string;
  partyType: 'client' | 'oem' | 'customer';
  partyName: string;
  amount: number;
  status: 'paid' | 'pending' | 'overdue';
  date: string;
  ticketCount: number;
}

export interface ComplaintItem {
  id: string;
  ticketId: string;
  raisedBy: string;
  role: UserRole;
  subject: string;
  status: 'open' | 'investigating' | 'resolved';
  createdAt: string;
}

export interface ChatbotFaq {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
}

export interface SavedAddress {
  id: string;
  label: string;
  address: string;
  pinCode: string;
  isDefault: boolean;
}

export interface NotificationChannelConfig {
  sms: boolean;
  email: boolean;
  whatsapp: boolean;
}

export interface CmsConfig {
  heroTagline: string;
  heroSubheadline: string;
  bannerText: string;
  showBanner: boolean;
  qrDisplayTitle: string;
  qrSupportingText: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'booking' | 'system' | 'payment' | 'alert';
}

export interface OnitDatabase {
  services: ServiceCategory[];
  pinCodes: PinCodeArea[];
  technicians: Technician[];
  bookings: Booking[];
  reviews: Review[];
  vlogs: VlogItem[];
  corporateSites: CorporateSite[];
  invoices: InvoiceItem[];
  complaints: ComplaintItem[];
  chatbotFaqs: ChatbotFaq[];
  savedAddresses: SavedAddress[];
  notifications: NotificationItem[];
  channelConfig: NotificationChannelConfig;
  cmsConfig: CmsConfig;
}
