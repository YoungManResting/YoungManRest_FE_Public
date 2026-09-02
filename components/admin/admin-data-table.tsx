import type { ReactNode } from "react";

type AdminDataTableColumn = {
  label: string;
  className?: string;
};

export function AdminDataTable<Row extends { id: number | string }>({
  columns,
  rows,
  renderCells,
  emptyMessage,
  fixedLayout = false,
}: {
  columns: AdminDataTableColumn[];
  rows: Row[];
  renderCells: (row: Row) => ReactNode[];
  emptyMessage: string;
  fixedLayout?: boolean;
}) {
  return (
    <div className="w-full max-w-full overflow-x-auto overflow-y-visible bg-white [scrollbar-gutter:stable] [-webkit-overflow-scrolling:touch]">
      <table
        className={`w-full min-w-full border-separate border-spacing-0 text-base text-slate-900 [&_th]:border-0 [&_th]:border-b [&_th]:border-slate-200 [&_th]:px-4 [&_th]:py-2.5 [&_th]:text-left [&_th]:align-top [&_th]:font-semibold [&_th]:text-slate-700 [&_td]:border-0 [&_td]:border-b [&_td]:border-slate-200 [&_td]:px-4 [&_td]:py-2.5 [&_td]:align-top [&_td]:break-words [&_td]:whitespace-normal [&_tbody_tr:last-child_td]:border-b-0 [&_thead_th]:sticky [&_thead_th]:top-0 [&_thead_th]:z-0 [&_thead_th]:bg-slate-50 [&_tbody_tr:nth-child(even)]:bg-slate-50/70 [&_tbody_tr:hover]:bg-blue-50/50 max-sm:[&_thead]:hidden max-sm:[&_td]:flex max-sm:[&_td]:items-start max-sm:[&_td]:gap-3 max-sm:[&_td]:border-0 max-sm:[&_td]:p-0 max-sm:[&_td]:text-base max-sm:[&_td::before]:shrink-0 max-sm:[&_td::before]:basis-[40%] max-sm:[&_td::before]:font-semibold max-sm:[&_td::before]:content-[attr(data-label)] max-sm:[&_tbody_tr]:grid max-sm:[&_tbody_tr]:grid-cols-[minmax(0,1fr)] max-sm:[&_tbody_tr]:gap-3 max-sm:[&_tbody_tr]:border-b max-sm:[&_tbody_tr]:border-slate-200 max-sm:[&_tbody_tr]:bg-white max-sm:[&_tbody_tr]:p-4 max-sm:[&_tbody_tr:last-child]:border-b-0 max-sm:[&_tbody_tr:nth-child(even)]:bg-white ${fixedLayout ? "table-fixed" : ""}`}
      >
        <colgroup>
          {columns.map((column) => (
            <col className={column.className} key={column.label} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {columns.map((column) => (
              <th className={column.className} key={column.label} scope="col">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td className="border px-3 py-2 text-center" colSpan={columns.length}>
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row.id}>
                {renderCells(row).map((cell, index) => (
                  <td
                    className={columns[index]?.className}
                    data-label={columns[index]?.label}
                    key={columns[index]?.label}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
