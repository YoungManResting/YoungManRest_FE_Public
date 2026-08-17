export type AdminUserSummary = {
  totalUsers: number;
  todaySignups: number;
  todayActiveUsers: number;
};

export type AdminUser = {
  userId: number;
  nickname: string | null;
  createdAt: string;
  lastActiveAt: string | null;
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
