import React, { useState } from "react";
import { Plus, Send, Tag } from "lucide-react";

import CouponForm from "../features/CouponForm";
import OfferForm from "../features/OfferForm";
import useForm from "../features/useForm";
import { date, money, plural } from "../lib/format";
import { useApi, useSave } from "../lib/hooks";
import {
  Badge,
  Button,
  Empty,
  Field,
  Input,
  Loaded,
  PageHeader,
  Photo,
  stagger,
} from "../ui";

const state = (isActive, end) =>
  end && new Date(end) <= new Date() ? (
    <Badge>Ended</Badge>
  ) : isActive ? (
    <Badge tone="good">Active</Badge>
  ) : (
    <Badge>Off</Badge>
  );

const SectionHeader = ({ title, children }) => (
  <div className="mb-3 flex items-center justify-between">
    <h2 className="text-lg font-bold">{title}</h2>
    {children}
  </div>
);

function Broadcast() {
  const form = useForm({ title: "", body: "" });
  const send = useSave({
    success: ({ sent }) => `Sent to ${plural(sent, "customer")}`,
    onSuccess: () => {
      form.set("title", "");
      form.set("body", "");
    },
  });
  return (
    <form
      className="card space-y-4 p-5"
      onSubmit={(event) => {
        event.preventDefault();
        send.mutate({
          path: "/notifications/broadcast",
          method: "POST",
          body: form.values,
        });
      }}
    >
      <Field label="Title">
        <Input required maxLength={60} {...form.bind("title")} />
      </Field>
      <Field label="Message">
        <textarea
          rows={3}
          required
          maxLength={200}
          className="field"
          {...form.bind("body")}
        />
      </Field>
      <Button type="submit" icon={Send} loading={send.isPending}>
        Send to all customers
      </Button>
    </form>
  );
}

export default function Promotions() {
  const offers = useApi("/offers?all=true");
  const coupons = useApi("/coupons");
  const categories = useApi("/categories?all=true");
  const [editing, setEditing] = useState(null);

  return (
    <>
      <PageHeader title="Promotions" />
      <section className="mb-10">
        <SectionHeader title="Offers">
          <Button
            icon={Plus}
            disabled={!categories.data?.length}
            onClick={() => setEditing({ offer: null })}
          >
            Offer
          </Button>
        </SectionHeader>
        <Loaded query={offers}>
          {(list) =>
            list.length ? (
              <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((offer, i) => (
                  <li key={offer.id} style={stagger(i)} className="animate-rise">
                    <button
                      type="button"
                      onClick={() => setEditing({ offer })}
                      className="card group block w-full overflow-hidden text-left transition-shadow hover:shadow-pop"
                    >
                      <Photo src={offer.imageUrl} className="h-36 w-full" />
                      <span className="block p-4">
                        <span className="flex items-center justify-between gap-2">
                          <span className="font-bold">{offer.name}</span>
                          {state(offer.isActive, offer.endsAt)}
                        </span>
                        <span className="mt-1 line-clamp-2 block text-sm text-muted">
                          {offer.description}
                        </span>
                        <span className="mt-3 flex items-baseline gap-2 text-sm">
                          <span className="text-base font-bold">
                            {money(offer.price)}
                          </span>
                          {offer.originalPrice && (
                            <s className="text-muted">
                              {money(offer.originalPrice)}
                            </s>
                          )}
                          {offer.endsAt && (
                            <span className="ml-auto text-muted">
                              Until {date(offer.endsAt)}
                            </span>
                          )}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty icon={Tag} title="No offers yet">
                Bundle a few dishes at one price to show them on the home screen.
              </Empty>
            )
          }
        </Loaded>
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_24rem]">
        <section>
          <SectionHeader title="Discount codes">
            <Button icon={Plus} onClick={() => setEditing({ coupon: null })}>
              Code
            </Button>
          </SectionHeader>
          <Loaded query={coupons}>
            {(list) =>
              list.length ? (
                <ul className="card divide-y divide-line">
                  {list.map((coupon) => (
                    <li key={coupon.id}>
                      <button
                        type="button"
                        onClick={() => setEditing({ coupon })}
                        className="flex w-full flex-wrap items-center gap-x-6 gap-y-1 px-5 py-4 text-left text-sm transition-colors hover:bg-sunken/60"
                      >
                        <span className="w-32 font-bold tracking-wide">
                          {coupon.code}
                        </span>
                        <span className="flex-1">
                          {coupon.type === "percent"
                            ? `${coupon.value}% off`
                            : `${money(coupon.value)} off`}
                          {coupon.minOrder > 0 &&
                            ` from ${money(coupon.minOrder)}`}
                        </span>
                        <span className="tabular-nums text-muted">
                          {coupon.maxUses
                            ? `${coupon.usedCount} of ${coupon.maxUses} used`
                            : `${coupon.usedCount} used`}
                        </span>
                        {state(coupon.isActive, coupon.expiresAt)}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty icon={Tag} title="No codes yet">
                  Customers enter codes in the cart.
                </Empty>
              )
            }
          </Loaded>
        </section>
        <section>
          <SectionHeader title="Message customers" />
          <Broadcast />
        </section>
      </div>

      {editing && "offer" in editing && (
        <OfferForm
          offer={editing.offer}
          categories={categories.data}
          onClose={() => setEditing(null)}
        />
      )}
      {editing && "coupon" in editing && (
        <CouponForm coupon={editing.coupon} onClose={() => setEditing(null)} />
      )}
    </>
  );
}
