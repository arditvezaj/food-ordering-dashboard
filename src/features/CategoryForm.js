import React, { useState } from "react";

import { useSave } from "../lib/hooks";
import { Button, Confirm, Drawer, Field, Input, PhotoField, Switch } from "../ui";
import useForm from "./useForm";

export default function CategoryForm({ category, onClose }) {
  const { values, set, bind } = useForm(
    category ?? {
      name: "",
      description: "",
      imageUrl: "",
      sortOrder: 0,
      isActive: true,
    }
  );
  const [deleting, setDeleting] = useState(false);
  const options = { refresh: ["/categories", "/menu-items"], onSuccess: onClose };
  const save = useSave({ ...options, success: "Category saved" });
  const remove = useSave({ ...options, success: "Category deleted" });

  const submit = (event) => {
    event.preventDefault();
    save.mutate({
      path: category ? `/categories/${category.id}` : "/categories",
      method: category ? "PATCH" : "POST",
      body: {
        name: values.name.trim(),
        description: values.description,
        imageUrl: values.imageUrl,
        sortOrder: Number(values.sortOrder),
        isActive: values.isActive,
      },
    });
  };

  return (
    <Drawer
      title={category ? "Edit category" : "New category"}
      onClose={onClose}
      footer={
        <>
          {category && (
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
            form="category-form"
            loading={save.isPending}
          >
            {category ? "Save category" : "Add category"}
          </Button>
        </>
      }
    >
      <form id="category-form" onSubmit={submit} className="space-y-5">
        <PhotoField
          value={values.imageUrl}
          onChange={(url) => set("imageUrl", url)}
        />
        <Field label="Name">
          <Input required maxLength={60} {...bind("name")} />
        </Field>
        <Field label="Description">
          <Input maxLength={300} {...bind("description")} />
        </Field>
        <Field label="Position" hint="Lower numbers come first">
          <Input type="number" required {...bind("sortOrder")} />
        </Field>
        <Switch
          label="Visible to customers"
          checked={values.isActive}
          onChange={(on) => set("isActive", on)}
        />
      </form>
      {deleting && (
        <Confirm
          title={`Delete ${category.name}?`}
          action="Delete category"
          loading={remove.isPending}
          onClose={() => setDeleting(false)}
          onConfirm={() =>
            remove.mutate({
              path: `/categories/${category.id}`,
              method: "DELETE",
            })
          }
        >
          Only empty categories can be deleted. To keep the dishes, hide the
          category instead.
        </Confirm>
      )}
    </Drawer>
  );
}
