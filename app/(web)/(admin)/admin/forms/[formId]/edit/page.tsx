import { notFound } from "next/navigation";

import { FormBuilder } from "@/components/admin/form-builder";
import { getAdminForm } from "@/lib/admin/server-api";
import { AdminApiError } from "@/lib/admin/server-api";

type EditFormPageProps = {
  params: Promise<{ formId: string }>;
};

export default async function AdminEditFormPage({ params }: EditFormPageProps) {
  const { formId } = await params;
  const id = Number(formId);

  if (!Number.isFinite(id)) notFound();

  let form;
  try {
    form = await getAdminForm(id);
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 404) notFound();
    throw error;
  }

  return <FormBuilder initial={form} />;
}
