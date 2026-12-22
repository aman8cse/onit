import axios, { type AxiosAdapter, type AxiosResponse } from 'axios';
import { INITIAL_DB } from '../data/seedData';
import type {
  Booking,
  BookingStatus,
  CmsConfig,
  NotificationChannelConfig,
  OnitDatabase,
  PinCodeArea,
  PinSearchResult,
  Review,
  ServiceCategory,
  VlogItem,
} from '../types';

const STORAGE_KEY = 'onit_demo_db_v1';

// Read & persist mock database in localStorage so demo mutations survive refresh
export function loadDb(): OnitDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DB));
      return structuredClone(INITIAL_DB);
    }
    return JSON.parse(raw) as OnitDatabase;
  } catch {
    return structuredClone(INITIAL_DB);
  }
}

export function saveDb(db: OnitDatabase) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore storage quota errors
  }
}

export function resetDemoDb(): OnitDatabase {
  const fresh = structuredClone(INITIAL_DB);
  saveDb(fresh);
  return fresh;
}

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

const makeResponse = <T,>(
  data: T,
  config: Parameters<AxiosAdapter>[0],
  status = 200
): AxiosResponse<T> => ({
  data,
  status,
  statusText: status === 200 ? 'OK' : 'Created',
  headers: { 'x-onit-source': 'mock-api-adapter' },
  config,
});

// Custom Axios adapter routing /api/* endpoints to the localStorage-backed mock store
// Swap this adapter out for a real baseURL when connecting the production backend!
const mockAdapter: AxiosAdapter = async (config) => {
  const start = performance.now();
  const method = (config.method ?? 'get').toLowerCase();
  const url = config.url ?? '';
  const body = config.data ? (typeof config.data === 'string' ? JSON.parse(config.data) : config.data) : {};
  const db = loadDb();

  // Realistic lightweight network latency so skeletons & TanStack Query caching shine
  await delay(method === 'get' ? 220 : 320);

  // GET /bootstrap
  if (method === 'get' && url === '/bootstrap') {
    return makeResponse(db, config);
  }

  // GET /services
  if (method === 'get' && url === '/services') {
    return makeResponse(db.services, config);
  }

  // POST /services
  if (method === 'post' && url === '/services') {
    const newSrv: ServiceCategory = {
      id: `srv-${Date.now()}`,
      slug: body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: body.name,
      shortDesc: body.shortDesc || 'Professional home and business service.',
      description: body.description || body.shortDesc || 'Certified OniT service partner support.',
      icon: body.icon || 'Wrench',
      imageUrl: body.imageUrl || 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80',
      startingPrice: Number(body.startingPrice) || 299,
      avgSlaMinutes: Number(body.avgSlaMinutes) || 60,
      rating: 4.9,
      completedJobs: 0,
      requiresProductDetails: Boolean(body.requiresProductDetails),
      subServices: body.subServices?.length ? body.subServices : ['General Inspection', 'Standard Service', 'Repair & Parts'],
      popularBrands: body.popularBrands?.length ? body.popularBrands : ['Standard / Multi-brand'],
      active: true,
      includedHighlights: ['Verified technician', 'Upfront estimate', '30-day warranty'],
    };
    db.services = [...db.services, newSrv];
    saveDb(db);
    return makeResponse(newSrv, config, 201);
  }

  // PATCH /services/:id
  if (method === 'patch' && url.startsWith('/services/')) {
    const id = url.replace('/services/', '');
    db.services = db.services.map((s) => (s.id === id ? { ...s, ...body } : s));
    saveDb(db);
    return makeResponse(db.services.find((s) => s.id === id), config);
  }

  // DELETE /services/:id
  if (method === 'delete' && url.startsWith('/services/')) {
    const id = url.replace('/services/', '');
    db.services = db.services.filter((s) => s.id !== id);
    saveDb(db);
    return makeResponse({ deleted: id }, config);
  }

  // GET /pincode-search?pin=...
  if (method === 'get' && url.startsWith('/pincode-search')) {
    const pin = String(config.params?.pin ?? '').trim();
    const area = db.pinCodes.find((p) => p.pinCode === pin && p.active) ?? null;
    const matchedTechs = db.technicians.filter((t) => t.pinCodes.includes(pin));
    const categorySlugs = new Set<string>();
    matchedTechs.forEach((t) => t.skillCategories.forEach((c) => categorySlugs.add(c)));
    const availableCategories = db.services.filter((s) => s.active && categorySlugs.has(s.slug));

    const result: PinSearchResult = {
      pinCode: pin,
      area,
      serviceable: Boolean(area && matchedTechs.length > 0),
      technicianCount: matchedTechs.length,
      availableCategories,
      // Explicitly omit phoneMasked / personal contact details per PDF requirement
      technicians: matchedTechs.map((t) => ({
        id: t.id,
        name: t.name,
        primarySkill: t.primarySkill,
        skillCategories: t.skillCategories,
        rating: t.rating,
        totalJobs: t.totalJobs,
        experienceYears: t.experienceYears,
        availability: t.availability,
        verified: t.verified,
        badge: t.badge,
        avatarInitials: t.avatarInitials,
      })),
      meta: {
        fetchedAt: new Date().toISOString(),
        latencyMs: Math.round(performance.now() - start),
      },
    };
    return makeResponse(result, config);
  }

  // POST /pincodes
  if (method === 'post' && url === '/pincodes') {
    const entry: PinCodeArea = {
      pinCode: String(body.pinCode).trim(),
      city: body.city,
      locality: body.locality,
      state: body.state || 'UP',
      active: true,
      surgeMultiplier: Number(body.surgeMultiplier) || 1.0,
    };
    db.pinCodes = [entry, ...db.pinCodes.filter((p) => p.pinCode !== entry.pinCode)];
    saveDb(db);
    return makeResponse(entry, config, 201);
  }

  // DELETE /pincodes/:pin
  if (method === 'delete' && url.startsWith('/pincodes/')) {
    const pin = url.replace('/pincodes/', '');
    db.pinCodes = db.pinCodes.filter((p) => p.pinCode !== pin);
    saveDb(db);
    return makeResponse({ deleted: pin }, config);
  }

  // GET /bookings
  if (method === 'get' && url === '/bookings') {
    return makeResponse(db.bookings, config);
  }

  // POST /bookings
  if (method === 'post' && url === '/bookings') {
    const num = 1043 + db.bookings.length;
    const service = db.services.find((s) => s.slug === body.serviceSlug);
    const matchingTech = db.technicians.find(
      (t) => t.pinCodes.includes(body.pinCode) && t.skillCategories.includes(body.serviceSlug) && t.availability === 'available'
    );
    const booking: Booking = {
      id: `bk-${Date.now()}`,
      ticketId: `ONIT-2026-${num}`,
      source: body.source || 'customer',
      customerName: body.customerName,
      mobile: body.mobile,
      pinCode: body.pinCode,
      address: body.address,
      serviceSlug: body.serviceSlug,
      serviceName: service?.name || body.serviceName || 'General Service',
      serviceRequired: body.serviceRequired || 'Standard Service',
      productDetails: body.productDetails,
      brandName: body.brandName,
      problemDescription: body.problemDescription || '',
      preferredDate: body.preferredDate,
      preferredTime: body.preferredTime,
      imagePreview: body.imagePreview,
      status: matchingTech ? 'assigned' : 'pending',
      technicianId: matchingTech?.id,
      technicianName: matchingTech?.name,
      completionOtp: String(Math.floor(1000 + Math.random() * 9000)),
      estimatedAmount: body.estimatedAmount || service?.startingPrice || 399,
      warrantyType: body.warrantyType || 'non_warranty',
      companyName: body.companyName,
      siteName: body.siteName,
      tatHours: 2.5,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.bookings = [booking, ...db.bookings];
    db.notifications = [
      {
        id: `n-${Date.now()}`,
        title: `Booking Confirmed · ${booking.ticketId}`,
        message: matchingTech
          ? `${matchingTech.name} assigned for ${booking.serviceName} in PIN ${booking.pinCode}.`
          : `Request received for ${booking.serviceName} in PIN ${booking.pinCode}. Assigning soon.`,
        time: 'Just now',
        read: false,
        type: 'booking',
      },
      ...db.notifications,
    ];
    saveDb(db);
    return makeResponse(booking, config, 201);
  }

  // PATCH /bookings/:id
  if (method === 'patch' && url.startsWith('/bookings/')) {
    const id = url.replace('/bookings/', '');
    db.bookings = db.bookings.map((b) => {
      if (b.id !== id) return b;
      const patch = body as Partial<Booking> & { status?: BookingStatus };
      const tech = patch.technicianId ? db.technicians.find((t) => t.id === patch.technicianId) : undefined;
      return {
        ...b,
        ...patch,
        technicianName: tech ? tech.name : patch.technicianName ?? b.technicianName,
        updatedAt: new Date().toISOString(),
      };
    });
    saveDb(db);
    return makeResponse(db.bookings.find((b) => b.id === id), config);
  }

  // GET /reviews
  if (method === 'get' && url === '/reviews') {
    return makeResponse(db.reviews, config);
  }

  // POST /reviews
  if (method === 'post' && url === '/reviews') {
    const srv = db.services.find((s) => s.slug === body.serviceSlug);
    const rev: Review = {
      id: `rev-${Date.now()}`,
      customerName: body.customerName,
      rating: Number(body.rating) || 5,
      message: body.message,
      date: new Date().toISOString().slice(0, 10),
      serviceSlug: body.serviceSlug,
      serviceName: srv?.name || body.serviceName || 'General',
      ticketId: body.ticketId,
      verifiedBooking: true,
      status: 'pending',
    };
    db.reviews = [rev, ...db.reviews];
    saveDb(db);
    return makeResponse(rev, config, 201);
  }

  // PATCH /reviews/:id
  if (method === 'patch' && url.startsWith('/reviews/')) {
    const id = url.replace('/reviews/', '');
    db.reviews = db.reviews.map((r) => (r.id === id ? { ...r, status: body.status } : r));
    saveDb(db);
    return makeResponse(db.reviews.find((r) => r.id === id), config);
  }

  // GET /vlogs
  if (method === 'get' && url === '/vlogs') {
    return makeResponse(db.vlogs, config);
  }

  // POST /vlogs
  if (method === 'post' && url === '/vlogs') {
    const newVlog: VlogItem = {
      id: `vl-${Date.now()}`,
      title: body.title,
      description: body.description,
      category: body.category || 'Service Tips',
      youtubeId: body.youtubeId || 'dQw4w9WgXcQ',
      thumbnailUrl:
        body.thumbnailUrl ||
        'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80',
      duration: body.duration || '03:30',
      publishedAt: new Date().toISOString().slice(0, 10),
      views: 'New',
    };
    db.vlogs = [newVlog, ...db.vlogs];
    saveDb(db);
    return makeResponse(newVlog, config, 201);
  }

  // DELETE /vlogs/:id
  if (method === 'delete' && url.startsWith('/vlogs/')) {
    const id = url.replace('/vlogs/', '');
    db.vlogs = db.vlogs.filter((v) => v.id !== id);
    saveDb(db);
    return makeResponse({ deleted: id }, config);
  }

  // PATCH /cms
  if (method === 'patch' && url === '/cms') {
    db.cmsConfig = { ...db.cmsConfig, ...(body as Partial<CmsConfig>) };
    saveDb(db);
    return makeResponse(db.cmsConfig, config);
  }

  // PATCH /channels
  if (method === 'patch' && url === '/channels') {
    db.channelConfig = { ...db.channelConfig, ...(body as Partial<NotificationChannelConfig>) };
    saveDb(db);
    return makeResponse(db.channelConfig, config);
  }

  // POST /complaints
  if (method === 'post' && url === '/complaints') {
    const cmp = {
      id: `cmp-${Date.now()}`,
      ticketId: body.ticketId || 'GENERAL',
      raisedBy: body.raisedBy || 'Customer',
      role: body.role || 'customer',
      subject: body.subject,
      status: 'open' as const,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    db.complaints = [cmp, ...db.complaints];
    saveDb(db);
    return makeResponse(cmp, config, 201);
  }

  return makeResponse({ error: `No mock route for ${method.toUpperCase()} ${url}` }, config, 404);
};

export const apiClient = axios.create({
  baseURL: '',
  timeout: 10000,
  adapter: mockAdapter,
});
