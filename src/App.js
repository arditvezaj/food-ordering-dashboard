import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  RouterProvider,
} from "react-router-dom";

import Layout from "./layout/Layout";
import { SessionProvider, useSession } from "./lib/session";
import Customers from "./pages/Customers";
import Kitchen from "./pages/Kitchen";
import Login from "./pages/Login";
import Menu from "./pages/Menu";
import NewOrder from "./pages/NewOrder";
import NotFound from "./pages/NotFound";
import Orders from "./pages/Orders";
import Overview from "./pages/Overview";
import Promotions from "./pages/Promotions";
import Reviews from "./pages/Reviews";
import Settings from "./pages/Settings";
import Tables from "./pages/Tables";
import { Button, Empty } from "./ui";
import { ToastProvider } from "./ui/Toast";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 5_000 } },
});

function AdminRoute() {
  const { isAdmin } = useSession();
  return isAdmin ? <Outlet /> : <Navigate to="/kitchen" replace />;
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      {
        element: <AdminRoute />,
        children: [
          { path: "/", element: <Overview /> },
          { path: "/promotions", element: <Promotions /> },
          { path: "/customers", element: <Customers /> },
          { path: "/settings", element: <Settings /> },
        ],
      },
      { path: "/kitchen", element: <Kitchen /> },
      { path: "/new-order", element: <NewOrder /> },
      { path: "/orders", element: <Orders /> },
      { path: "/menu", element: <Menu /> },
      { path: "/reviews", element: <Reviews /> },
      { path: "/tables", element: <Tables /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

function Gate() {
  const { user, isLoading, error, logout } = useSession();
  if (isLoading) return null;
  if (error) {
    return (
      <Empty title="The dashboard can't start">
        <p>{error.message}</p>
        <div className="mt-4 flex justify-center gap-2">
          <Button onClick={() => window.location.reload()}>Try again</Button>
          <Button variant="ghost" onClick={logout}>
            Sign out
          </Button>
        </div>
      </Empty>
    );
  }
  return user ? (
    <RouterProvider router={router} future={{ v7_startTransition: true }} />
  ) : (
    <Login />
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ToastProvider>
      <SessionProvider>
        <Gate />
      </SessionProvider>
    </ToastProvider>
  </QueryClientProvider>
);

export default App;
