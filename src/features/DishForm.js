import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import { useSave } from "../lib/hooks";
import {
  Button,
  Confirm,
  cx,
  Drawer,
  Field,
  IconButton,
  Input,
  PhotoField,
  Switch,
} from "../ui";
import useForm, { toNumber } from "./useForm";

export const TAGS = ["vegetarian", "vegan", "spicy", "gluten-free"];

const NEW_GROUP = {
  name: "",
  required: false,
  multiple: true,
  choices: [{ name: "", price: 0 }],
};

function OptionGroups({ groups, onChange }) {
  const update = (index, patch) =>
    onChange(groups.map((g, i) => (i === index ? { ...g, ...patch } : g)));
  const updateChoice = (g, c, patch) =>
    update(g, {
      choices: groups[g].choices.map((choice, i) =>
        i === c ? { ...choice, ...patch } : choice
      ),
    });

  return (
    <div className="space-y-3">
      {groups.map((group, g) => (
        <div key={g} className="animate-fade rounded-xl bg-sunken p-3">
          <div className="flex gap-2">
            <Input
              aria-label="Option group name"
              placeholder="Group name, e.g. Size"
              required
              value={group.name}
              onChange={(e) => update(g, { name: e.target.value })}
            />
            <IconButton
              icon={Trash2}
              label={`Remove ${group.name || "option group"}`}
              onClick={() => onChange(groups.filter((_, i) => i !== g))}
            />
          </div>
          <div className="my-3 flex flex-wrap gap-5">
            <Switch
              label="Required"
              checked={group.required}
              onChange={(required) => update(g, { required })}
            />
            <Switch
              label="Allow several"
              checked={group.multiple}
              onChange={(multiple) => update(g, { multiple })}
            />
          </div>
          <div className="space-y-2">
            {group.choices.map((choice, c) => (
              <div key={c} className="flex gap-2">
                <Input
                  aria-label="Choice name"
                  placeholder="Choice"
                  required
                  value={choice.name}
                  onChange={(e) => updateChoice(g, c, { name: e.target.value })}
                />
                <Input
                  aria-label="Extra price in euro"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={choice.price}
                  onChange={(e) => updateChoice(g, c, { price: e.target.value })}
                  className="!w-24"
                />
                <IconButton
                  icon={Trash2}
                  label={`Remove ${choice.name || "choice"}`}
                  disabled={group.choices.length === 1}
                  onClick={() =>
                    update(g, {
                      choices: group.choices.filter((_, i) => i !== c),
                    })
                  }
                />
              </div>
            ))}
          </div>
          <Button
            size="sm"
            variant="ghost"
            icon={Plus}
            className="mt-2"
            onClick={() =>
              update(g, { choices: [...group.choices, { name: "", price: 0 }] })
            }
          >
            Add choice
          </Button>
        </div>
      ))}
      <Button
        size="sm"
        icon={Plus}
        onClick={() => onChange([...groups, NEW_GROUP])}
      >
        Add option group
      </Button>
    </div>
  );
}

export default function DishForm({ dish, categories, categoryId, onClose }) {
  const { values, set, bind } = useForm(
    dish ?? {
      name: "",
      price: "",
      categoryId: categoryId || categories[0]?.id || "",
      description: "",
      ingredients: "",
      imageUrl: "",
      tags: [],
      optionGroups: [],
      calories: "",
      prepMinutes: 15,
      isAvailable: true,
      isFeatured: false,
    }
  );
  const [deleting, setDeleting] = useState(false);
  const save = useSave({
    refresh: ["/menu-items", "/categories"],
    success: dish ? "Dish saved" : "Dish added",
    onSuccess: onClose,
  });
  const remove = useSave({
    refresh: ["/menu-items", "/categories"],
    success: "Dish deleted",
    onSuccess: onClose,
  });

  const submit = (event) => {
    event.preventDefault();
    save.mutate({
      path: dish ? `/menu-items/${dish.id}` : "/menu-items",
      method: dish ? "PATCH" : "POST",
      body: {
        name: values.name.trim(),
        price: Number(values.price),
        categoryId: Number(values.categoryId),
        description: values.description,
        ingredients: values.ingredients,
        imageUrl: values.imageUrl,
        tags: values.tags,
        calories: toNumber(values.calories),
        prepMinutes: Number(values.prepMinutes),
        isAvailable: values.isAvailable,
        isFeatured: values.isFeatured,
        optionGroups: values.optionGroups.map((g) => ({
          ...g,
          choices: g.choices.map((c) => ({ ...c, price: Number(c.price) })),
        })),
      },
    });
  };

  return (
    <Drawer
      title={dish ? "Edit dish" : "New dish"}
      onClose={onClose}
      footer={
        <>
          {dish && (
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
            form="dish-form"
            loading={save.isPending}
          >
            {dish ? "Save dish" : "Add dish"}
          </Button>
        </>
      }
    >
      <form id="dish-form" onSubmit={submit} className="space-y-5">
        <PhotoField
          value={values.imageUrl}
          onChange={(url) => set("imageUrl", url)}
        />
        <Field label="Name">
          <Input required maxLength={80} {...bind("name")} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Price (€)">
            <Input
              type="number"
              min="0"
              step="0.01"
              required
              {...bind("price")}
            />
          </Field>
          <Field label="Category">
            <select required className="field" {...bind("categoryId")}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Description">
          <textarea
            rows={2}
            maxLength={500}
            className="field"
            {...bind("description")}
          />
        </Field>
        <Field label="Ingredients" hint="Customers can search by these">
          <textarea
            rows={2}
            maxLength={500}
            className="field"
            {...bind("ingredients")}
          />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Cooking time (min)">
            <Input
              type="number"
              min="0"
              max="240"
              required
              {...bind("prepMinutes")}
            />
          </Field>
          <Field label="Calories">
            <Input type="number" min="0" max="10000" {...bind("calories")} />
          </Field>
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Labels</legend>
          <div className="flex flex-wrap gap-2">
            {TAGS.map((tag) => {
              const on = values.tags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    set(
                      "tags",
                      on
                        ? values.tags.filter((t) => t !== tag)
                        : [...values.tags, tag]
                    )
                  }
                  className={cx(
                    "h-9 rounded-lg border px-3 text-sm font-medium capitalize transition",
                    on
                      ? "border-brand bg-brand/10 text-brand"
                      : "border-line hover:border-muted"
                  )}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </fieldset>
        <div className="flex flex-wrap gap-6">
          <Switch
            label="Available"
            checked={values.isAvailable}
            onChange={(on) => set("isAvailable", on)}
          />
          <Switch
            label="Show on the home screen"
            checked={values.isFeatured}
            onChange={(on) => set("isFeatured", on)}
          />
        </div>
        <div>
          <h3 className="mb-2 text-sm font-semibold">Options and extras</h3>
          <OptionGroups
            groups={values.optionGroups}
            onChange={(groups) => set("optionGroups", groups)}
          />
        </div>
      </form>
      {deleting && (
        <Confirm
          title={`Delete ${dish.name}?`}
          action="Delete dish"
          loading={remove.isPending}
          onClose={() => setDeleting(false)}
          onConfirm={() =>
            remove.mutate({ path: `/menu-items/${dish.id}`, method: "DELETE" })
          }
        >
          Its reviews go too. Past orders keep their details. To take it off the
          menu for a while, mark it as unavailable instead.
        </Confirm>
      )}
    </Drawer>
  );
}
