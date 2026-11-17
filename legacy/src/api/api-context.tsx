import { createContext, useContext, useMemo, useRef, type ReactNode } from "react";
import { useAuth } from "@/auth/auth-context";
import { config } from "@/config/env";
import { createApi, createHttpClient, type TramitedocApi } from "./index";

const ApiContext = createContext<TramitedocApi | null>(null);

/** tramitedoc-api client using the current user's access token. */
export function ApiProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  // Client is created once; the token is read on every request.
  const authRef = useRef(auth);
  authRef.current = auth;

  const api = useMemo(
    () =>
      createApi(
        createHttpClient({
          baseUrl: config.apiUrl,
          getToken: () => authRef.current.getAccessToken(),
          onUnauthorized: () => authRef.current.handleUnauthorized(),
        })
      ),
    []
  );

  return <ApiContext.Provider value={api}>{children}</ApiContext.Provider>;
}

export function useApi(): TramitedocApi {
  const ctx = useContext(ApiContext);
  if (!ctx) throw new Error("useApi debe usarse dentro de <ApiProvider>");
  return ctx;
}
