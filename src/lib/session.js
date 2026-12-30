import React, { createContext, useContext, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { api, getToken, SESSION_ENDED, setToken } from "./api";

const SessionContext = createContext(null);
export const useSession = () => useContext(SessionContext);

export function SessionProvider({ children }) {
  const queryClient = useQueryClient();
  const [hasToken, setHasToken] = useState(() => Boolean(getToken()));

  const me = useQuery({
    queryKey: ["me"],
    queryFn: () => api("/auth/me"),
    enabled: hasToken,
    staleTime: 60_000,
  });

  useEffect(() => {
    const end = () => {
      setHasToken(false);
      queryClient.clear();
    };
    window.addEventListener(SESSION_ENDED, end);
    return () => window.removeEventListener(SESSION_ENDED, end);
  }, [queryClient]);

  const login = async (credentials) => {
    const { accessToken, user } = await api("/auth/login", {
      method: "POST",
      body: credentials,
    });
    if (user.role === "customer") {
      throw new Error("This account can't open the dashboard. Use the app.");
    }
    setToken(accessToken);
    queryClient.setQueryData(["me"], user);
    setHasToken(true);
  };

  const logout = () => {
    setToken(null);
    window.dispatchEvent(new Event(SESSION_ENDED));
  };

  const user = hasToken ? me.data : undefined;
  return (
    <SessionContext.Provider
      value={{
        user,
        isAdmin: user?.role === "admin",
        isLoading: hasToken && me.isPending,
        error: hasToken ? me.error : null,
        login,
        logout,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}
