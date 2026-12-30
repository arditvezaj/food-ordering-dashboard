import React, { useState } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUp } from "lucide-react";

import { count, money } from "../lib/format";
import { useApi } from "../lib/hooks";
import { STATUS } from "../lib/orders";
import { cx, Loaded, PageHeader, Segmented } from "../ui";
import { HoursChart, OrderTypes, RevenueChart, TopDishes } from "../ui/charts";

const PERIODS = [
  { value: 7, label: "7 days" },
  { value: 30, label: "30 days" },
  { value: 90, label: "90 days" },
];

function Figure({ label, value, now, before, days }) {
  const change = before ? Math.round(((now - before) / before) * 100) : null;
  const Arrow = change < 0 ? ArrowDown : ArrowUp;
  return (
    <div className="px-5 py-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold tracking-tight">{value}</p>
      <p className="mt-1 flex items-center gap-1 text-xs text-muted">
        {change === null ? (
          `No data for the ${days} days before`
        ) : (
          <>
            {change !== 0 && (
              <Arrow
                size={13}
                aria-label={change < 0 ? "Down" : "Up"}
                className={change < 0 ? "text-bad" : "text-good"}
              />
            )}
            <span
              className={cx(
                "font-semibold",
                change < 0 && "text-bad",
                change > 0 && "text-good"
              )}
            >
              {Math.abs(change)}%
            </span>
            vs previous {days} days
          </>
        )}
      </p>
    </div>
  );
}

const Panel = ({ title, className, children }) => (
  <section className={cx("card p-5", className)}>
    <h2 className="mb-4 font-bold">{title}</h2>
    {children}
  </section>
);

export default function Overview() {
  const [days, setDays] = useState(7);
  const stats = useApi(`/stats/overview?days=${days}`, {
    placeholderData: keepPreviousData,
    refetchInterval: 60_000,
  });

  return (
    <>
      <PageHeader title="Overview">
        <Segmented
          label="Period"
          options={PERIODS}
          value={days}
          onChange={setDays}
        />
      </PageHeader>
      <Loaded query={stats}>
        {(data) => {
          const { current, previous } = data;
          const figure = (key, label, format) => (
            <Figure
              label={label}
              value={format(current[key])}
              now={current[key]}
              before={previous[key]}
              days={data.days}
            />
          );
          return (
            <div
              className={cx(
                "space-y-4 transition-opacity",
                stats.isPlaceholderData && "opacity-60"
              )}
            >
              <div className="card grid divide-line max-sm:divide-y sm:grid-cols-2 xl:grid-cols-4 xl:divide-x">
                {figure("revenue", "Revenue", money)}
                {figure("orders", "Orders", count)}
                {figure("averageOrder", "Average order", money)}
                {figure("customers", "Customers", count)}
              </div>
              <div className="grid gap-4 xl:grid-cols-3">
                <Panel title="Revenue per day" className="xl:col-span-2">
                  <RevenueChart data={data.daily} />
                </Panel>
                <Panel title="In the kitchen now">
                  <InKitchen counts={data.activeByStatus} />
                </Panel>
                <Panel title="Best sellers">
                  <TopDishes data={data.topItems} />
                </Panel>
                <Panel title="Orders by hour">
                  <HoursChart data={data.byHour} />
                </Panel>
                <Panel title="How people order">
                  <OrderTypes data={data.byType} />
                </Panel>
              </div>
            </div>
          );
        }}
      </Loaded>
    </>
  );
}

function InKitchen({ counts }) {
  const steps = [
    "pending",
    "confirmed",
    "preparing",
    "ready",
    "out_for_delivery",
  ];
  return (
    <>
      <dl className="divide-y divide-line">
        {steps.map((status) => (
          <div key={status} className="flex justify-between py-2.5 text-sm">
            <dt>{STATUS[status].label}</dt>
            <dd className="font-bold tabular-nums">
              {counts.find((c) => c.status === status)?.orders ?? 0}
            </dd>
          </div>
        ))}
      </dl>
      <Link
        to="/kitchen"
        className="mt-3 inline-block text-sm font-semibold text-brand hover:underline"
      >
        Open live orders
      </Link>
    </>
  );
}
