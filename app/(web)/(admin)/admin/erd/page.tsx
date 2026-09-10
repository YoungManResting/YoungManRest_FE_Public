import type { Metadata } from "next";

import { DatabaseSchemaDiagram } from "@/components/admin/database-schema-diagram";
import { getAdminDatabaseSchema } from "@/lib/admin/server-api";

export const metadata: Metadata = {
  title: "ERD - 관리자 페이지 - 쉬었음.com",
};

export default async function AdminErdPage() {
  const schema = await getAdminDatabaseSchema();

  return <DatabaseSchemaDiagram schema={schema} />;
}
