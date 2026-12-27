import { useQuery } from "@tanstack/react-query";
import { FolderOpen, RefreshCw, Server, Star } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { getRequestErrorMessage } from "@/shared/http/httpClient";
import type { Service } from "./model";
import { servicesQuery } from "./data/servicesQuery";

const refreshTimeFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

export function ServiceList({ recentServiceId }: { recentServiceId?: string }) {
  const {
    data: services,
    dataUpdatedAt,
    isFetching,
    error,
    refetch,
  } = useQuery(servicesQuery);
  const count = services?.length;
  let status = "";
  if (isFetching) {
    status = count === undefined ? "Loading…" : "Refreshing…";
  } else if (count !== undefined) {
    const countLabel = `${count} ${count === 1 ? "service" : "services"}`;
    status = error ? `${countLabel} last seen` : countLabel;
  }

  return (
    <section
      className="flex min-w-0 flex-col theme-panel p-2"
      aria-labelledby="services-heading"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-1 pb-2">
        <h2
          id="services-heading"
          tabIndex={-1}
          className="flex scroll-mt-4 items-center gap-2 theme-section-heading theme-focus"
        >
          <FolderOpen
            className="size-4 shrink-0 theme-icon"
            aria-hidden="true"
          />
          Services
        </h2>
        <div className="flex flex-wrap items-center gap-x-2.5">
          <span role="status" className="theme-note tabular-nums">
            {status}
          </span>
          <Button
            variant="desktop"
            size="touch"
            type="button"
            aria-label={
              error && !services
                ? "Try again to load services"
                : "Refresh services"
            }
            aria-disabled={isFetching}
            className="h-auto min-h-11 gap-1.5 px-3 py-2 whitespace-normal"
            onClick={() => {
              if (!isFetching) void refetch({ cancelRefetch: false });
            }}
          >
            <RefreshCw className="size-3.5 shrink-0" aria-hidden="true" />
            {error && !services ? "Try again" : "Refresh"}
          </Button>
        </div>
      </div>
      <div
        aria-busy={isFetching}
        className="flex min-h-56 flex-1 flex-col theme-data-surface p-0.5 md:min-h-72"
      >
        {error && (
          <Alert variant="destructive" className="m-3 w-auto">
            <AlertTitle>
              {services
                ? "Could not refresh services."
                : "Could not load services."}
            </AlertTitle>
            <AlertDescription>
              <p>
                {getRequestErrorMessage(error, "Try refreshing the catalog.")}
              </p>
              {services && (
                <p>
                  Showing the last known catalog.
                  {dataUpdatedAt > 0 && (
                    <>
                      {" "}
                      Last checked successfully{" "}
                      <time dateTime={new Date(dataUpdatedAt).toISOString()}>
                        {refreshTimeFormat.format(dataUpdatedAt)}
                      </time>
                      .
                    </>
                  )}
                </p>
              )}
            </AlertDescription>
          </Alert>
        )}
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">Catalog entries</caption>
          <thead>
            <tr className="theme-table-header">
              <th scope="col" className="w-2/5 px-2.5 py-2 theme-column-header">
                Name
              </th>
              <th scope="col" className="px-2.5 py-2 theme-column-header">
                Description
              </th>
            </tr>
          </thead>
          <tbody>
            {services?.map((service) => (
              <ServiceRow
                key={service.id}
                wasJustAdded={service.id === recentServiceId}
                service={service}
              />
            ))}
          </tbody>
        </table>
        {isFetching && count === undefined && !error && (
          <p
            className="m-auto px-4 py-6 text-center theme-note"
            aria-hidden="true"
          >
            Loading services…
          </p>
        )}
        {count === 0 && !error && <ServiceListEmpty />}
      </div>
    </section>
  );
}

function ServiceListEmpty() {
  return (
    <Empty className="flex-1 border-0 p-4 sm:p-6">
      <EmptyHeader>
        <EmptyMedia className="mb-1 grid size-11 place-items-center theme-icon-tile theme-icon">
          <Server className="size-6" aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle className="text-base font-bold">No services yet</EmptyTitle>
        <EmptyDescription className="theme-link-group">
          <a href="#service-name" className="theme-focus">
            Add a service
          </a>{" "}
          to start the catalog.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

function ServiceRow({
  service,
  wasJustAdded,
}: {
  service: Service;
  wasJustAdded: boolean;
}) {
  return (
    <tr
      data-recent={wasJustAdded || undefined}
      className="theme-table-row wrap-anywhere"
    >
      <th scope="row" className="px-2.5 py-2.5 align-top font-semibold">
        <div className="flex items-start gap-1.5">
          <Server
            className="mt-0.5 hidden size-3.5 shrink-0 theme-icon sm:block"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <span dir="auto">{service.name}</span>
            {service.is_featured && (
              <p className="flex items-center gap-1 text-xs font-medium text-utility-ink">
                <Star
                  className="size-3 shrink-0 fill-current"
                  aria-hidden="true"
                />
                Featured
              </p>
            )}
            {wasJustAdded && (
              <p className="text-xs font-medium text-success">Just added</p>
            )}
          </div>
        </div>
      </th>
      <td
        className="theme-table-description px-2.5 py-2.5 align-top whitespace-pre-wrap"
        dir="auto"
      >
        {service.description}
      </td>
    </tr>
  );
}
