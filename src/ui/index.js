import React, { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ImageOff, LoaderCircle, Search, Upload, X } from "lucide-react";

import { api, imageUrl } from "../lib/api";
import { useToast } from "./Toast";

export const cx = (...classes) => classes.filter(Boolean).join(" ");

const BUTTON = {
  primary: "bg-brand text-on-brand hover:bg-brand-strong",
  secondary: "border border-line bg-surface hover:bg-sunken",
  ghost: "text-muted hover:bg-sunken hover:text-ink",
  danger: "border border-bad/40 text-bad hover:bg-bad/10",
};

export function Button({
  variant = "secondary",
  size = "md",
  icon: Icon,
  loading,
  className,
  children,
  ...props
}) {
  return (
    <button
      type="button"
      {...props}
      disabled={props.disabled || loading}
      className={cx(
        "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold transition duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50",
        size === "sm" ? "h-8 px-3 text-[13px]" : "h-10 px-4 text-sm",
        BUTTON[variant],
        className
      )}
    >
      {loading ? (
        <LoaderCircle size={16} className="animate-spin" aria-hidden />
      ) : (
        Icon && <Icon size={16} aria-hidden />
      )}
      {children}
    </button>
  );
}

export function IconButton({ icon: Icon, label, className, size = 18, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...props}
      className={cx(
        "grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-sunken hover:text-ink active:scale-95 disabled:opacity-40",
        className
      )}
    >
      <Icon size={size} aria-hidden />
    </button>
  );
}

const TONE = {
  brand: "bg-brand/10 text-brand",
  info: "bg-info/10 text-info",
  warn: "bg-warn/10 text-warn",
  good: "bg-good/10 text-good",
  bad: "bg-bad/10 text-bad",
  neutral: "bg-sunken text-muted",
};

export const Badge = ({ tone = "neutral", icon: Icon, children }) => (
  <span
    className={cx(
      "inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold",
      TONE[tone]
    )}
  >
    {Icon && <Icon size={12} aria-hidden />}
    {children}
  </span>
);

export function Field({ label, hint, error, children, className }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      {React.cloneElement(children, {
        id,
        "aria-invalid": Boolean(error) || undefined,
        "aria-describedby": hint || error ? `${id}-note` : undefined,
      })}
      {(error || hint) && (
        <p
          id={`${id}-note`}
          className={cx("mt-1 text-xs", error ? "text-bad" : "text-muted")}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
}

export const Input = React.forwardRef(({ className, ...props }, ref) => (
  <input ref={ref} {...props} className={cx("field", className)} />
));

export function SearchInput({ value, onChange, label, className }) {
  return (
    <div className={cx("relative", className)}>
      <Search
        size={16}
        aria-hidden
        className="pointer-events-none absolute left-3 top-3 text-muted"
      />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="field pl-9"
      />
    </div>
  );
}

export function Switch({ checked, onChange, label, disabled, hideLabel }) {
  return (
    <label
      className={cx(
        "inline-flex items-center gap-2.5 text-sm font-medium",
        disabled ? "opacity-50" : "cursor-pointer"
      )}
    >
      <input
        type="checkbox"
        role="switch"
        className="peer sr-only"
        checked={checked}
        disabled={disabled}
        aria-label={hideLabel ? label : undefined}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span
        aria-hidden
        className="relative h-6 w-10 shrink-0 rounded-full bg-muted/40 transition-colors duration-200 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-transform after:duration-200 after:ease-out peer-checked:bg-good peer-checked:after:translate-x-4 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand"
      />
      {!hideLabel && label}
    </label>
  );
}

export function Segmented({ options, value, onChange, label }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex max-w-full gap-1 overflow-x-auto rounded-xl bg-sunken p-1"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cx(
            "h-8 whitespace-nowrap rounded-lg px-3 text-[13px] font-semibold transition-colors duration-200",
            value === option.value
              ? "bg-surface text-ink shadow-sm"
              : "text-muted hover:text-ink"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** A native modal dialog: focus trap, Escape and inert background come free. */
function Dialog({ onClose, className, label, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return createPortal(
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => e.target === ref.current && onClose()}
      className={cx(
        "m-0 max-h-none max-w-none bg-surface p-0 text-ink shadow-pop backdrop:animate-fade backdrop:bg-black/50",
        className
      )}
    >
      {children}
    </dialog>,
    document.body
  );
}

export function Drawer({ title, onClose, children, footer }) {
  return (
    <Dialog
      label={title}
      onClose={onClose}
      className="fixed inset-y-0 left-auto right-0 h-[100dvh] w-full animate-slide-in sm:w-[30rem]"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
          <h2 className="text-lg font-bold">{title}</h2>
          <IconButton icon={X} label="Close" onClick={onClose} />
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer && (
          <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-line px-5 py-4">
            {footer}
          </footer>
        )}
      </div>
    </Dialog>
  );
}

export function Confirm({ title, children, action, onConfirm, onClose, loading }) {
  return (
    <Dialog
      label={title}
      onClose={onClose}
      className="fixed inset-0 m-auto h-fit w-[min(26rem,calc(100vw-2rem))] animate-pop rounded-2xl"
    >
      <div className="p-6">
        <h2 className="text-lg font-bold">{title}</h2>
        <div className="mt-2 text-sm leading-relaxed text-muted">{children}</div>
        <div className="mt-6 flex justify-end gap-2">
          <Button onClick={onClose}>Go back</Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>
            {action}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

export function Photo({ src, alt = "", className }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return src && !failed ? (
    <img
      src={imageUrl(src)}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cx("bg-sunken object-cover", className)}
    />
  ) : (
    <div className={cx("grid place-items-center bg-sunken text-muted", className)}>
      <ImageOff size={20} aria-hidden />
    </div>
  );
}

export function PhotoField({ value, onChange }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const upload = async (event) => {
    const [file] = event.target.files;
    event.target.value = "";
    if (!file) return;
    const body = new FormData();
    body.append("file", file);
    setBusy(true);
    try {
      onChange((await api("/uploads", { method: "POST", body })).url);
    } catch (error) {
      toast(error.message, "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-4">
      <Photo src={value} className="h-24 w-32 rounded-xl" />
      <div>
        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-line px-4 text-sm font-semibold transition focus-within:outline focus-within:outline-2 focus-within:outline-brand hover:bg-sunken">
          {busy ? (
            <LoaderCircle size={16} className="animate-spin" aria-hidden />
          ) : (
            <Upload size={16} aria-hidden />
          )}
          {value ? "Replace photo" : "Upload photo"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={upload}
            disabled={busy}
          />
        </label>
        <p className="mt-2 text-xs text-muted">JPG, PNG or WebP, up to 5 MB</p>
      </div>
    </div>
  );
}

export const PageHeader = ({ title, children }) => (
  <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
    <h1 className="text-[1.75rem] font-bold leading-tight">{title}</h1>
    <div className="flex flex-wrap items-center gap-2">{children}</div>
  </header>
);

export const Empty = ({ icon: Icon, title, children }) => (
  <div className="flex animate-fade flex-col items-center px-6 py-14 text-center">
    {Icon && <Icon size={28} aria-hidden className="mb-3 text-muted" />}
    <p className="font-semibold">{title}</p>
    <div className="mt-1 max-w-sm text-sm text-muted">{children}</div>
  </div>
);

const Skeleton = () => (
  <div className="space-y-3" aria-label="Loading" role="status">
    {[0, 1, 2, 3].map((i) => (
      <div
        key={i}
        className="h-16 animate-pulse rounded-2xl bg-sunken"
        style={{ animationDelay: `${i * 90}ms` }}
      />
    ))}
  </div>
);

/** Loading and error states for a query; children render once data exists. */
export function Loaded({ query, children }) {
  if (query.data !== undefined) return children(query.data);
  if (query.error) {
    return (
      <Empty title="This didn't load">
        <p>{query.error.message}</p>
        <Button className="mt-4" onClick={() => query.refetch()}>
          Try again
        </Button>
      </Empty>
    );
  }
  return <Skeleton />;
}

/** Stagger helper: the first dozen items cascade, the rest appear with them. */
export const stagger = (index, step = 35) => ({
  animationDelay: `${Math.min(index, 12) * step}ms`,
});
