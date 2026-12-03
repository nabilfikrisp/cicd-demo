import { CircleCheck, Clock3, Plus, SquarePlus } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ServiceDescriptionField, ServiceNameField } from "./ServiceFields";
import type { useServiceForm } from "./useServiceForm";

export function ServiceFormView({
  form,
  savedName,
  nameConflict,
  submissionError,
  handleSubmit,
}: ReturnType<typeof useServiceForm>) {
  return (
    <section
      className="min-w-0 border-b border-window-divider bg-task-pane px-pane-gutter pt-4 pb-5 sm:px-6 md:border-e md:border-b-0"
      aria-labelledby="add-heading"
    >
      <h2
        id="add-heading"
        className="mb-2 flex min-h-11 items-center gap-2 text-base font-bold"
      >
        <SquarePlus
          className="size-4 shrink-0 text-utility-ink"
          aria-hidden="true"
        />
        Add a service
      </h2>
      <form
        className="grid grid-cols-1 gap-3.5"
        autoComplete="off"
        noValidate
        onSubmit={handleSubmit}
      >
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(pending) => (
            <>
              <form.Field name="name">
                {(field) => {
                  const { isTouched, errors } = field.state.meta;
                  const validationError = isTouched
                    ? errors[0]?.message
                    : undefined;
                  const nameError = nameConflict ?? validationError;

                  return (
                    <ServiceNameField
                      value={field.state.value}
                      onChange={field.handleChange}
                      onBlur={field.handleBlur}
                      error={nameError}
                      readOnly={pending}
                    />
                  );
                }}
              </form.Field>
              <form.Field name="description">
                {(field) => (
                  <ServiceDescriptionField
                    value={field.state.value}
                    onChange={field.handleChange}
                    onBlur={field.handleBlur}
                    error={field.state.meta.errors[0]?.message}
                    readOnly={pending}
                  />
                )}
              </form.Field>
              {submissionError ? (
                <ServiceSubmissionError message={submissionError} />
              ) : null}
              <ServiceFormActions pending={pending} savedName={savedName} />
            </>
          )}
        </form.Subscribe>
      </form>
    </section>
  );
}

function ServiceSubmissionError({ message }: { message: string }) {
  return (
    <Alert variant="destructive">
      <AlertTitle>Could not add service.</AlertTitle>
      <AlertDescription>{message} Your draft is still here.</AlertDescription>
    </Alert>
  );
}

function ServiceFormActions({
  pending,
  savedName,
}: {
  pending: boolean;
  savedName?: string;
}) {
  return (
    <div className="grid justify-items-start gap-3">
      <Button
        type="submit"
        name="submit-service"
        size="touch"
        className="h-auto min-h-11 w-full border-primary bg-linear-to-b from-primary-hover to-primary px-4 py-2 whitespace-normal shadow-xs hover:from-primary hover:to-primary aria-disabled:cursor-wait aria-disabled:border-input aria-disabled:bg-muted aria-disabled:bg-none aria-disabled:text-muted-foreground sm:w-auto"
        aria-disabled={pending}
      >
        <Plus className="size-4 shrink-0" aria-hidden="true" />
        {pending ? "Adding service…" : "Add service"}
      </Button>
      <div className="w-full">
        <div role="status">
          {savedName && (
            <p className="mb-3 flex min-w-0 items-start gap-2 rounded-sm border border-success/40 bg-success-surface px-2.5 py-2 text-sm wrap-anywhere text-success">
              <CircleCheck
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <span className="min-w-0">
                Added <strong>“{savedName}”</strong> to the catalog.
              </span>
            </p>
          )}
        </div>
        <p className="flex items-start gap-2 border-t border-window-divider pt-3 text-sm text-muted-foreground">
          <Clock3
            className="mt-0.5 size-3.5 shrink-0 text-utility-ink"
            aria-hidden="true"
          />
          The catalog clears hourly and when the app restarts.
        </p>
      </div>
    </div>
  );
}
