import React, { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  ChefHat,
  Grid2x2,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  Moon,
  Plus,
  ReceiptText,
  Settings,
  Star,
  Sun,
  Tag,
  Users,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

import { useApi, useSave, useTheme } from "../lib/hooks";
import { useSession } from "../lib/session";
import { cx, IconButton, Switch } from "../ui";
import { useToast } from "../ui/Toast";
import { chime } from "./chime";

const NAV = [
  { to: "/", label: "Overview", icon: LayoutDashboard, admin: true },
  { to: "/kitchen", label: "Live orders", icon: ChefHat },
  { to: "/new-order", label: "New order", icon: Plus },
  { to: "/orders", label: "Order history", icon: ReceiptText },
  { to: "/menu", label: "Menu", icon: UtensilsCrossed },
  { to: "/promotions", label: "Promotions", icon: Tag, admin: true },
  { to: "/reviews", label: "Reviews", icon: Star },
  { to: "/customers", label: "Customers", icon: Users, admin: true },
  { to: "/tables", label: "Tables", icon: Grid2x2 },
  { to: "/settings", label: "Settings", icon: Settings, admin: true },
];

/** Announces orders that arrive while the dashboard is open, on any page. */
function useNewOrderAlert(orders, soundOn) {
  const toast = useToast();
  const lastSeen = useRef(null);
  useEffect(() => {
    if (!orders) return;
    const newest = Math.max(0, ...orders.map((o) => o.id));
    if (lastSeen.current !== null && newest > lastSeen.current) {
      const fresh = orders.filter(
        (o) => o.id > lastSeen.current && o.source !== "pos"
      );
      if (fresh.length) {
        toast(
          fresh.length === 1
            ? `New order #${fresh[0].id} from ${fresh[0].customerName}`
            : `${fresh.length} new orders`
        );
        if (soundOn) chime();
      }
    }
    lastSeen.current = Math.max(newest, lastSeen.current ?? 0);
  }, [orders, soundOn, toast]);
}

export default function Layout() {
  const { user, isAdmin, logout } = useSession();
  const [theme, toggleTheme] = useTheme();
  const [soundOn, setSoundOn] = useState(
    () => localStorage.getItem("quickbite.sound") !== "off"
  );
  const [navOpen, setNavOpen] = useState(false);
  const { pathname } = useLocation();

  const settings = useApi("/settings", { refetchInterval: 60_000 });
  const active = useApi("/orders/active", { refetchInterval: 5_000 });
  const save = useSave({ refresh: ["/settings"] });
  const waiting = active.data?.filter((o) => o.status === "pending").length;

  useNewOrderAlert(active.data, soundOn);
  useEffect(() => setNavOpen(false), [pathname]);
  useEffect(() => {
    document.title = `${waiting ? `(${waiting}) ` : ""}QuickBite dashboard`;
  }, [waiting]);

  const toggleSound = () => {
    localStorage.setItem("quickbite.sound", soundOn ? "off" : "on");
    if (!soundOn) chime();
    setSoundOn(!soundOn);
  };

  return (
    <div className="min-h-screen lg:pl-60">
      {navOpen && (
        <div
          className="fixed inset-0 z-30 animate-fade bg-black/50 lg:hidden"
          onClick={() => setNavOpen(false)}
        />
      )}
      <aside
        className={cx(
          "fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-line bg-surface transition-[transform,visibility] duration-300 ease-out lg:visible lg:translate-x-0",
          navOpen ? "visible translate-x-0" : "invisible -translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <span className="font-display text-xl font-extrabold tracking-tight">
            Quick<span className="text-brand">Bite</span>
          </span>
          <IconButton
            icon={X}
            label="Close menu"
            className="lg:hidden"
            onClick={() => setNavOpen(false)}
          />
        </div>
        <nav aria-label="Main" className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
          {NAV.filter((item) => isAdmin || !item.admin).map(
            ({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  cx(
                    "flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors",
                    isActive
                      ? "bg-brand/10 text-brand"
                      : "text-muted hover:bg-sunken hover:text-ink"
                  )
                }
              >
                <Icon size={18} aria-hidden />
                <span className="flex-1">{label}</span>
                {to === "/kitchen" && waiting > 0 && (
                  <span
                    key={waiting}
                    aria-label={`${waiting} waiting`}
                    className="min-w-[1.375rem] animate-pop rounded-md bg-brand px-1.5 text-center text-xs font-bold leading-[1.375rem] text-on-brand"
                  >
                    {waiting}
                  </span>
                )}
              </NavLink>
            )
          )}
        </nav>
        <div className="flex items-center gap-2 border-t border-line p-3">
          <div className="min-w-0 flex-1 pl-2">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="text-xs capitalize text-muted">{user.role}</p>
          </div>
          <IconButton icon={LogOut} label="Sign out" onClick={logout} />
        </div>
      </aside>

      <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-line bg-canvas/90 px-4 backdrop-blur sm:px-8">
        <IconButton
          icon={MenuIcon}
          label="Open menu"
          className="lg:hidden"
          onClick={() => setNavOpen(true)}
        />
        {settings.data && (
          <div className="flex items-center gap-3">
            {isAdmin ? (
              <Switch
                label={
                  settings.data.acceptingOrders
                    ? "Accepting orders"
                    : "Orders paused"
                }
                checked={settings.data.acceptingOrders}
                disabled={save.isPending}
                onChange={(acceptingOrders) =>
                  save.mutate({
                    path: "/settings",
                    method: "PATCH",
                    body: { acceptingOrders },
                  })
                }
              />
            ) : null}
            {settings.data.acceptingOrders && !settings.data.isOpen && (
              <span className="hidden text-sm text-muted sm:inline">
                Closed now, by opening hours
              </span>
            )}
          </div>
        )}
        <div className="ml-auto flex">
          <IconButton
            icon={soundOn ? Volume2 : VolumeX}
            label={soundOn ? "Mute new order sound" : "Play sound on new orders"}
            onClick={toggleSound}
          />
          <IconButton
            icon={theme === "dark" ? Sun : Moon}
            label={theme === "dark" ? "Use light theme" : "Use dark theme"}
            onClick={toggleTheme}
          />
        </div>
      </header>

      <main key={pathname} className="mx-auto max-w-[88rem] animate-rise px-4 py-6 sm:px-8 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}
