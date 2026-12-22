import { apiClient, resetDemoDb } from './client';
import type {
  Booking,
  CmsConfig,
  ComplaintItem,
  NotificationChannelConfig,
  OnitDatabase,
  PinCodeArea,
  PinSearchResult,
  Review,
  ServiceCategory,
  VlogItem,
} from '../types';

export const onitApi = {
  getBootstrap: async (): Promise<OnitDatabase> => (await apiClient.get('/bootstrap')).data,

  getServices: async (): Promise<ServiceCategory[]> => (await apiClient.get('/services')).data,
  createService: async (payload: Partial<ServiceCategory>): Promise<ServiceCategory> =>
    (await apiClient.post('/services', payload)).data,
  updateService: async (id: string, payload: Partial<ServiceCategory>): Promise<ServiceCategory> =>
    (await apiClient.patch(`/services/${id}`, payload)).data,
  deleteService: async (id: string) => (await apiClient.delete(`/services/${id}`)).data,

  searchByPin: async (pin: string): Promise<PinSearchResult> =>
    (await apiClient.get('/pincode-search', { params: { pin } })).data,
  addPinCode: async (payload: Partial<PinCodeArea>): Promise<PinCodeArea> =>
    (await apiClient.post('/pincodes', payload)).data,
  deletePinCode: async (pin: string) => (await apiClient.delete(`/pincodes/${pin}`)).data,

  getBookings: async (): Promise<Booking[]> => (await apiClient.get('/bookings')).data,
  createBooking: async (payload: Partial<Booking>): Promise<Booking> =>
    (await apiClient.post('/bookings', payload)).data,
  updateBooking: async (id: string, payload: Partial<Booking>): Promise<Booking> =>
    (await apiClient.patch(`/bookings/${id}`, payload)).data,

  getReviews: async (): Promise<Review[]> => (await apiClient.get('/reviews')).data,
  createReview: async (payload: Partial<Review>): Promise<Review> =>
    (await apiClient.post('/reviews', payload)).data,
  moderateReview: async (id: string, status: Review['status']): Promise<Review> =>
    (await apiClient.patch(`/reviews/${id}`, { status })).data,

  getVlogs: async (): Promise<VlogItem[]> => (await apiClient.get('/vlogs')).data,
  createVlog: async (payload: Partial<VlogItem>): Promise<VlogItem> =>
    (await apiClient.post('/vlogs', payload)).data,
  deleteVlog: async (id: string) => (await apiClient.delete(`/vlogs/${id}`)).data,

  updateCms: async (payload: Partial<CmsConfig>): Promise<CmsConfig> =>
    (await apiClient.patch('/cms', payload)).data,
  updateChannels: async (payload: Partial<NotificationChannelConfig>): Promise<NotificationChannelConfig> =>
    (await apiClient.patch('/channels', payload)).data,

  createComplaint: async (payload: Partial<ComplaintItem>): Promise<ComplaintItem> =>
    (await apiClient.post('/complaints', payload)).data,

  resetAll: async () => resetDemoDb(),
};
