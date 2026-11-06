import { createContext, useContext, useMemo, useRef, type ReactNode } from "react";
import { useAuth } from "@/auth/auth-context";
import { config } from "@/config/env";
import { createApi, createHttpClient, type TramitedocApi } from "./index";

const ApiContext = createContext<TramitedocApi | null>(null);

/** Cliente de tramitedoc-api con el access token del usuario actual. */
export function ApiProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  // El cliente se crea una vez; el token se lee en cada request.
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
