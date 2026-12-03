import { queryOptions } from "@tanstack/react-query";
import { listServices } from "./serviceApi";

export const servicesQuery = queryOptions({
  queryKey: ["services"],
  queryFn: ({ signal }) => listServices(signal),
  refetchInterval: 60_000,
  refetchOnWindowFocus: true,
  refetchOnReconnect: true,
});
