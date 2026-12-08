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
      className="min-w-0 theme-panel px-3.5 pt-2 pb-4 sm:px-4"
      aria-labelledby="add-heading"
    >
      <h2
        id="add-heading"
        className="mb-2 flex min-h-11 items-center gap-2 border-b theme-divider theme-section-heading"
      >
        <SquarePlus className="size-4 shrink-0 theme-icon" aria-hidden="true" />
        Add a service
      </h2>
      <form
        className="grid grid-cols-1 gap-3"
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
        variant="desktop"
        className="h-auto min-h-11 w-full min-w-36 py-2 whitespace-normal theme-primary-action sm:w-auto"
        aria-disabled={pending}
      >
        <Plus className="size-4 shrink-0" aria-hidden="true" />
        {pending ? "Adding service…" : "Add service"}
      </Button>
      <div className="w-full">
        <div role="status">
          {savedName && (
            <p className="mb-3 flex min-w-0 items-start gap-2 theme-success px-2.5 py-2 wrap-anywhere">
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
        <p className="flex items-start gap-2 border-t theme-divider theme-note pt-3">
          <Clock3
            className="mt-0.5 size-3.5 shrink-0 theme-icon"
            aria-hidden="true"
          />
          The catalog clears hourly and when the app restarts.
        </p>
      </div>
    </div>
  );
}
