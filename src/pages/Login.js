import React, { useState } from "react";

import background from "../assets/img/background.jpeg";
import { useSession } from "../lib/session";
import { Button, Field, Input } from "../ui";

export default function Login() {
  const { login } = useSession();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key) => (event) => {
    setError("");
    setForm({ ...form, [key]: event.target.value });
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await login(form);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(26rem,2fr)_3fr]">
      <main className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm animate-rise">
          <p className="font-display text-2xl font-extrabold tracking-tight">
            Quick<span className="text-brand">Bite</span>
          </p>
          <h1 className="mt-10 text-3xl font-bold">Sign in to the dashboard</h1>
          <p className="mt-2 text-muted">
            Orders, menu and customers in one place.
          </p>
          <div className="mt-8 space-y-4">
            <Field label="Email">
              <Input
                type="email"
                autoComplete="username"
                required
                autoFocus
                value={form.email}
                onChange={set("email")}
              />
            </Field>
            <Field label="Password" error={error}>
              <Input
                type="password"
                autoComplete="current-password"
                required
                value={form.password}
                onChange={set("password")}
              />
            </Field>
            <Button
              type="submit"
              variant="primary"
              loading={busy}
              className="w-full"
            >
              Sign in
            </Button>
          </div>
        </form>
      </main>
      <img
        src={background}
        alt=""
        className="hidden h-screen w-full animate-fade object-cover lg:block"
      />
    </div>
  );
}
