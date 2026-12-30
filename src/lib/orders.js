import { Bike, ShoppingBag, UtensilsCrossed } from "lucide-react";

export const STATUS = {
  pending: { label: "New", tone: "brand" },
  confirmed: { label: "Accepted", tone: "info" },
  preparing: { label: "Cooking", tone: "warn" },
  ready: { label: "Ready", tone: "good" },
  out_for_delivery: { label: "On the way", tone: "info" },
  completed: { label: "Completed", tone: "neutral" },
  cancelled: { label: "Cancelled", tone: "bad" },
};

export const TYPE = {
  delivery: { label: "Delivery", icon: Bike },
  pickup: { label: "Pickup", icon: ShoppingBag },
  dine_in: { label: "Dine-in", icon: UtensilsCrossed },
};

/** The one obvious next step for an order, or null when it is finished. */
export function nextStep({ status, type }) {
  switch (status) {
    case "pending":
      return { status: "confirmed", label: "Accept" };
    case "confirmed":
      return { status: "preparing", label: "Start cooking" };
    case "preparing":
      return { status: "ready", label: "Mark ready" };
    case "ready":
      return type === "delivery"
        ? { status: "out_for_delivery", label: "Send out" }
        : {
            status: "completed",
            label: type === "pickup" ? "Collected" : "Served",
          };
    case "out_for_delivery":
      return { status: "completed", label: "Delivered" };
    default:
      return null;
  }
}

export const isActive = ({ status }) =>
  status !== "completed" && status !== "cancelled";

export const destination = (order) =>
  order.type === "delivery"
    ? order.address?.street
    : order.type === "dine_in"
    ? order.tableName
    : "Counter";
