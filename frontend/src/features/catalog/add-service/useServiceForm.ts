import { revalidateLogic, useForm } from "@tanstack/react-form";
import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import type { Service } from "../model";
import { useCreateService } from "@/features/catalog/data/useCreateService";
import { ApiError, getRequestErrorMessage } from "@/shared/http/httpClient";
import { serviceDetailsSchema } from "./validation";

function isNameConflict(error: unknown) {
  return error instanceof ApiError && error.status === 409;
}

export function useServiceForm(onServiceAdded: (service: Service) => void) {
  const { error, mutateAsync: submitService, reset } = useCreateService();
  const [savedName, setSavedName] = useState<string>();
  const hasNameConflict = isNameConflict(error);

  useEffect(() => {
    if (!savedName) return;

    const timeout = window.setTimeout(() => setSavedName(undefined), 6_000);
    return () => window.clearTimeout(timeout);
  }, [savedName]);

  const form = useForm({
    defaultValues: { name: "", description: "" },
    validationLogic: revalidateLogic({ mode: "change" }),
    validators: { onDynamic: serviceDetailsSchema },
    listeners: {
      onChange: ({ fieldApi }) => {
        if (error && (!hasNameConflict || fieldApi.name === "name")) reset();
      },
    },
    onSubmit: async ({ value, formApi }) => {
      const service = await submitService(serviceDetailsSchema.parse(value));
      formApi.reset();
      setSavedName(service.name);
      onServiceAdded(service);
    },
  });

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (form.state.isSubmitting) return;

    setSavedName(undefined);
    const formElement = event.currentTarget;
    const { ownerDocument } = formElement;
    const startedOnBody = ownerDocument.activeElement === ownerDocument.body;
    let focusTarget: string | undefined;

    if (error) reset();
    try {
      await form.handleSubmit();
      focusTarget = form.state.isSubmitSuccessful
        ? "name"
        : (["name", "description"] as const).find(
            (name) => form.getFieldMeta(name)?.errors.length,
          );
    } catch (submissionError) {
      focusTarget = isNameConflict(submissionError) ? "name" : "submit-service";
    }

    if (!focusTarget) return;
    const control = formElement.elements.namedItem(focusTarget);
    if (!(control instanceof HTMLElement)) return;

    requestAnimationFrame(() => {
      const active = ownerDocument.activeElement;
      if (
        formElement.contains(active) ||
        (startedOnBody && active === ownerDocument.body)
      ) {
        control.focus();
      }
    });
  }

  return {
    form,
    savedName,
    nameConflict: hasNameConflict
      ? "That name is already in the catalog. Choose a different name."
      : undefined,
    submissionError:
      error && !hasNameConflict
        ? getRequestErrorMessage(error, "Select Add service to try again.")
        : undefined,
    handleSubmit,
  };
}
