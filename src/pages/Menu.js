import React, { useState } from "react";
import { EyeOff, Pencil, Plus, Star, UtensilsCrossed } from "lucide-react";

import CategoryForm from "../features/CategoryForm";
import DishForm from "../features/DishForm";
import { money } from "../lib/format";
import { useApi, useSave } from "../lib/hooks";
import { useSession } from "../lib/session";
import {
  Badge,
  Button,
  cx,
  Empty,
  IconButton,
  Loaded,
  PageHeader,
  Photo,
  SearchInput,
  stagger,
  Switch,
} from "../ui";

function Dish({ dish, index, canEdit, onEdit }) {
  const save = useSave({ refresh: ["/menu-items"] });
  return (
    <li
      style={stagger(index)}
      className="card flex animate-rise gap-4 p-3 transition-shadow hover:shadow-pop"
    >
      <Photo
        src={dish.imageUrl}
        className={cx(
          "h-24 w-24 shrink-0 rounded-xl transition",
          !dish.isAvailable && "opacity-50 grayscale"
        )}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start gap-2">
          <h3 className="flex-1 font-sans font-semibold leading-snug">
            {dish.name}
          </h3>
          {canEdit && (
            <IconButton
              icon={Pencil}
              size={16}
              label={`Edit ${dish.name}`}
              className="-mr-1 -mt-1"
              onClick={() => onEdit(dish)}
            />
          )}
        </div>
        <p className="flex items-center gap-3 text-sm">
          <span className="font-semibold tabular-nums">{money(dish.price)}</span>
          {dish.ratingCount > 0 && (
            <span className="flex items-center gap-1 text-muted">
              <Star size={13} aria-hidden className="fill-current text-star" />
              {dish.ratingAverage.toFixed(1)} ({dish.ratingCount})
            </span>
          )}
          {dish.isFeatured && <Badge>Home screen</Badge>}
        </p>
        <div className="mt-auto pt-2">
          <Switch
            label={dish.isAvailable ? "Available" : "Sold out"}
            checked={dish.isAvailable}
            disabled={save.isPending}
            onChange={(isAvailable) =>
              save.mutate({
                path: `/menu-items/${dish.id}/availability`,
                method: "PATCH",
                body: { isAvailable },
              })
            }
          />
        </div>
      </div>
    </li>
  );
}

export default function Menu() {
  const { isAdmin } = useSession();
  const categories = useApi("/categories?all=true");
  const items = useApi("/menu-items?all=true");
  const [selected, setSelected] = useState(0);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);

  const term = search.trim().toLowerCase();
  const pill = (active) =>
    cx(
      "flex h-10 w-full items-center gap-2 whitespace-nowrap rounded-lg px-3 text-left text-sm font-semibold transition-colors",
      active ? "bg-ink text-canvas" : "text-muted hover:bg-sunken hover:text-ink"
    );

  return (
    <>
      <PageHeader title="Menu">
        <SearchInput
          label="Find a dish"
          value={search}
          onChange={setSearch}
          className="w-full sm:w-60"
        />
        {isAdmin && (
          <>
            <Button icon={Plus} onClick={() => setEditing({ category: null })}>
              Category
            </Button>
            <Button
              variant="primary"
              icon={Plus}
              disabled={!categories.data?.length}
              onClick={() => setEditing({ dish: null })}
            >
              Dish
            </Button>
          </>
        )}
      </PageHeader>
      <Loaded query={categories}>
        {(list) => (
          <div className="grid items-start gap-6 lg:grid-cols-[13rem_1fr]">
            <nav
              aria-label="Categories"
              className="flex gap-1 overflow-x-auto lg:sticky lg:top-24 lg:flex-col"
            >
              <button
                type="button"
                aria-pressed={!selected}
                onClick={() => setSelected(0)}
                className={pill(!selected)}
              >
                All dishes
              </button>
              {list.map((category) => (
                <div key={category.id} className="group relative shrink-0">
                  <button
                    type="button"
                    aria-pressed={selected === category.id}
                    onClick={() => setSelected(category.id)}
                    className={cx(pill(selected === category.id), "pr-10")}
                  >
                    {category.name}
                    {category.isActive ? (
                      <span className="font-normal tabular-nums opacity-70">
                        {category.itemCount}
                      </span>
                    ) : (
                      <EyeOff size={14} aria-label="Hidden from customers" />
                    )}
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      aria-label={`Edit ${category.name}`}
                      onClick={() => setEditing({ category })}
                      className={cx(
                        "absolute right-1 top-1 grid h-8 w-8 place-items-center rounded-md transition focus-visible:opacity-100 lg:opacity-0 lg:group-hover:opacity-100",
                        selected === category.id
                          ? "text-canvas opacity-100 lg:!opacity-100"
                          : "text-muted hover:text-ink"
                      )}
                    >
                      <Pencil size={14} aria-hidden />
                    </button>
                  )}
                </div>
              ))}
            </nav>
            <Loaded query={items}>
              {(dishes) => {
                const visible = dishes.filter(
                  (d) =>
                    (!selected || d.categoryId === selected) &&
                    (!term ||
                      `${d.name} ${d.ingredients}`.toLowerCase().includes(term))
                );
                return visible.length ? (
                  <ul
                    key={selected}
                    className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3"
                  >
                    {visible.map((dish, i) => (
                      <Dish
                        key={dish.id}
                        dish={dish}
                        index={i}
                        canEdit={isAdmin}
                        onEdit={(d) => setEditing({ dish: d })}
                      />
                    ))}
                  </ul>
                ) : (
                  <Empty icon={UtensilsCrossed} title="No dishes here">
                    {term
                      ? "Nothing matches your search."
                      : "Add the first dish to this category."}
                  </Empty>
                );
              }}
            </Loaded>
          </div>
        )}
      </Loaded>
      {editing && "dish" in editing && (
        <DishForm
          dish={editing.dish}
          categories={categories.data}
          categoryId={selected}
          onClose={() => setEditing(null)}
        />
      )}
      {editing && "category" in editing && (
        <CategoryForm
          category={editing.category}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
