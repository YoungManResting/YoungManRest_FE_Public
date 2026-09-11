import { getAdminUsers, getAdminUserSummary } from "@/lib/admin/server-api";
import { BUSINESS_TIME_ZONE } from "@/lib/business-time";
import { AdminDataTable } from "@/components/admin/admin-data-table";

type Metric = {
  label: string;
  value: string;
  meta?: string;
};


const revenueMetrics: Metric[] = [
  { label: "오늘", value: "0원", meta: "US$0" },
  { label: "이번 달", value: "0원", meta: "US$0" },
  { label: "누적", value: "0원", meta: "US$0" },
];

const OAUTH_PROVIDER_LABELS = {
  GOOGLE: "Google",
  APPLE: "Apple",
  GITHUB: "GitHub",
} as const;

const dateTimeFormatter = new Intl.DateTimeFormat("ko-KR", {
  timeZone: BUSINESS_TIME_ZONE,
  year: "2-digit",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function formatCount(value: number) {
  return `${value.toLocaleString("ko-KR")}명`;
}

/** `yy.mm.dd hh:mm` 형태로 맞추려면 로케일 패턴 대신 각 조각을 직접 조립해야 한다. */
function formatDateTime(value: string) {
  const parts = dateTimeFormatter.formatToParts(new Date(value));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";

  return `${part("year")}.${part("month")}.${part("day")} ${part("hour")}:${part("minute")}`;
}

function MetricGrid({ items, finance = false }: { items: Metric[]; finance?: boolean }) {
  return items.map(({ label, value, meta }) => (
    <article key={label} className="flex min-w-0 flex-col justify-start gap-1" role="listitem">
      <span className="text-base font-semibold leading-tight text-white/80">{label}</span>
      <strong className="min-h-[1.1em] whitespace-nowrap text-2xl font-bold leading-none text-white tabular-nums [word-break:keep-all] lg:text-3xl">{value}</strong>
      {meta ? <span className="block min-h-[1.35em] text-base font-medium leading-5 text-white/80">{meta}</span> : finance ? <span className="invisible block min-h-[1.35em] text-base font-medium leading-5 text-white/80" aria-hidden="true" /> : null}
    </article>
  ));
}

export async function AdminDashboard() {
  const [summary, users] = await Promise.all([getAdminUserSummary(), getAdminUsers()]);
  const usersByRecentActivity = users
    .map((user) => ({
      user,
      lastActiveAt: user.lastActiveAt
        ? new Date(user.lastActiveAt).getTime()
        : Number.NEGATIVE_INFINITY,
    }))
    .sort((left, right) => right.lastActiveAt - left.lastActiveAt)
    .map(({ user }) => user);

  const userMetrics: Metric[] = [
    { label: "총 유저", value: formatCount(summary.totalUsers) },
    { label: "오늘 활동 유저", value: formatCount(summary.todayActiveUsers) },
    { label: "오늘 가입자", value: formatCount(summary.todaySignups) },
  ];

  return (
    <section className="flex w-full max-w-full flex-col gap-4 px-3 pt-2.5 pb-8">
      <div className="grid w-full grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4 max-[1023px]:grid-cols-[minmax(0,1fr)] max-md:grid-cols-[minmax(0,1fr)]">
        <section className="flex min-w-0 flex-col justify-between gap-5 rounded-lg border-0 bg-gradient-to-b from-[#3d6cbc] to-[#365fa8] p-6 text-left text-white max-md:p-4" aria-labelledby="adminToolbarUsersTitle">
          <div className="flex items-center justify-between gap-3">
            <h1 id="adminToolbarUsersTitle" className="m-0 text-xl font-bold text-white">사용자 현황</h1>
          </div>
          <div className="grid min-w-0 flex-auto content-center grid-cols-3 gap-5 max-md:grid-cols-[minmax(0,1fr)] max-md:gap-4" role="list">
            <MetricGrid items={userMetrics} />
          </div>
        </section>
        <div className="grid min-w-0 auto-rows-fr gap-4 max-md:grid-cols-[minmax(0,1fr)]">
          <section className="flex min-h-[158px] min-w-0 flex-col justify-between gap-5 rounded-lg border-0 bg-gradient-to-b from-[#3d6cbc] to-[#365fa8] p-6 text-left text-white max-md:p-4" aria-labelledby="adminToolbarAdsRevenueTitle">
            <div className="flex items-center justify-between gap-3">
              <h2 id="adminToolbarAdsRevenueTitle" className="m-0 text-xl font-bold text-white">광고 수익</h2>
            </div>
            <div className="grid min-w-0 grid-cols-3 gap-4 max-md:grid-cols-[minmax(0,1fr)]" role="list">
              <MetricGrid items={revenueMetrics} finance />
            </div>
          </section>
        </div>
      </div>
      <AdminDataTable
        columns={[{ label: "사용자 ID" }, { label: "닉네임" }, { label: "최근 활동" }, { label: "가입일" }, { label: "가입 경로" }]}
        emptyMessage="표시할 사용자가 없습니다."
        renderCells={(user) => [user.userId, user.nickname ?? "-", user.lastActiveAt ? formatDateTime(user.lastActiveAt) : "-", formatDateTime(user.createdAt), user.oauthProvider ? OAUTH_PROVIDER_LABELS[user.oauthProvider] : "-"]}
        rows={usersByRecentActivity.map((user) => ({ ...user, id: user.userId }))}
      />
    </section>
  );
}
