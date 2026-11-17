import { RouterProvider } from "react-router";
import { ApiProvider } from "@/api/api-context";
import { AuthProvider } from "@/auth/auth-context";
import { AgentProvider } from "@/hooks/agent-websocket";
import { useTheme } from "@/hooks/use-theme";
import { router } from "./router";

function App() {
  // Apply the saved theme at startup, not only while a ThemeToggle is mounted.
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
