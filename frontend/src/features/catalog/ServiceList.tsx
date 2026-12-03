import { useQuery } from "@tanstack/react-query";
import { RefreshCw, Server } from "lucide-react";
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
      className="flex min-w-0 flex-col px-pane-gutter pt-4 pb-5 sm:px-6"
      aria-labelledby="services-heading"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2
          id="services-heading"
          className="flex items-center gap-2 text-base font-bold"
        >
          <Server
            className="size-4 shrink-0 text-utility-ink"
            aria-hidden="true"
          />
          Services
        </h2>
        <div className="flex flex-wrap items-center gap-x-2.5">
          <span
            role="status"
            className="text-sm text-muted-foreground tabular-nums"
          >
            {status}
          </span>
          <Button
            variant="outline"
            size="touch"
            type="button"
            aria-label={
              error && !services
                ? "Try again to load services"
                : "Refresh services"
            }
            aria-disabled={isFetching}
            className="h-auto min-h-11 gap-1.5 rounded-sm border-window-divider bg-linear-to-b from-card to-toolbar px-2.5 py-2 whitespace-normal text-utility-ink hover:bg-toolbar aria-disabled:cursor-wait dark:border-window-divider dark:hover:bg-toolbar"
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
        className="flex min-h-42 flex-1 flex-col rounded-sm border border-window-divider bg-card shadow-(--field-inset) md:min-h-60"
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
        {isFetching && count === undefined && !error && (
          <p
            className="m-auto px-4 py-6 text-center text-sm text-muted-foreground"
            aria-hidden="true"
          >
            Loading services…
          </p>
        )}
        {count === 0 && !error && <ServiceListEmpty />}
        {services && services.length > 0 && (
          <ServiceRows services={services} recentServiceId={recentServiceId} />
        )}
      </div>
    </section>
  );
}

function ServiceListEmpty() {
  return (
    <Empty className="border-0 p-4 sm:p-6">
      <EmptyHeader>
        <EmptyMedia className="mb-1.5 grid size-11 place-items-center rounded-md border border-window-divider bg-toolbar text-utility-ink">
          <Server className="size-5" aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle className="text-base font-bold">No services yet</EmptyTitle>
        <EmptyDescription className="[&>a]:font-semibold [&>a]:text-utility-ink">
          <a
            href="#service-name"
            className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Add a service
          </a>{" "}
          to start the catalog.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

function ServiceRows({
  services,
  recentServiceId,
}: {
  services: Service[];
  recentServiceId?: string;
}) {
  return (
    <>
      <div
        className="hidden grid-cols-5 gap-x-4 border-b border-window-divider bg-toolbar px-list-gutter py-2 text-xs font-bold text-muted-foreground md:grid"
        aria-hidden="true"
      >
        <span className="col-span-2">Name</span>
        <span className="col-span-3">Description</span>
      </div>
      <ul
        className="divide-y divide-border"
        role="list"
        aria-label="Catalog entries"
      >
        {services.map((service) => (
          <ServiceRow
            key={service.id}
            wasJustAdded={service.id === recentServiceId}
            service={service}
          />
        ))}
      </ul>
    </>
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
    <li
      data-recent={wasJustAdded || undefined}
      className="grid gap-x-4 gap-y-1 px-list-gutter py-3 text-sm wrap-anywhere data-[recent]:bg-success-surface md:grid-cols-5"
    >
      <div className="flex min-w-0 items-start gap-2 md:col-span-2">
        <Server
          className="mt-0.5 hidden size-3.5 shrink-0 text-utility-ink md:block"
          aria-hidden="true"
        />
        <div className="min-w-0">
          <h3 className="font-semibold" dir="auto">
            {service.name}
          </h3>
          {wasJustAdded && (
            <p className="text-xs font-medium text-success">Just added</p>
          )}
        </div>
      </div>
      {service.description && (
        <p
          className="whitespace-pre-wrap text-muted-foreground md:col-span-3"
          dir="auto"
        >
          {service.description}
        </p>
      )}
    </li>
  );
}
