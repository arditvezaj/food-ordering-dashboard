import React, { useState } from "react";
import { MapPin, Phone, Printer, StickyNote } from "lucide-react";

import { dateTime, money, time } from "../lib/format";
import { useApi, useSave } from "../lib/hooks";
import { destination, isActive, nextStep, STATUS, TYPE } from "../lib/orders";
import { Badge, Button, Confirm, Drawer, Field, Input, Loaded, Switch } from "../ui";

export const StatusBadge = ({ status }) => (
  <Badge tone={STATUS[status].tone}>{STATUS[status].label}</Badge>
);

export const TypeLabel = ({ type }) => {
  const { icon: Icon, label } = TYPE[type];
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <Icon size={15} aria-hidden className="text-muted" />
      {label}
    </span>
  );
};

export const LineOptions = ({ line }) => (
  <>
    {line.options.length > 0 && (
      <span className="block text-[13px] text-muted">
        {line.options.map((o) => o.choice).join(", ")}
      </span>
    )}
    {line.notes && (
      <span className="block text-[13px] font-medium text-warn">
        {line.notes}
      </span>
    )}
  </>
);

const Totals = ({ order }) => {
  const rows = [
    ["Subtotal", order.subtotal],
    [`Code ${order.couponCode}`, -order.couponDiscount],
    [`${order.pointsRedeemed} points`, -order.pointsDiscount],
    ["Delivery", order.deliveryFee],
    ["Tax", order.tax],
    ["Tip", order.tip],
  ].filter(([label, value]) => value || label === "Subtotal");
  return (
    <dl className="space-y-1.5 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between text-muted">
          <dt>{label}</dt>
          <dd className="tabular-nums">{money(value)}</dd>
        </div>
      ))}
      <div className="flex justify-between pt-1.5 text-base font-bold">
        <dt>Total</dt>
        <dd className="tabular-nums">{money(order.total)}</dd>
      </div>
    </dl>
  );
};

/** Hidden on screen; the print stylesheet shows only this. */
const Receipt = ({ order, settings }) => (
  <div id="print-area" className="hidden p-4 font-mono text-sm">
    <p className="text-center text-lg font-bold">{settings?.restaurantName}</p>
    <p className="text-center">{settings?.address}</p>
    <p className="mt-4">
      Order #{order.id} · {TYPE[order.type].label}
      <br />
      {dateTime(order.createdAt)}
      <br />
      {order.customerName}
      {order.customerPhone && `, ${order.customerPhone}`}
      <br />
      {destination(order)}
    </p>
    <hr className="my-3 border-black" />
    {order.items.map((line) => (
      <p key={line.id} className="flex justify-between gap-4">
        <span>
          {line.quantity} x {line.name}
          {line.options.length > 0 &&
            ` (${line.options.map((o) => o.choice).join(", ")})`}
          {line.notes && ` - ${line.notes}`}
        </span>
        <span>{money(line.unitPrice * line.quantity)}</span>
      </p>
    ))}
    <hr className="my-3 border-black" />
    <Totals order={order} />
    {order.notes && <p className="mt-3">Note: {order.notes}</p>}
  </div>
);

export default function OrderDrawer({ id, onClose }) {
  const query = useApi(`/orders/${id}`);
  const settings = useApi("/settings");
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState("");
  const save = useSave({
    refresh: ["/orders", "/stats"],
    onSuccess: () => setCancelling(false),
  });
  const order = query.data;
  const next = order && nextStep(order);

  const setStatus = (status, why) =>
    save.mutate({
      path: `/orders/${id}/status`,
      method: "PATCH",
      body: { status, reason: why },
    });

  return (
    <Drawer
      title={`Order #${id}`}
      onClose={onClose}
      footer={
        order && (
          <>
            <Button icon={Printer} onClick={() => window.print()}>
              Print
            </Button>
            {isActive(order) && (
              <Button variant="danger" onClick={() => setCancelling(true)}>
                Cancel order
              </Button>
            )}
            {next && (
              <Button
                variant="primary"
                loading={save.isPending}
                onClick={() => setStatus(next.status)}
              >
                {next.label}
              </Button>
            )}
          </>
        )
      }
    >
      <Loaded query={query}>
        {(data) => (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <StatusBadge status={data.status} />
              <TypeLabel type={data.type} />
              <span className="text-muted">{dateTime(data.createdAt)}</span>
            </div>
            {data.cancelReason && (
              <p className="text-sm text-bad">{data.cancelReason}</p>
            )}

            <div className="space-y-1.5 text-sm">
              <p className="text-base font-bold">{data.customerName}</p>
              {data.customerPhone && (
                <p className="flex items-center gap-2">
                  <Phone size={15} aria-hidden className="text-muted" />
                  <a href={`tel:${data.customerPhone}`} className="hover:underline">
                    {data.customerPhone}
                  </a>
                </p>
              )}
              <p className="flex items-center gap-2">
                <MapPin size={15} aria-hidden className="text-muted" />
                {data.address
                  ? [data.address.street, data.address.city, data.address.details]
                      .filter(Boolean)
                      .join(", ")
                  : destination(data)}
              </p>
              {data.notes && (
                <p className="flex items-start gap-2 font-medium text-warn">
                  <StickyNote size={15} aria-hidden className="mt-0.5 shrink-0" />
                  {data.notes}
                </p>
              )}
              {data.scheduledFor && (
                <p className="font-semibold">
                  Scheduled for {dateTime(data.scheduledFor)}
                </p>
              )}
            </div>

            <ul className="divide-y divide-line border-y border-line">
              {data.items.map((line) => (
                <li key={line.id} className="flex gap-3 py-3 text-sm">
                  <span className="w-7 font-bold tabular-nums">
                    {line.quantity}×
                  </span>
                  <span className="flex-1">
                    <span className="font-semibold">{line.name}</span>
                    <LineOptions line={line} />
                  </span>
                  <span className="tabular-nums">
                    {money(line.unitPrice * line.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <Totals order={data} />

            <div className="flex items-center justify-between rounded-xl bg-sunken px-4 py-3">
              <span className="text-sm">
                {data.paymentMethod === "card" ? "Card in person" : "Cash"}
              </span>
              <Switch
                label={data.isPaid ? "Paid" : "Not paid"}
                checked={data.isPaid}
                disabled={save.isPending}
                onChange={(isPaid) =>
                  save.mutate({
                    path: `/orders/${id}/paid`,
                    method: "PATCH",
                    body: { isPaid },
                  })
                }
              />
            </div>

            <ol className="space-y-2 text-sm">
              {data.statusHistory.map((step) => (
                <li key={step.at + step.status} className="flex justify-between">
                  <span>{STATUS[step.status].label}</span>
                  <span className="tabular-nums text-muted">{time(step.at)}</span>
                </li>
              ))}
            </ol>
            <Receipt order={data} settings={settings.data} />
          </div>
        )}
      </Loaded>
      {cancelling && (
        <Confirm
          title={`Cancel order #${id}?`}
          action="Cancel order"
          loading={save.isPending}
          onClose={() => setCancelling(false)}
          onConfirm={() => setStatus("cancelled", reason)}
        >
          <p className="mb-4">
            The customer is notified, and any points or code they used are given
            back.
          </p>
          <Field label="Reason for the customer (optional)">
            <Input
              value={reason}
              maxLength={200}
              onChange={(e) => setReason(e.target.value)}
            />
          </Field>
        </Confirm>
      )}
    </Drawer>
  );
}
