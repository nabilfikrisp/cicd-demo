import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  countCharacters,
  SERVICE_DESCRIPTION_LIMIT,
  SERVICE_NAME_LIMIT,
} from "./validation";

interface ServiceFieldProps {
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error: string | undefined;
  readOnly: boolean;
}

function getCharacterCount(value: string, limit: number) {
  const count = countCharacters(value.trim());
  if (count < limit * 0.9) return undefined;
  return `${count.toLocaleString("en")} of ${limit.toLocaleString("en")} characters`;
}

export function ServiceNameField({
  value,
  onChange,
  onBlur,
  error,
  readOnly,
}: ServiceFieldProps) {
  const characterCount = getCharacterCount(value, SERVICE_NAME_LIMIT);
  const describedBy = [
    error ? "service-name-error" : undefined,
    error ? undefined : "service-name-hint",
    characterCount ? "service-name-count" : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor="service-name">Service name</FieldLabel>
      <Input
        className="min-h-11 rounded-sm bg-card shadow-(--field-inset) transition-none read-only:bg-muted dark:bg-card"
        id="service-name"
        name="name"
        placeholder="e.g. Billing API…"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        required
        readOnly={readOnly}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
      />
      <FieldError id="service-name-error">{error}</FieldError>
      {!error && (
        <FieldDescription id="service-name-hint">
          Use a unique name.
        </FieldDescription>
      )}
      {characterCount ? (
        <FieldDescription id="service-name-count" className="tabular-nums">
          {characterCount}
        </FieldDescription>
      ) : null}
    </Field>
  );
}

export function ServiceDescriptionField({
  value,
  onChange,
  onBlur,
  error,
  readOnly,
}: ServiceFieldProps) {
  const characterCount = getCharacterCount(value, SERVICE_DESCRIPTION_LIMIT);
  const describedBy = [
    error ? "service-description-error" : undefined,
    characterCount ? "service-description-count" : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor="service-description" className="flex-wrap gap-y-1">
        Description{" "}
        <span className="font-normal text-muted-foreground">(optional)</span>
      </FieldLabel>
      <Textarea
        className="max-h-32 min-h-11 resize-y overflow-y-auto rounded-sm bg-card shadow-(--field-inset) transition-none read-only:bg-muted md:max-h-40 dark:bg-card"
        id="service-description"
        name="description"
        rows={1}
        placeholder="e.g. Handles invoices…"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        readOnly={readOnly}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
      />
      <FieldError id="service-description-error">{error}</FieldError>
      {characterCount ? (
        <FieldDescription
          id="service-description-count"
          className="tabular-nums"
        >
          {characterCount}
        </FieldDescription>
      ) : null}
    </Field>
  );
}
