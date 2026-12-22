import { QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { onitApi } from '../api/services';
import type {
  Booking,
  CmsConfig,
  ComplaintItem,
  NotificationChannelConfig,
  PinCodeArea,
  Review,
  ServiceCategory,
  VlogItem,
} from '../types';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 min fresh cache
      gcTime: 1000 * 60 * 15,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export const QUERY_KEYS = {
  bootstrap: ['onit', 'bootstrap'] as const,
  services: ['onit', 'services'] as const,
  bookings: ['onit', 'bookings'] as const,
  reviews: ['onit', 'reviews'] as const,
  vlogs: ['onit', 'vlogs'] as const,
  pinSearch: (pin: string) => ['onit', 'pin-search', pin] as const,
};

export function useBootstrap() {
  return useQuery({
    queryKey: QUERY_KEYS.bootstrap,
    queryFn: onitApi.getBootstrap,
  });
}

export function usePinSearch(pin: string) {
  return useQuery({
    queryKey: QUERY_KEYS.pinSearch(pin),
    queryFn: () => onitApi.searchByPin(pin),
    enabled: pin.trim().length === 6,
    staleTime: 1000 * 60 * 3,
  });
}

export function useCreateBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<Booking>) => onitApi.createBooking(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.bootstrap });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.bookings });
    },
  });
}

export function useUpdateBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Booking> }) =>
      onitApi.updateBooking(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.bootstrap });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.bookings });
    },
  });
}

export function useCreateService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<ServiceCategory>) => onitApi.createService(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.bootstrap });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.services });
    },
  });
}

export function useUpdateService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<ServiceCategory> }) =>
      onitApi.updateService(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.bootstrap });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.services });
    },
  });
}

export function useDeleteService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => onitApi.deleteService(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.bootstrap });
    },
  });
}

export function useAddPinCode() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<PinCodeArea>) => onitApi.addPinCode(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.bootstrap });
    },
  });
}

export function useDeletePinCode() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (pin: string) => onitApi.deletePinCode(pin),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.bootstrap });
    },
  });
}

export function useCreateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<Review>) => onitApi.createReview(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.bootstrap });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.reviews });
    },
  });
}

export function useModerateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Review['status'] }) =>
      onitApi.moderateReview(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.bootstrap });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.reviews });
    },
  });
}

export function useCreateVlog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<VlogItem>) => onitApi.createVlog(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.bootstrap });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.vlogs });
    },
  });
}

export function useDeleteVlog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => onitApi.deleteVlog(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.bootstrap });
    },
  });
}

export function useUpdateCms() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<CmsConfig>) => onitApi.updateCms(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.bootstrap });
    },
  });
}

export function useUpdateChannels() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<NotificationChannelConfig>) => onitApi.updateChannels(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.bootstrap });
    },
  });
}

export function useCreateComplaint() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<ComplaintItem>) => onitApi.createComplaint(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.bootstrap });
    },
  });
}
