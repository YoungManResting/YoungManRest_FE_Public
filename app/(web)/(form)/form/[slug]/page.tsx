import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FormRunner } from "@/components/form/form-runner";
import { getMockForm } from "@/lib/form/mock-forms";

const TITLE_CLASS_NAME =
  "m-0 text-[34px] font-semibold leading-[1.22] tracking-[-0.015em] text-[#0d0d0d] max-[480px]:text-[27px]";
const SUBTITLE_CLASS_NAME =
  "mt-5 text-[15px] leading-[1.65] text-[rgba(13,13,13,0.62)]";

type FormPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: FormPageProps): Promise<Metadata> {
  const { slug } = await params;
  const definition = getMockForm(slug);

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
  const definition = getMockForm(slug);

  if (!definition) {
    notFound();
  }

  return (
    <article>
      <header>
        <h1 className={TITLE_CLASS_NAME}>{definition.title}</h1>
        <p className={SUBTITLE_CLASS_NAME}>{definition.subtitle}</p>
      </header>
      <FormRunner
        fields={definition.fields}
        submitLabel={definition.submitLabel}
      />
    </article>
  );
}
