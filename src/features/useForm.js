import { useState } from "react";

/** Minimal form state: bind(key) for text inputs, set(key, value) otherwise. */
export default function useForm(initial) {
  const [values, setValues] = useState(initial);
  const set = (key, value) => setValues((v) => ({ ...v, [key]: value }));
  return {
    values,
    set,
    bind: (key) => ({
      value: values[key] ?? "",
      onChange: (event) => set(key, event.target.value),
    }),
  };
}

/** Empty inputs mean "not set"; everything else becomes a number. */
export const toNumber = (value) =>
  value === "" || value === null || value === undefined ? null : Number(value);
