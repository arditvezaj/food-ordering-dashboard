import React, { useEffect, useRef, useState } from "react";

import { count, dayLabel, money, moneyShort, plural } from "../lib/format";
import { TYPE } from "../lib/orders";

function useWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width)
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

/** Rounds up to a clean axis maximum split into four steps. */
function axis(max) {
  const raw = Math.max(max, 1) / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].find((m) => m * power >= raw) * power;
  const count = Math.max(1, Math.ceil(max / step));
  return Array.from({ length: count + 1 }, (_, i) => i * step);
}

const Tooltip = ({ x, width, children }) => (
  <div
    className="pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-lg bg-ink px-3 py-2 text-xs text-canvas shadow-pop"
    style={
      x > width / 2 ? { right: width - x + 12 } : { left: x + 12 }
    }
  >
    {children}
  </div>
);

const TableView = ({ caption, head, rows }) => (
  <table className="sr-only">
    <caption>{caption}</caption>
    <thead>
      <tr>
        {head.map((h) => (
          <th key={h}>{h}</th>
        ))}
      </tr>
    </thead>
    <tbody>
      {rows.map((row) => (
        <tr key={row[0]}>
          {row.map((cell, i) => (
            <td key={i}>{cell}</td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

export function RevenueChart({ data }) {
  const [ref, width] = useWidth();
  const [active, setActive] = useState(null);
  const height = 240;
  const pad = { top: 12, right: 12, bottom: 26, left: 52 };
  const ticks = axis(Math.max(...data.map((d) => d.revenue)));
  const top = ticks[ticks.length - 1];
  const plotW = Math.max(0, width - pad.left - pad.right);
  const plotH = height - pad.top - pad.bottom;
  const x = (i) => pad.left + (plotW * i) / (data.length - 1);
  const y = (v) => pad.top + plotH * (1 - v / top);
  const line = data
    .map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d.revenue)}`)
    .join("");
  const labelEvery = Math.ceil(data.length / Math.max(2, plotW / 72));

  const track = (event) => {
    const { left } = ref.current.getBoundingClientRect();
    const index = Math.round(
      ((event.clientX - left - pad.left) / plotW) * (data.length - 1)
    );
    setActive(Math.min(data.length - 1, Math.max(0, index)));
  };
  const step = (event) => {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!move) return;
    event.preventDefault();
    setActive((i) =>
      Math.min(data.length - 1, Math.max(0, (i ?? data.length) + move))
    );
  };
  const point = active === null ? null : data[active];

  return (
    <div ref={ref} className="relative">
      {width > 0 && (
        <svg
          width={width}
          height={height}
          role="img"
          tabIndex={0}
          aria-label="Revenue per day. Use the arrow keys to read each day."
          onPointerMove={track}
          onPointerLeave={() => setActive(null)}
          onKeyDown={step}
          onBlur={() => setActive(null)}
          className="block touch-pan-y rounded-lg"
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={y(tick)}
                y2={y(tick)}
                stroke="rgb(var(--line))"
              />
              <text
                x={pad.left - 10}
                y={y(tick) + 4}
                textAnchor="end"
                className="fill-muted text-[11px] tabular-nums"
              >
                {moneyShort(tick)}
              </text>
            </g>
          ))}
          {data.map(
            (d, i) =>
              i % labelEvery === 0 && (
                <text
                  key={d.date}
                  x={x(i)}
                  y={height - 6}
                  textAnchor={
                    i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"
                  }
                  className="fill-muted text-[11px]"
                >
                  {dayLabel(d.date)}
                </text>
              )
          )}
          <path
            key={`area-${data.length}`}
            d={`${line}L${x(data.length - 1)},${y(0)}L${x(0)},${y(0)}Z`}
            fill="var(--series-1)"
            opacity={0.1}
            className="animate-fade"
          />
          <path
            key={`line-${data.length}`}
            d={line}
            fill="none"
            stroke="var(--series-1)"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            className="animate-draw"
          />
          {point && (
            <>
              <line
                x1={x(active)}
                x2={x(active)}
                y1={pad.top}
                y2={y(0)}
                stroke="rgb(var(--muted))"
              />
              <circle
                cx={x(active)}
                cy={y(point.revenue)}
                r={5}
                fill="var(--series-1)"
                stroke="rgb(var(--surface))"
                strokeWidth={2}
              />
            </>
          )}
        </svg>
      )}
      {point && (
        <Tooltip x={x(active)} width={width}>
          <div className="opacity-70">{dayLabel(point.date)}</div>
          <div className="mt-0.5 text-sm font-bold">{money(point.revenue)}</div>
          <div>{plural(point.orders, "order")}</div>
        </Tooltip>
      )}
      <TableView
        caption="Revenue per day"
        head={["Day", "Revenue", "Orders"]}
        rows={data.map((d) => [d.date, money(d.revenue), d.orders])}
      />
    </div>
  );
}

const hourLabel = (hour) => `${String(hour).padStart(2, "0")}:00`;

export function HoursChart({ data }) {
  const [active, setActive] = useState(null);
  const used = data.filter((d) => d.orders > 0).map((d) => d.hour);
  if (!used.length) {
    return <p className="py-10 text-center text-sm text-muted">No orders yet</p>;
  }
  const visible = data.filter(
    (d) => d.hour >= Math.min(...used) && d.hour <= Math.max(...used)
  );
  const max = Math.max(...visible.map((d) => d.orders));
  const peak = visible.find((d) => d.orders === max);

  return (
    <div>
      <div className="flex h-40 items-end border-b border-line">
        {visible.map((d, i) => (
          <div
            key={d.hour}
            onPointerEnter={() => setActive(d)}
            onPointerLeave={() => setActive(null)}
            className="relative flex h-full flex-1 items-end justify-center px-px"
          >
            {d === peak && !active && (
              <span
                className="absolute text-xs font-semibold tabular-nums"
                style={{ bottom: "calc(86% + 4px)" }}
              >
                {d.orders}
              </span>
            )}
            {active === d && (
              <span className="absolute bottom-full z-10 mb-1 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-xs text-canvas shadow-pop">
                {hourLabel(d.hour)} · <b>{plural(d.orders, "order")}</b>
              </span>
            )}
            <div
              className="w-full max-w-[24px] origin-bottom animate-grow-up rounded-t"
              style={{
                height: `${(d.orders / max) * 86}%`,
                background: "var(--series-1)",
                opacity: active && active !== d ? 0.45 : 1,
                animationDelay: `${i * 25}ms`,
                transition: "opacity 0.15s",
              }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex text-[11px] tabular-nums text-muted" aria-hidden>
        {visible.map((d, i) => (
          <span key={d.hour} className="flex-1 text-center">
            {i % 3 === 0 ? String(d.hour).padStart(2, "0") : ""}
          </span>
        ))}
      </div>
      <TableView
        caption="Orders by hour"
        head={["Hour", "Orders"]}
        rows={visible.map((d) => [hourLabel(d.hour), d.orders])}
      />
    </div>
  );
}

export function TopDishes({ data }) {
  if (!data.length) {
    return <p className="py-10 text-center text-sm text-muted">No orders yet</p>;
  }
  const max = data[0].quantity;
  return (
    <ol className="space-y-3">
      {data.map((d, i) => (
        <li key={d.name} title={`${money(d.revenue)} revenue`}>
          <div className="mb-1 flex justify-between gap-3 text-sm">
            <span className="truncate font-medium">{d.name}</span>
            <span className="tabular-nums text-muted">
              {count(d.quantity)} sold
            </span>
          </div>
          <div
            className="h-2 origin-left animate-grow rounded-r"
            style={{
              width: `${(d.quantity / max) * 100}%`,
              background: "var(--series-1)",
              animationDelay: `${i * 60}ms`,
            }}
          />
        </li>
      ))}
    </ol>
  );
}

const TYPE_COLOR = {
  delivery: "var(--series-1)",
  pickup: "var(--series-2)",
  dine_in: "var(--series-3)",
};

export function OrderTypes({ data }) {
  const total = data.reduce((sum, d) => sum + d.orders, 0);
  if (!total) {
    return <p className="py-6 text-center text-sm text-muted">No orders yet</p>;
  }
  const rows = Object.keys(TYPE).map((type) => ({
    type,
    orders: data.find((d) => d.type === type)?.orders ?? 0,
  }));
  return (
    <div>
      <div className="flex h-2 origin-left animate-grow gap-0.5" aria-hidden>
        {rows
          .filter((r) => r.orders)
          .map((r) => (
            <div
              key={r.type}
              className="first:rounded-l-full last:rounded-r-full"
              style={{ flexGrow: r.orders, background: TYPE_COLOR[r.type] }}
            />
          ))}
      </div>
      <dl className="mt-4 space-y-2 text-sm">
        {rows.map((r) => (
          <div key={r.type} className="flex items-center gap-2">
            <span
              aria-hidden
              className="h-2.5 w-2.5 rounded-sm"
              style={{ background: TYPE_COLOR[r.type] }}
            />
            <dt className="flex-1">{TYPE[r.type].label}</dt>
            <dd className="tabular-nums text-muted">
              {count(r.orders)} ({Math.round((r.orders / total) * 100)}%)
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
