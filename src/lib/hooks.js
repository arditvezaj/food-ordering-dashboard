import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useToast } from "../ui/Toast";
import { api } from "./api";

export const useApi = (path, options) =>
  useQuery({ queryKey: [path], queryFn: () => api(path), ...options });

/**
 * A write that refreshes every query whose path starts with one of `refresh`
 * and reports the outcome in a toast.
 */
export function useSave({ refresh = [], success, onSuccess } = {}) {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: ({ path, ...request }) => api(path, request),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        predicate: ({ queryKey: [key] }) =>
          refresh.some((prefix) => String(key).startsWith(prefix)),
      });
      if (success) {
        toast(typeof success === "function" ? success(data) : success);
      }
      onSuccess?.(data, variables);
    },
    onError: (error) => toast(error.message, "error"),
  });
}

/** Re-renders on an interval so "12 min ago" stays true. */
export function useNow(interval = 30_000) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(timer);
  }, [interval]);
  return now;
}

export function useDebounced(value, delay = 250) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export function useTheme() {
  const [theme, setTheme] = useState(
    () =>
      localStorage.getItem("quickbite.theme") ||
      (window.matchMedia?.("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light")
  );
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("quickbite.theme", theme);
  }, [theme]);
  return [theme, () => setTheme((t) => (t === "dark" ? "light" : "dark"))];
}
