import { RouterProvider } from "react-router";
import { AgentProvider } from "@/hooks/agent-websocket";
import { useTheme } from "@/hooks/use-theme";
import { router } from "./router";

function App() {
  // Aplica el tema guardado desde el arranque (no solo cuando hay un ThemeToggle montado).
  useTheme();
  return (
    <AgentProvider>
      <RouterProvider router={router} />
    </AgentProvider>
  );
}

export default App;
