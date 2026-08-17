import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FormRunner } from "@/components/form/form-runner";
import {
  FORM_SUBTITLE_CLASS_NAME,
  FORM_TITLE_CLASS_NAME,
} from "@/lib/form/field-styles";
import { getFormDefinition } from "@/lib/form/api";

type FormPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: FormPageProps): Promise<Metadata> {
  const { slug } = await params;
  const definition = await getFormDefinition(slug);

  if (!definition) {
    return { title: "폼을 찾을 수 없습니다" };
  }

  return {
    title: definition.title,
    description: definition.subtitle,
  };
}

export default async function FormPage({ params }: FormPageProps) {
  const { slug } = await params;
  const definition = await getFormDefinition(slug);

  if (!definition) {
    notFound();
  }

  return (
    <article>
      <header>
        <h1 className={FORM_TITLE_CLASS_NAME}>{definition.title}</h1>
        <p className={FORM_SUBTITLE_CLASS_NAME}>{definition.subtitle}</p>
      </header>
      <FormRunner fields={definition.fields} slug={slug} />
    </article>
  );
}
