import React, { useState } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, ReceiptText } from "lucide-react";

import OrderDrawer, { StatusBadge, TypeLabel } from "../features/OrderDrawer";
import { date, money, plural, time } from "../lib/format";
import { useApi, useDebounced } from "../lib/hooks";
import { STATUS, TYPE } from "../lib/orders";
import { cx, Empty, IconButton, Loaded, PageHeader, SearchInput } from "../ui";

export default function Orders() {
  const [filters, setFilters] = useState({ search: "", status: "", type: "" });
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null);
  const search = useDebounced(filters.search);

  const params = new URLSearchParams(
    Object.entries({ ...filters, search, page }).filter(([, v]) => v)
  );
  const orders = useApi(`/orders?${params}`, {
    placeholderData: keepPreviousData,
  });

  const set = (key, value) => {
    setFilters({ ...filters, [key]: value });
    setPage(1);
  };
  const select = (key, label, options) => (
    <select
      aria-label={label}
      value={filters[key]}
      onChange={(e) => set(key, e.target.value)}
      className="field w-auto"
    >
      <option value="">{label}</option>
      {Object.entries(options).map(([value, option]) => (
        <option key={value} value={value}>
          {option.label}
        </option>
      ))}
    </select>
  );

  return (
    <>
      <PageHeader title="Order history" />
      <div className="mb-4 flex flex-wrap gap-2">
        <SearchInput
          label="Number, name or phone"
          value={filters.search}
          onChange={(value) => set("search", value)}
          className="w-full sm:w-72"
        />
        {select("status", "Any status", STATUS)}
        {select("type", "Any type", TYPE)}
      </div>
      <Loaded query={orders}>
        {({ data, total, pages }) =>
          data.length ? (
            <div
              className={cx(
                "card overflow-hidden transition-opacity",
                orders.isPlaceholderData && "opacity-60"
              )}
            >
              <div className="overflow-x-auto">
                <table className="w-full min-w-[44rem] text-left text-sm">
                  <thead className="border-b border-line text-[13px] text-muted">
                    <tr>
                      {["Order", "Customer", "Type", "Status", "Placed"].map(
                        (h) => (
                          <th key={h} className="px-5 py-3 font-medium">
                            {h}
                          </th>
                        )
                      )}
                      <th className="px-5 py-3 text-right font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {data.map((order) => (
                      <tr
                        key={order.id}
                        onClick={() => setOpen(order.id)}
                        className="cursor-pointer transition-colors hover:bg-sunken/60"
                      >
                        <td className="px-5 py-3">
                          <button
                            type="button"
                            className="font-bold tabular-nums hover:underline"
                          >
                            #{order.id}
                          </button>
                        </td>
                        <td className="px-5 py-3">{order.customerName}</td>
                        <td className="px-5 py-3">
                          <TypeLabel type={order.type} />
                        </td>
                        <td className="px-5 py-3">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="whitespace-nowrap px-5 py-3 tabular-nums text-muted">
                          {date(order.createdAt)}, {time(order.createdAt)}
                        </td>
                        <td className="px-5 py-3 text-right font-semibold tabular-nums">
                          {money(order.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between border-t border-line px-5 py-2.5 text-sm text-muted">
                {plural(total, "order")}
                <div className="flex items-center gap-1">
                  <IconButton
                    icon={ChevronLeft}
                    label="Previous page"
                    disabled={page <= 1}
                    onClick={() => setPage(page - 1)}
                  />
                  <span className="tabular-nums">
                    {page} of {pages}
                  </span>
                  <IconButton
                    icon={ChevronRight}
                    label="Next page"
                    disabled={page >= pages}
                    onClick={() => setPage(page + 1)}
                  />
                </div>
              </div>
            </div>
          ) : (
            <Empty icon={ReceiptText} title="No orders match">
              Try another search or clear the filters.
            </Empty>
          )
        }
      </Loaded>
      {open && <OrderDrawer id={open} onClose={() => setOpen(null)} />}
    </>
  );
}
