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
    <footer className="border-t border-window-divider bg-statusbar px-pane-gutter py-2.5 text-sm text-muted-foreground sm:px-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <span className="inline-flex items-center gap-2 font-bold text-foreground">
          <GitCommitHorizontal
            className="size-4 shrink-0 text-utility-ink"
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
                variant="outline"
                size="sm"
                className="touch-manipulation aria-disabled:opacity-70"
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
    <div className="flex min-w-0 flex-wrap gap-x-2 rounded-sm border border-window-divider bg-card/50 px-2 py-0.5 shadow-(--field-inset)">
      <dt>{label}</dt>
      <dd className="min-w-0 font-mono wrap-anywhere text-foreground">
        {value ? <span translate="no">{value}</span> : "Unavailable"}
      </dd>
    </div>
  );
}
