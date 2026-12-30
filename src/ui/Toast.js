import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { CircleAlert, CircleCheck } from "lucide-react";

const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);

let nextId = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const region = useRef(null);

  // Re-opening the popover lifts toasts above any open modal dialog.
  useEffect(() => {
    if (!region.current?.showPopover) return;
    if (region.current.matches(":popover-open")) region.current.hidePopover();
    if (toasts.length) region.current.showPopover();
  }, [toasts]);

  const toast = useCallback((message, tone = "success") => {
    const id = nextId++;
    setToasts((list) => [...list.slice(-2), { id, message, tone }]);
    setTimeout(
      () => setToasts((list) => list.filter((t) => t.id !== id)),
      tone === "error" ? 6000 : 3000
    );
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        ref={region}
        popover="manual"
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-4 top-auto z-[60] m-0 w-auto flex-col items-center gap-2 overflow-visible bg-transparent [&:popover-open]:flex"
      >
        {toasts.map(({ id, message, tone }) => (
          <div
            key={id}
            className="flex max-w-md animate-rise items-center gap-3 rounded-xl bg-ink px-4 py-3 text-sm font-medium text-canvas shadow-pop"
          >
            {tone === "error" ? (
              <CircleAlert size={18} aria-label="Error" className="shrink-0" />
            ) : (
              <CircleCheck size={18} aria-hidden className="shrink-0" />
            )}
            {message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
