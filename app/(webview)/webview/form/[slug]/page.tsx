import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FormRunner } from "@/components/form/form-runner";
import {
  FORM_SUBTITLE_CLASS_NAME,
  FORM_TITLE_CLASS_NAME,
} from "@/lib/form/field-styles";
import { getFormDefinition } from "@/lib/form/api";

type WebviewFormPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: WebviewFormPageProps): Promise<Metadata> {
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

export default async function WebviewFormPage({
  params,
}: WebviewFormPageProps) {
  const { slug } = await params;
  const definition = await getFormDefinition(slug);

  if (!definition) {
    notFound();
  }

  return (
    <main className="webview-content w-full flex-1 bg-white px-5 py-9 [overflow-wrap:anywhere]">
      <article className="mx-auto w-full max-w-[700px] break-keep">
        <header>
          <h1 className={FORM_TITLE_CLASS_NAME}>{definition.title}</h1>
          <p className={FORM_SUBTITLE_CLASS_NAME}>{definition.subtitle}</p>
        </header>
        <FormRunner fields={definition.fields} slug={slug} />
      </article>
    </main>
  );
}
