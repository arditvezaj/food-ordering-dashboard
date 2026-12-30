import React, { useState } from "react";

import { useSave } from "../lib/hooks";
import { Button, Confirm, Drawer, Field, Input, PhotoField, Switch } from "../ui";
import useForm, { toNumber } from "./useForm";

/** Dates end at the close of the chosen day in the browser's timezone. */
export const endOfDay = (day) =>
  day ? new Date(`${day}T23:59:59`).toISOString() : null;
export const toDay = (value) => {
  if (!value) return "";
  const d = new Date(value);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export default function OfferForm({ offer, categories, onClose }) {
  const { values, set, bind } = useForm(
    offer
      ? { ...offer, endsAt: toDay(offer.endsAt) }
      : {
          name: "",
          description: "",
          price: "",
          originalPrice: "",
          categoryId: categories[0]?.id,
          imageUrl: "",
          endsAt: "",
          isActive: true,
        }
  );
  const [deleting, setDeleting] = useState(false);
  const options = { refresh: ["/offers"], onSuccess: onClose };
  const save = useSave({ ...options, success: "Offer saved" });
  const remove = useSave({ ...options, success: "Offer deleted" });

  const submit = (event) => {
    event.preventDefault();
    save.mutate({
      path: offer ? `/offers/${offer.id}` : "/offers",
      method: offer ? "PATCH" : "POST",
      body: {
        name: values.name.trim(),
        description: values.description,
        price: Number(values.price),
        originalPrice: toNumber(values.originalPrice),
        categoryId: Number(values.categoryId),
        imageUrl: values.imageUrl,
        endsAt: endOfDay(values.endsAt),
        isActive: values.isActive,
      },
    });
  };

  return (
    <Drawer
      title={offer ? "Edit offer" : "New offer"}
      onClose={onClose}
      footer={
        <>
          {offer && (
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
            form="offer-form"
            loading={save.isPending}
          >
            {offer ? "Save offer" : "Add offer"}
          </Button>
        </>
      }
    >
      <form id="offer-form" onSubmit={submit} className="space-y-5">
        <PhotoField
          value={values.imageUrl}
          onChange={(url) => set("imageUrl", url)}
        />
        <Field label="Name">
          <Input required maxLength={80} {...bind("name")} />
        </Field>
        <Field label="What's included">
          <textarea
            rows={2}
            maxLength={500}
            className="field"
            {...bind("description")}
          />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Offer price (€)">
            <Input
              type="number"
              min="0"
              step="0.01"
              required
              {...bind("price")}
            />
          </Field>
          <Field label="Regular price (€)" hint="Shown crossed out">
            <Input
              type="number"
              min="0"
              step="0.01"
              {...bind("originalPrice")}
            />
          </Field>
          <Field label="Category">
            <select className="field" required {...bind("categoryId")}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Last day" hint="Leave empty for no end">
            <Input type="date" {...bind("endsAt")} />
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
          title={`Delete ${offer.name}?`}
          action="Delete offer"
          loading={remove.isPending}
          onClose={() => setDeleting(false)}
          onConfirm={() =>
            remove.mutate({ path: `/offers/${offer.id}`, method: "DELETE" })
          }
        >
          Past orders keep their details.
        </Confirm>
      )}
    </Drawer>
  );
}
