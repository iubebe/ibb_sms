import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/api/client'
import { queryKeys } from '@/api/query-keys'
import { API_ROUTES } from '@/api/routes'
import type { Branch, BranchInput, BranchSetupInput } from '@/api/types'

export async function getBranch() {
  const { data } = await apiClient.get<Branch>(API_ROUTES.branch)
  return data
}

export async function updateBranch(input: BranchInput) {
  const { data } = await apiClient.patch<Branch>(API_ROUTES.branch, input)
  return data
}

/** The shop name/address. Rarely changes, so keep it fresh for a long while. */
export function useBranch() {
  return useQuery({ queryKey: queryKeys.branch, queryFn: getBranch, staleTime: 10 * 60_000 })
}

/** Shop name without a session, for the login page and the tab title. */
export function usePublicBranchName() {
  return useQuery({
    queryKey: queryKeys.publicBranch,
    queryFn: async () => (await apiClient.get<{ name: string }>(API_ROUTES.publicBranch)).data.name,
    staleTime: 10 * 60_000,
  })
}

export function useUpdateBranch() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateBranch,
    onSuccess: (branch) => {
      queryClient.setQueryData(queryKeys.branch, branch)
      // Refresh the tab title and login page name.
      void queryClient.invalidateQueries({ queryKey: queryKeys.publicBranch })
    },
  })
}

/** First setup: shop type + name. Marks the shop ready, so the guest app leaves "coming soon". */
export function useSetupBranch() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: BranchSetupInput) =>
      (await apiClient.post<Branch>(API_ROUTES.branchSetup, input)).data,
    onSuccess: (branch) => {
      queryClient.setQueryData(queryKeys.branch, branch)
      void queryClient.invalidateQueries({ queryKey: queryKeys.publicBranch })
    },
  })
}
