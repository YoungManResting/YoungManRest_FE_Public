import { getAdminUsers, getAdminUserSummary } from "@/lib/admin/server-api";
import { BUSINESS_TIME_ZONE } from "@/lib/business-time";

type Metric = {
  label: string;
  value: string;
  meta?: string;
};

const DASHBOARD_LAYOUT_CLASS_NAME = "flex w-full max-w-full flex-col gap-4 px-3 pt-2.5 pb-8";
const DASHBOARD_GRID_CLASS_NAME = "grid w-full grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4 max-[1023px]:grid-cols-[minmax(0,1fr)] max-md:grid-cols-[minmax(0,1fr)]";
const DASHBOARD_SIDE_CLASS_NAME = "grid min-w-0 auto-rows-fr gap-4 max-md:grid-cols-[minmax(0,1fr)]";
const DASHBOARD_PANEL_CLASS_NAME = "flex min-w-0 flex-col justify-between gap-5 rounded-lg border-0 bg-gradient-to-b from-[#3d6cbc] to-[#365fa8] p-6 text-left text-white max-md:p-4";
const DASHBOARD_SIDE_PANEL_CLASS_NAME = `${DASHBOARD_PANEL_CLASS_NAME} min-h-[158px]`;
const DASHBOARD_PANEL_HEADER_CLASS_NAME = "flex items-center justify-between gap-3";
const DASHBOARD_PANEL_TITLE_CLASS_NAME = "m-0 text-xl font-bold text-white";
const DASHBOARD_METRIC_GRID_CLASS_NAME = "grid min-w-0 flex-auto content-center grid-cols-3 gap-5 max-md:grid-cols-[minmax(0,1fr)] max-md:gap-4";
const DASHBOARD_FINANCE_GRID_CLASS_NAME = "grid min-w-0 grid-cols-3 gap-4 max-md:grid-cols-[minmax(0,1fr)]";
const DASHBOARD_METRIC_CLASS_NAME = "flex min-w-0 flex-col justify-start gap-1";
const DASHBOARD_METRIC_LABEL_CLASS_NAME = "text-base font-semibold leading-tight text-white/80";
const DASHBOARD_METRIC_VALUE_CLASS_NAME = "min-h-[1.1em] whitespace-nowrap text-2xl font-bold leading-none text-white tabular-nums [word-break:keep-all] lg:text-3xl";
const DASHBOARD_METRIC_META_CLASS_NAME = "block min-h-[1.35em] text-base font-medium leading-5 text-white/80";
const DASHBOARD_EMPTY_META_CLASS_NAME = `${DASHBOARD_METRIC_META_CLASS_NAME} invisible`;
const USER_TABLE_CLASS_NAME = "w-full min-w-full border-separate border-spacing-0 text-base text-slate-900 [&_th]:border-0 [&_th]:border-b [&_th]:border-slate-200 [&_th]:px-4 [&_th]:py-2.5 [&_th]:text-left [&_th]:align-top [&_th]:font-semibold [&_th]:text-slate-700 [&_td]:border-0 [&_td]:border-b [&_td]:border-slate-200 [&_td]:px-4 [&_td]:py-2.5 [&_td]:align-top [&_td]:break-words [&_td]:whitespace-normal [&_tbody_tr:last-child_td]:border-b-0 [&_thead_th]:sticky [&_thead_th]:top-0 [&_thead_th]:z-0 [&_thead_th]:bg-slate-50 [&_tbody_tr:nth-child(even)]:bg-slate-50/70 [&_tbody_tr:hover]:bg-blue-50/50 max-sm:[&_thead]:hidden max-sm:[&_td]:flex max-sm:[&_td]:items-start max-sm:[&_td]:gap-3 max-sm:[&_td]:border-0 max-sm:[&_td]:p-0 max-sm:[&_td]:text-base max-sm:[&_td::before]:shrink-0 max-sm:[&_td::before]:basis-[40%] max-sm:[&_td::before]:font-semibold max-sm:[&_td::before]:content-[attr(data-label)] max-sm:[&_tbody_tr]:grid max-sm:[&_tbody_tr]:grid-cols-[minmax(0,1fr)] max-sm:[&_tbody_tr]:gap-3 max-sm:[&_tbody_tr]:border-b max-sm:[&_tbody_tr]:border-slate-200 max-sm:[&_tbody_tr]:bg-white max-sm:[&_tbody_tr]:p-4 max-sm:[&_tbody_tr:last-child]:border-b-0 max-sm:[&_tbody_tr:nth-child(even)]:bg-white";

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
    <article key={label} className={DASHBOARD_METRIC_CLASS_NAME} role="listitem">
      <span className={DASHBOARD_METRIC_LABEL_CLASS_NAME}>{label}</span>
      <strong className={DASHBOARD_METRIC_VALUE_CLASS_NAME}>{value}</strong>
      {meta ? <span className={DASHBOARD_METRIC_META_CLASS_NAME}>{meta}</span> : finance ? <span className={DASHBOARD_EMPTY_META_CLASS_NAME} aria-hidden="true" /> : null}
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
    <section className={DASHBOARD_LAYOUT_CLASS_NAME}>
      <div className={DASHBOARD_GRID_CLASS_NAME}>
        <section className={DASHBOARD_PANEL_CLASS_NAME} aria-labelledby="adminToolbarUsersTitle">
          <div className={DASHBOARD_PANEL_HEADER_CLASS_NAME}>
            <h1 id="adminToolbarUsersTitle" className={DASHBOARD_PANEL_TITLE_CLASS_NAME}>사용자 현황</h1>
          </div>
          <div className={DASHBOARD_METRIC_GRID_CLASS_NAME} role="list">
            <MetricGrid items={userMetrics} />
          </div>
        </section>
        <div className={DASHBOARD_SIDE_CLASS_NAME}>
          <section className={DASHBOARD_SIDE_PANEL_CLASS_NAME} aria-labelledby="adminToolbarAdsRevenueTitle">
            <div className={DASHBOARD_PANEL_HEADER_CLASS_NAME}>
              <h2 id="adminToolbarAdsRevenueTitle" className={DASHBOARD_PANEL_TITLE_CLASS_NAME}>광고 수익</h2>
            </div>
            <div className={DASHBOARD_FINANCE_GRID_CLASS_NAME} role="list">
              <MetricGrid items={revenueMetrics} finance />
            </div>
          </section>
        </div>
      </div>
      <div className="w-full max-w-full overflow-x-auto overflow-y-visible bg-white [scrollbar-gutter:stable] [-webkit-overflow-scrolling:touch]">
        <table className={USER_TABLE_CLASS_NAME}>
          <thead>
            <tr>
              <th scope="col">사용자 ID</th>
              <th scope="col">닉네임</th>
              <th scope="col">가입일</th>
              <th scope="col">가입 경로</th>
              <th scope="col">최근 활동</th>
            </tr>
          </thead>
          <tbody>
            {usersByRecentActivity.length === 0 ? (
              <tr>
                <td className="border px-3 py-2 text-center" colSpan={5}>표시할 사용자가 없습니다.</td>
              </tr>
            ) : (
              usersByRecentActivity.map((user) => (
                <tr key={user.userId}>
                  <td data-label="사용자 ID">{user.userId}</td>
                  <td data-label="닉네임">{user.nickname ?? "-"}</td>
                  <td data-label="가입일">{formatDateTime(user.createdAt)}</td>
                  <td data-label="가입 경로">
                    {user.oauthProvider ? OAUTH_PROVIDER_LABELS[user.oauthProvider] : "-"}
                  </td>
                  <td data-label="최근 활동">{user.lastActiveAt ? formatDateTime(user.lastActiveAt) : "-"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
