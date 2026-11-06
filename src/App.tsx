import { RouterProvider } from "react-router";
import { ApiProvider } from "@/api/api-context";
import { AuthProvider } from "@/auth/auth-context";
import { AgentProvider } from "@/hooks/agent-websocket";
import { useTheme } from "@/hooks/use-theme";
import { router } from "./router";

function App() {
  // Aplica el tema guardado desde el arranque (no solo cuando hay un ThemeToggle montado).
  useTheme();
  return (
    <AuthProvider>
      <ApiProvider>
        <AgentProvider>
          <RouterProvider router={router} />
        </AgentProvider>
      </ApiProvider>
    </AuthProvider>
  );
}

export default App;
