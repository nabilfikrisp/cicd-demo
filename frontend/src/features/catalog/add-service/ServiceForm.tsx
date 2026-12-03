import type { Service } from "../model";
import { ServiceFormView } from "./ServiceFormView";
import { useServiceForm } from "./useServiceForm";

export function ServiceForm({
  onServiceAdded,
}: {
  onServiceAdded: (service: Service) => void;
}) {
  const form = useServiceForm(onServiceAdded);
  return <ServiceFormView {...form} />;
}
