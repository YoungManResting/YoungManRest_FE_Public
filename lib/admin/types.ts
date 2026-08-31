export type AdminUserSummary = {
  totalUsers: number;
  todaySignups: number;
  todayActiveUsers: number;
};

export type AdminUser = {
  userId: number;
  nickname: string | null;
  oauthProvider: "GOOGLE" | "APPLE" | "GITHUB" | null;
  createdAt: string;
  lastActiveAt: string | null;
};

export type AdminDatabaseColumn = {
  name: string;
  dataType: string;
  nullable: boolean;
  primaryKey: boolean;
};

export type AdminDatabaseTable = {
  schema: string;
  name: string;
  columns: AdminDatabaseColumn[];
};

export type AdminDatabaseForeignKey = {
  name: string;
  sourceTable: string;
  sourceColumn: string;
  targetTable: string;
  targetColumn: string;
};

export type AdminDatabaseSchema = {
  tables: AdminDatabaseTable[];
  foreignKeys: AdminDatabaseForeignKey[];
};

export type AdminFormField = {
  key: string;
  title: string;
  description: string;
  placeholder: string;
  required: boolean;
};

export type AdminForm = {
  formId: number;
  slug: string;
  title: string;
  subtitle: string;
  fields: AdminFormField[];
  published: boolean;
  createdAt: string;
};

export type AdminFormSubmission = {
  submissionId: number;
  answers: Record<string, string>;
  ipAddress: string | null;
  createdAt: string;
};
