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
