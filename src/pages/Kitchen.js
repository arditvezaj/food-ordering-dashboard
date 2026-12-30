import React, { useState } from "react";
import { CalendarClock, ChefHat, Clock, StickyNote } from "lucide-react";

import OrderDrawer, { LineOptions, TypeLabel } from "../features/OrderDrawer";
import { dateTime, duration, minutesSince, time } from "../lib/format";
import { useApi, useNow, useSave } from "../lib/hooks";
import { destination, nextStep } from "../lib/orders";
import { Button, cx, Empty, Loaded, PageHeader, Segmented, stagger } from "../ui";

const COLUMNS = [
  { title: "New", statuses: ["pending"] },
  { title: "Cooking", statuses: ["confirmed", "preparing"] },
  { title: "Ready", statuses: ["ready"] },
  { title: "On the way", statuses: ["out_for_delivery"] },
];

const TYPES = [
  { value: "", label: "All" },
  { value: "delivery", label: "Delivery" },
  { value: "pickup", label: "Pickup" },
  { value: "dine_in", label: "Dine-in" },
];

function Ticket({ order, now, index, onOpen }) {
  const save = useSave({ refresh: ["/orders", "/stats"] });
  const next = nextStep(order);
  const waited = minutesSince(order.createdAt, now);
  const isLate = !order.scheduledFor && new Date(order.estimatedAt) < now;

  return (
    <li
      style={stagger(index)}
      className={cx(
        "card animate-rise p-4 transition-shadow hover:shadow-pop",
        order.status === "pending" && "border-brand"
      )}
    >
      <button
        type="button"
        onClick={() => onOpen(order.id)}
        className="block w-full rounded text-left"
      >
        <span className="flex items-baseline justify-between gap-2">
          <span className="font-display text-lg font-bold">#{order.id}</span>
          <span
            className={cx(
              "flex items-center gap-1 text-[13px] font-semibold tabular-nums",
              isLate ? "text-bad" : "text-muted"
            )}
          >
            <Clock size={13} aria-hidden />
            {duration(waited)}
            {isLate && ", late"}
          </span>
        </span>
        <span className="mt-0.5 flex flex-wrap gap-x-3 text-[13px]">
          <TypeLabel type={order.type} />
          <span className="truncate text-muted">
            {order.type === "dine_in" ? destination(order) : order.customerName}
          </span>
        </span>
        {order.scheduledFor && (
          <span className="mt-2 flex items-center gap-1.5 text-[13px] font-semibold text-info">
            <CalendarClock size={14} aria-hidden />
            For {dateTime(order.scheduledFor)}
          </span>
        )}
      </button>
      <ul className="mt-3 space-y-1.5 border-t border-line pt-3 text-sm">
        {order.items.map((line) => (
          <li key={line.id} className="flex gap-2">
            <span className="w-6 shrink-0 font-bold tabular-nums">
              {line.quantity}×
            </span>
            <span className="min-w-0">
              {line.name}
              <LineOptions line={line} />
            </span>
          </li>
        ))}
      </ul>
      {order.notes && (
        <p className="mt-3 flex gap-1.5 text-[13px] font-medium text-warn">
          <StickyNote size={14} aria-hidden className="mt-0.5 shrink-0" />
          {order.notes}
        </p>
      )}
      {next && (
        <Button
          variant={order.status === "pending" ? "primary" : "secondary"}
          className="mt-4 w-full"
          loading={save.isPending}
          onClick={() =>
            save.mutate({
              path: `/orders/${order.id}/status`,
              method: "PATCH",
              body: { status: next.status },
            })
          }
        >
          {next.label}
        </Button>
      )}
    </li>
  );
}

export default function Kitchen() {
  const orders = useApi("/orders/active", { refetchInterval: 5_000 });
  const [type, setType] = useState("");
  const [open, setOpen] = useState(null);
  const now = useNow(15_000);

  return (
    <>
      <PageHeader title="Live orders">
        {orders.dataUpdatedAt > 0 && (
          <span className="mr-2 text-sm tabular-nums text-muted">
            Updated {time(orders.dataUpdatedAt)}
          </span>
        )}
        <Segmented
          label="Order type"
          options={TYPES}
          value={type}
          onChange={setType}
        />
      </PageHeader>
      <Loaded query={orders}>
        {(all) => {
          const visible = all.filter((o) => !type || o.type === type);
          if (!visible.length) {
            return (
              <Empty icon={ChefHat} title="All caught up">
                New orders show up here on their own.
              </Empty>
            );
          }
          return (
            <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-4">
              {COLUMNS.map(({ title, statuses }) => {
                const column = visible.filter((o) => statuses.includes(o.status));
                return (
                  <section key={title} aria-label={title}>
                    <h2 className="mb-3 flex items-center gap-2 font-bold">
                      {title}
                      <span className="text-sm font-semibold tabular-nums text-muted">
                        {column.length}
                      </span>
                    </h2>
                    <ul className="space-y-3">
                      {column.map((order, i) => (
                        <Ticket
                          key={`${order.id}-${order.status}`}
                          order={order}
                          index={i}
                          now={now}
                          onOpen={setOpen}
                        />
                      ))}
                    </ul>
                    {!column.length && (
                      <p className="rounded-2xl border border-dashed border-line py-8 text-center text-sm text-muted">
                        Nothing here
                      </p>
                    )}
                  </section>
                );
              })}
            </div>
          );
        }}
      </Loaded>
      {open && <OrderDrawer id={open} onClose={() => setOpen(null)} />}
    </>
  );
}
