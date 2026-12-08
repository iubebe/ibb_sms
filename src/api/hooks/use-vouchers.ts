import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/api/client'
import { queryKeys } from '@/api/query-keys'
import { API_ROUTES } from '@/api/routes'
import type { Voucher, VoucherInput } from '@/api/types'

/** Admin: every voucher. */
export function useVouchers() {
  return useQuery({
    queryKey: queryKeys.vouchers.all,
    queryFn: async () => (await apiClient.get<Voucher[]>(API_ROUTES.vouchers.list)).data,
  })
}

/** Admin/staff: vouchers usable right now (order minimum not applied). */
export function useAvailableVouchers(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.vouchers.available,
    queryFn: async () => (await apiClient.get<Voucher[]>(API_ROUTES.vouchers.available)).data,
    enabled,
    staleTime: 0,
  })
}

function useInvalidateVouchers() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.vouchers.all })
}

export function useSaveVoucher() {
  const invalidate = useInvalidateVouchers()
  return useMutation({
    mutationFn: async ({ id, input }: { id?: string; input: VoucherInput }) =>
      id
        ? (await apiClient.put<Voucher>(API_ROUTES.vouchers.detail(id), input)).data
        : (await apiClient.post<Voucher>(API_ROUTES.vouchers.list, input)).data,
    onSuccess: invalidate,
  })
}

export function useSetVoucherActive() {
  const invalidate = useInvalidateVouchers()
  return useMutation({
    mutationFn: async (v: { id: string; isActive: boolean }) =>
      (await apiClient.patch<Voucher>(API_ROUTES.vouchers.detail(v.id), { isActive: v.isActive })).data,
    onSuccess: invalidate,
  })
}

export function useDeleteVoucher() {
  const invalidate = useInvalidateVouchers()
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(API_ROUTES.vouchers.detail(id))
    },
    onSuccess: invalidate,
  })
}
