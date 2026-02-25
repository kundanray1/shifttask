import { useQuery } from "@tanstack/react-query"

import { queryKeys } from "@/constants/queryKeys"
import { ShiftCareService } from "@/services/api/ShiftCare"

export function useDoctors() {
  return useQuery({
    queryKey: queryKeys.doctors,
    queryFn: ShiftCareService.getDoctors,
  })
}
