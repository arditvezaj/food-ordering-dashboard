import React, { useState } from "react";

import { money } from "../lib/format";
import { Button, cx, Drawer, Field, Input } from "../ui";

/** Required single-choice groups start on their first choice. */
const defaults = (groups) =>
  Object.fromEntries(
    groups.map((g) => [
      g.name,
      g.required && !g.multiple ? [g.choices[0].name] : [],
    ])
  );

export default function OptionPicker({ dish, onAdd, onClose }) {
  const [selected, setSelected] = useState(() => defaults(dish.optionGroups));
  const [notes, setNotes] = useState("");

  const toggle = (group, choice) =>
    setSelected((current) => {
      const chosen = current[group.name];
      if (!group.multiple) {
        const clear = !group.required && chosen.includes(choice);
        return { ...current, [group.name]: clear ? [] : [choice] };
      }
      return {
        ...current,
        [group.name]: chosen.includes(choice)
          ? chosen.filter((c) => c !== choice)
          : [...chosen, choice],
      };
    });

  const options = dish.optionGroups.flatMap((group) =>
    group.choices
      .filter((c) => selected[group.name].includes(c.name))
      .map((c) => ({ group: group.name, choice: c.name, price: c.price }))
  );
  const missing = dish.optionGroups.find(
    (g) => g.required && !selected[g.name].length
  );
  const price = options.reduce((sum, o) => sum + o.price, dish.price);

  return (
    <Drawer
      title={dish.name}
      onClose={onClose}
      footer={
        <Button
          variant="primary"
          className="w-full"
          disabled={Boolean(missing)}
          onClick={() => onAdd({ options, notes: notes.trim(), price })}
        >
          {missing ? `Choose ${missing.name}` : `Add for ${money(price)}`}
        </Button>
      }
    >
      <div className="space-y-6">
        {dish.optionGroups.map((group) => (
          <fieldset key={group.name}>
            <legend className="mb-2 font-bold">
              {group.name}{" "}
              <span className="text-sm font-normal text-muted">
                {group.required ? "Required" : "Optional"}
              </span>
            </legend>
            <div className="space-y-2">
              {group.choices.map((choice) => {
                const on = selected[group.name].includes(choice.name);
                return (
                  <button
                    key={choice.name}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(group, choice.name)}
                    className={cx(
                      "flex w-full justify-between rounded-xl border px-4 py-3 text-sm font-medium transition",
                      on
                        ? "border-brand bg-brand/10"
                        : "border-line hover:border-muted"
                    )}
                  >
                    {choice.name}
                    <span className="tabular-nums text-muted">
                      {choice.price ? `+${money(choice.price)}` : "Included"}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
        <Field label="Note for the kitchen (optional)">
          <Input
            value={notes}
            maxLength={200}
            onChange={(e) => setNotes(e.target.value)}
          />
        </Field>
      </div>
    </Drawer>
  );
}
