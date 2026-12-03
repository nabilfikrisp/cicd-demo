import { queryOptions } from "@tanstack/react-query";
import { getVersion } from "./versionApi";

export const versionQuery = queryOptions({
  queryKey: ["version"],
  queryFn: ({ signal }) => getVersion(signal),
});
