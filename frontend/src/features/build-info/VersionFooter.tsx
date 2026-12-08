import { Button } from "@/components/ui/button";
import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { GitCommitHorizontal } from "lucide-react";
import { useState } from "react";
import type { Version } from "./model";
import { versionQuery } from "./versionQuery";

export function VersionFooter() {
  const buildQuery = useQuery(versionQuery);
  const { data: build, isError, isFetched, isFetching, refetch } = buildQuery;
  const [retryHasFocus, setRetryHasFocus] = useState(false);
  const commit = build?.commit.trim();
  const hasCommit = !!commit && commit.toLowerCase() !== "unknown";
  const showRetry = isError || (isFetched && isFetching) || retryHasFocus;

  const status = getBuildStatusMessage(buildQuery, hasCommit);

  return (
    <footer
      id="build-details"
      tabIndex={-1}
      className="mx-1 mb-1 theme-status-strip px-pane-gutter py-2.5"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <span className="inline-flex items-center gap-2 font-bold text-foreground">
          <GitCommitHorizontal
            className="size-4 shrink-0 theme-icon"
            aria-hidden="true"
          />
          Build details
        </span>
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-x-3 gap-y-1.5">
          {build && (
            <dl className="flex min-w-0 max-w-full flex-wrap items-baseline gap-x-2 gap-y-1">
              <BuildDetail label="Version" value={build.version} />
              <BuildDetail label="Commit" value={hasCommit ? commit : ""} />
            </dl>
          )}
          {build && !hasCommit && (
            <p className="text-xs">Commit IDs help compare deployed builds.</p>
          )}
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span
              role="status"
              className={isFetching || isError ? undefined : "sr-only"}
            >
              {status}
            </span>
            {showRetry && (
              <Button
                type="button"
                variant="desktop"
                size="sm"
                className="h-auto min-h-9 py-1.5 whitespace-normal"
                aria-disabled={isFetching}
                onFocus={() => setRetryHasFocus(true)}
                onBlur={() => setRetryHasFocus(false)}
                onClick={() => {
                  if (!isFetching) void refetch({ cancelRefetch: false });
                }}
              >
                {isError || isFetching
                  ? "Retry build details"
                  : "Check build details again"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}

function getBuildStatusMessage(
  { data: build, isFetching, isError, isFetched }: UseQueryResult<Version>,
  hasCommit: boolean,
) {
  if (isFetching && build) {
    return "Checking build details… Showing last known values.";
  }
  if (isFetching && isFetched) return "Retrying build details…";
  if (isFetching) return "Loading build details…";

  if (isError && build) {
    return "Could not refresh build details. Showing last known values.";
  }
  if (isError) return "Build details unavailable.";

  if (!hasCommit) return "Build details loaded. Commit unavailable.";
  return "Build details loaded.";
}

function BuildDetail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-wrap gap-x-2 theme-data-surface px-2.5 py-1">
      <dt>{label}</dt>
      <dd className="min-w-0 theme-build-value wrap-anywhere">
        {value ? <span translate="no">{value}</span> : "Unavailable"}
      </dd>
    </div>
  );
}
