import React from "react";

import useForm from "../features/useForm";
import { useApi, useSave } from "../lib/hooks";
import { Button, Field, Input, Loaded, PageHeader, Switch } from "../ui";

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const WEEK = [1, 2, 3, 4, 5, 6, 0];
const NUMBERS = [
  "taxRate",
  "deliveryFee",
  "freeDeliveryFrom",
  "minDeliveryOrder",
  "deliveryMinutes",
  "pointsPerEuro",
  "pointValue",
];

const Section = ({ title, note, children }) => (
  <section className="grid gap-4 border-b border-line py-8 first:pt-0 lg:grid-cols-[16rem_1fr] lg:gap-10">
    <div>
      <h2 className="font-bold">{title}</h2>
      <p className="mt-1 text-sm text-muted">{note}</p>
    </div>
    <div>{children}</div>
  </section>
);

function SettingsForm({ settings }) {
  const { values, set, bind } = useForm(settings);
  const save = useSave({ refresh: ["/settings"], success: "Settings saved" });
  const number = (key, label, props) => (
    <Field label={label} hint={props?.hint}>
      <Input
        type="number"
        min="0"
        step="0.01"
        required
        {...props}
        hint={undefined}
        {...bind(key)}
      />
    </Field>
  );
  const setDay = (day, patch) =>
    set(
      "hours",
      values.hours.map((h, i) => (i === day ? { ...h, ...patch } : h))
    );

  const submit = (event) => {
    event.preventDefault();
    const { id, isOpen, acceptingOrders, ...body } = values;
    NUMBERS.forEach((key) => (body[key] = Number(body[key])));
    save.mutate({ path: "/settings", method: "PATCH", body });
  };

  return (
    <form onSubmit={submit} className="max-w-5xl">
      <Section title="Restaurant" note="Shown in the app and on receipts.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name">
            <Input required maxLength={80} {...bind("restaurantName")} />
          </Field>
          <Field label="Phone">
            <Input type="tel" maxLength={30} {...bind("phone")} />
          </Field>
          <Field label="Address" className="sm:col-span-2">
            <Input maxLength={200} {...bind("address")} />
          </Field>
        </div>
      </Section>
      <Section title="Ways to order" note="Turn off anything you don't offer.">
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          {[
            ["deliveryEnabled", "Delivery"],
            ["pickupEnabled", "Pickup"],
            ["dineInEnabled", "Dine-in"],
          ].map(([key, label]) => (
            <Switch
              key={key}
              label={label}
              checked={values[key]}
              onChange={(on) => set(key, on)}
            />
          ))}
        </div>
      </Section>
      <Section
        title="Opening hours"
        note="Outside these hours customers can only schedule orders. A closing time earlier than opening runs past midnight."
      >
        <ul className="space-y-2">
          {WEEK.map((day) => {
            const hours = values.hours[day];
            return (
              <li key={day} className="flex min-h-[2.5rem] flex-wrap items-center gap-3">
                <span className="w-24 text-sm font-semibold">{DAYS[day]}</span>
                <Switch
                  hideLabel
                  label={`Open on ${DAYS[day]}`}
                  checked={!hours.closed}
                  onChange={(open) => setDay(day, { closed: !open })}
                />
                {hours.closed ? (
                  <span className="text-sm text-muted">Closed</span>
                ) : (
                  <span className="flex animate-fade items-center gap-2 text-sm">
                    {["open", "close"].map((edge) => (
                      <React.Fragment key={edge}>
                        {edge === "close" && "to"}
                        <Input
                          type="time"
                          required
                          aria-label={`${DAYS[day]} ${edge}`}
                          className="!w-32"
                          value={hours[edge]}
                          onChange={(e) =>
                            setDay(day, { [edge]: e.target.value })
                          }
                        />
                      </React.Fragment>
                    ))}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </Section>
      <Section title="Prices and delivery" note="Used for every new order.">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {number("taxRate", "Tax (%)", { max: 100 })}
          {number("deliveryFee", "Delivery fee (€)")}
          {number("deliveryMinutes", "Delivery time (min)", { step: 1, max: 240 })}
          {number("minDeliveryOrder", "Delivery minimum (€)")}
          {number("freeDeliveryFrom", "Free delivery from (€)", {
            hint: "0 turns this off",
          })}
        </div>
      </Section>
      <Section title="Loyalty points" note="Earned when an order is completed.">
        <div className="grid gap-4 sm:grid-cols-2">
          {number("pointsPerEuro", "Points per euro spent")}
          {number("pointValue", "Value of one point (€)", {
            hint: `100 points = €${(100 * Number(values.pointValue)).toFixed(2)}`,
          })}
        </div>
      </Section>
      <div className="sticky bottom-0 flex justify-end bg-canvas py-4">
        <Button variant="primary" type="submit" loading={save.isPending}>
          Save settings
        </Button>
      </div>
    </form>
  );
}

export default function Settings() {
  const settings = useApi("/settings");
  return (
    <>
      <PageHeader title="Settings" />
      <Loaded query={settings}>
        {(data) => <SettingsForm settings={data} />}
      </Loaded>
    </>
  );
}
