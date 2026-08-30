import { DatabaseSchemaDiagram } from "@/components/admin/database-schema-diagram";
import { getAdminDatabaseSchema } from "@/lib/admin/server-api";

export default async function AdminErdPage() {
  const schema = await getAdminDatabaseSchema();

  return <DatabaseSchemaDiagram schema={schema} />;
}
