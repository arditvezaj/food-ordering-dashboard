import React, { useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Minus, Plus, ShoppingBasket } from "lucide-react";

import OptionPicker from "../features/OptionPicker";
import { api } from "../lib/api";
import { money } from "../lib/format";
import { useApi, useDebounced, useSave } from "../lib/hooks";
import {
  Button,
  cx,
  Field,
  IconButton,
  Input,
  Loaded,
  PageHeader,
  Photo,
  SearchInput,
  Segmented,
} from "../ui";

const TYPES = [
  { value: "dine_in", label: "Dine-in" },
  { value: "pickup", label: "Pickup" },
  { value: "delivery", label: "Delivery" },
];

const EMPTY = {
  type: "dine_in",
  tableId: "",
  customerName: "",
  customerPhone: "",
  street: "",
  city: "Prishtina",
  couponCode: "",
  paymentMethod: "cash",
};

export default function NewOrder() {
  const navigate = useNavigate();
  const items = useApi("/menu-items");
  const categories = useApi("/categories");
  const tables = useApi("/tables");
  const [lines, setLines] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [picking, setPicking] = useState(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(0);

  const set = (key) => (event) =>
    setForm({ ...form, [key]: event.target.value });

  const add = (dish, { options = [], notes = "", price = dish.price } = {}) => {
    const key = JSON.stringify([dish.id, options, notes]);
    setLines((current) =>
      current.some((l) => l.key === key)
        ? current.map((l) =>
            l.key === key ? { ...l, quantity: l.quantity + 1 } : l
          )
        : [...current, { key, dish, options, notes, price, quantity: 1 }]
    );
    setPicking(null);
  };
  const change = (key, by) =>
    setLines((current) =>
      current
        .map((l) => (l.key === key ? { ...l, quantity: l.quantity + by } : l))
        .filter((l) => l.quantity > 0)
    );

  const cart = useMemo(
    () => ({
      type: form.type,
      couponCode: form.couponCode.trim() || undefined,
      items: lines.map((l) => ({
        menuItemId: l.dish.id,
        quantity: l.quantity,
        notes: l.notes || undefined,
        options: l.options.map(({ group, choice }) => ({ group, choice })),
      })),
    }),
    [form.type, form.couponCode, lines]
  );
  const quoted = useDebounced(cart, 200);
  const quote = useQuery({
    queryKey: ["quote", quoted],
    queryFn: () => api("/orders/quote", { method: "POST", body: quoted }),
    enabled: quoted.items.length > 0,
    placeholderData: keepPreviousData,
  });

  const save = useSave({
    refresh: ["/orders", "/stats"],
    success: (order) => `Order #${order.id} sent to the kitchen`,
    onSuccess: () => navigate("/kitchen"),
  });

  const missing =
    (!lines.length && "Add a dish to start") ||
    (form.type === "dine_in" && !form.tableId && "Choose a table") ||
    (form.type === "delivery" &&
      (!form.street.trim() || !form.city.trim()) &&
      "Add the delivery address");

  const submit = () =>
    save.mutate({
      path: "/orders",
      method: "POST",
      body: {
        ...cart,
        source: "pos",
        paymentMethod: form.paymentMethod,
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        tableId: form.type === "dine_in" ? Number(form.tableId) : undefined,
        address:
          form.type === "delivery"
            ? { street: form.street, city: form.city }
            : undefined,
      },
    });

  const total = quote.data && lines.length > 0 ? quote.data : null;

  return (
    <>
      <PageHeader title="New order" />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <section aria-label="Dishes" className="min-w-0">
          <div className="mb-4 flex flex-wrap gap-2">
            <SearchInput
              label="Find a dish"
              value={search}
              onChange={setSearch}
              className="w-full sm:w-60"
            />
            <Segmented
              label="Category"
              value={category}
              onChange={setCategory}
              options={[
                { value: 0, label: "All" },
                ...(categories.data ?? []).map((c) => ({
                  value: c.id,
                  label: c.name,
                })),
              ]}
            />
          </div>
          <Loaded query={items}>
            {(dishes) => (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 2xl:grid-cols-4">
                {dishes
                  .filter(
                    (d) =>
                      (!category || d.categoryId === category) &&
                      d.name.toLowerCase().includes(search.trim().toLowerCase())
                  )
                  .map((dish) => (
                    <button
                      key={dish.id}
                      type="button"
                      disabled={!dish.isAvailable}
                      onClick={() =>
                        dish.optionGroups.length ? setPicking(dish) : add(dish)
                      }
                      className="card group animate-fade overflow-hidden text-left transition hover:border-muted active:scale-[0.98] disabled:opacity-50"
                    >
                      <Photo src={dish.imageUrl} className="h-24 w-full" />
                      <span className="block px-3 pt-2.5 text-sm font-semibold leading-snug">
                        {dish.name}
                      </span>
                      <span className="block px-3 pb-3 pt-0.5 text-sm tabular-nums text-muted">
                        {dish.isAvailable ? money(dish.price) : "Sold out"}
                      </span>
                    </button>
                  ))}
              </div>
            )}
          </Loaded>
        </section>

        <section aria-label="Order" className="card min-w-0 p-5 xl:sticky xl:top-24">
          <Segmented
            label="Order type"
            options={TYPES}
            value={form.type}
            onChange={(type) => setForm({ ...form, type })}
          />
          {lines.length ? (
            <ul className="my-4 max-h-72 divide-y divide-line overflow-y-auto border-y border-line">
              {lines.map((line) => (
                <li
                  key={line.key}
                  className="flex animate-fade items-center gap-2 py-2.5 text-sm"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{line.dish.name}</p>
                    <p className="text-[13px] text-muted">
                      {[...line.options.map((o) => o.choice), line.notes]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    <p className="tabular-nums text-muted">
                      {money(line.price * line.quantity)}
                    </p>
                  </div>
                  <IconButton
                    icon={Minus}
                    label={`Remove one ${line.dish.name}`}
                    onClick={() => change(line.key, -1)}
                  />
                  <span className="w-5 text-center font-bold tabular-nums">
                    {line.quantity}
                  </span>
                  <IconButton
                    icon={Plus}
                    label={`Add one ${line.dish.name}`}
                    onClick={() => change(line.key, 1)}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <div className="my-4 flex flex-col items-center rounded-xl border border-dashed border-line py-10 text-sm text-muted">
              <ShoppingBasket size={24} aria-hidden className="mb-2" />
              Tap a dish to add it
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            {form.type === "dine_in" && (
              <Field label="Table" className="col-span-2">
                <select
                  className="field"
                  value={form.tableId}
                  onChange={set("tableId")}
                >
                  <option value="">Choose a table</option>
                  {tables.data
                    ?.filter((t) => t.isActive)
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.seats} seats)
                      </option>
                    ))}
                </select>
              </Field>
            )}
            <Field label="Name">
              <Input
                value={form.customerName}
                maxLength={80}
                onChange={set("customerName")}
              />
            </Field>
            <Field label="Phone">
              <Input
                type="tel"
                maxLength={30}
                value={form.customerPhone}
                onChange={set("customerPhone")}
              />
            </Field>
            {form.type === "delivery" && (
              <>
                <Field label="Street">
                  <Input
                    value={form.street}
                    maxLength={120}
                    onChange={set("street")}
                  />
                </Field>
                <Field label="City">
                  <Input
                    value={form.city}
                    maxLength={60}
                    onChange={set("city")}
                  />
                </Field>
              </>
            )}
            <Field
              label="Discount code"
              error={lines.length ? quote.data?.couponError : undefined}
            >
              <Input
                value={form.couponCode}
                maxLength={20}
                className="uppercase"
                onChange={set("couponCode")}
              />
            </Field>
            <Field label="Payment">
              <select
                className="field"
                value={form.paymentMethod}
                onChange={set("paymentMethod")}
              >
                <option value="cash">Cash</option>
                <option value="card">Card</option>
              </select>
            </Field>
          </div>

          {quote.error && lines.length > 0 && (
            <p className="mt-3 text-sm text-bad">{quote.error.message}</p>
          )}
          {total && (
            <dl
              className={cx(
                "mt-4 space-y-1 text-sm transition-opacity",
                quote.isFetching && "opacity-60"
              )}
            >
              {[
                ["Subtotal", total.subtotal],
                ["Discount", -total.couponDiscount],
                ["Delivery", total.deliveryFee],
                [`Tax ${total.taxRate}%`, total.tax],
              ]
                .filter(([, value]) => value)
                .map(([label, value]) => (
                  <div key={label} className="flex justify-between text-muted">
                    <dt>{label}</dt>
                    <dd className="tabular-nums">{money(value)}</dd>
                  </div>
                ))}
              <div className="flex justify-between text-lg font-bold">
                <dt>Total</dt>
                <dd className="tabular-nums">{money(total.total)}</dd>
              </div>
            </dl>
          )}
          <Button
            variant="primary"
            className="mt-4 w-full"
            disabled={Boolean(missing)}
            loading={save.isPending}
            onClick={submit}
          >
            {missing || "Send to kitchen"}
          </Button>
        </section>
      </div>
      {picking && (
        <OptionPicker
          dish={picking}
          onClose={() => setPicking(null)}
          onAdd={(choice) => add(picking, choice)}
        />
      )}
    </>
  );
}
