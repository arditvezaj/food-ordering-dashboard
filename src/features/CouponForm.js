import React, { useState } from "react";

import { useSave } from "../lib/hooks";
import { Button, Confirm, Drawer, Field, Input, Switch } from "../ui";
import { endOfDay, toDay } from "./OfferForm";
import useForm, { toNumber } from "./useForm";

export default function CouponForm({ coupon, onClose }) {
  const { values, set, bind } = useForm(
    coupon
      ? { ...coupon, expiresAt: toDay(coupon.expiresAt) }
      : {
          code: "",
          type: "percent",
          value: 10,
          minOrder: 0,
          maxUses: "",
          expiresAt: "",
          isActive: true,
        }
  );
  const [deleting, setDeleting] = useState(false);
  const options = { refresh: ["/coupons"], onSuccess: onClose };
  const save = useSave({ ...options, success: "Code saved" });
  const remove = useSave({ ...options, success: "Code deleted" });
  const isPercent = values.type === "percent";

  const submit = (event) => {
    event.preventDefault();
    save.mutate({
      path: coupon ? `/coupons/${coupon.id}` : "/coupons",
      method: coupon ? "PATCH" : "POST",
      body: {
        code: values.code,
        type: values.type,
        value: Number(values.value),
        minOrder: Number(values.minOrder || 0),
        maxUses: toNumber(values.maxUses),
        expiresAt: endOfDay(values.expiresAt),
        isActive: values.isActive,
      },
    });
  };

  return (
    <Drawer
      title={coupon ? "Edit code" : "New discount code"}
      onClose={onClose}
      footer={
        <>
          {coupon && (
            <Button
              variant="danger"
              className="mr-auto"
              onClick={() => setDeleting(true)}
            >
              Delete
            </Button>
          )}
          <Button onClick={onClose}>Cancel</Button>
          <Button
            variant="primary"
            type="submit"
            form="coupon-form"
            loading={save.isPending}
          >
            {coupon ? "Save code" : "Add code"}
          </Button>
        </>
      }
    >
      <form id="coupon-form" onSubmit={submit} className="space-y-5">
        <Field label="Code" hint="3-20 letters, numbers, dashes or underscores">
          <Input
            required
            pattern="[A-Za-z0-9_\-]{3,20}"
            maxLength={20}
            className="uppercase"
            {...bind("code")}
          />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Discount type">
            <select className="field" {...bind("type")}>
              <option value="percent">Percentage</option>
              <option value="fixed">Fixed amount</option>
            </select>
          </Field>
          <Field label={isPercent ? "Percent off" : "Euro off"}>
            <Input
              type="number"
              required
              min="0.01"
              max={isPercent ? 100 : undefined}
              step="0.01"
              {...bind("value")}
            />
          </Field>
          <Field label="Minimum order (€)">
            <Input type="number" min="0" step="0.01" {...bind("minOrder")} />
          </Field>
          <Field label="Total uses" hint="Leave empty for no limit">
            <Input type="number" min="1" {...bind("maxUses")} />
          </Field>
          <Field label="Last day" hint="Leave empty for no end">
            <Input type="date" {...bind("expiresAt")} />
          </Field>
        </div>
        <Switch
          label="Active"
          checked={values.isActive}
          onChange={(on) => set("isActive", on)}
        />
      </form>
      {deleting && (
        <Confirm
          title={`Delete ${coupon.code}?`}
          action="Delete code"
          loading={remove.isPending}
          onClose={() => setDeleting(false)}
          onConfirm={() =>
            remove.mutate({ path: `/coupons/${coupon.id}`, method: "DELETE" })
          }
        >
          Customers can no longer use it. Past orders are not affected.
        </Confirm>
      )}
    </Drawer>
  );
}
