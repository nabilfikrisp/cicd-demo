import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createService } from "./serviceApi";
import { servicesQuery } from "./servicesQuery";

export function useCreateService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createService,
    onSuccess: async () => {
      await queryClient.cancelQueries({ queryKey: servicesQuery.queryKey });
      void queryClient.invalidateQueries({ queryKey: servicesQuery.queryKey });
    },
  });
}
