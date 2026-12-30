const euro = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
});
const euroWhole = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

export const money = (value) => euro.format(value ?? 0);
export const moneyShort = (value) => euroWhole.format(value ?? 0);
export const count = (value) => new Intl.NumberFormat("en").format(value ?? 0);

export const time = (value) =>
  new Date(value).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
export const date = (value) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export const dateTime = (value) => `${date(value)}, ${time(value)}`;

/** Parses YYYY-MM-DD as a plain calendar day, not midnight UTC. */
export const dayLabel = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
};

export const minutesSince = (value, now = Date.now()) =>
  Math.max(0, Math.floor((now - new Date(value).getTime()) / 60000));

export const duration = (minutes) =>
  minutes < 60
    ? `${minutes} min`
    : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;

export const plural = (n, word) => `${count(n)} ${word}${n === 1 ? "" : "s"}`;
