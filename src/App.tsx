import { useState } from "react";
import { WelcomeScreen, type AppView } from "@/components/welcome/welcome-screen";
import { SignerModal } from "@/components/signer/signer-modal";
import { ValidateView } from "@/components/validate/validate-view";
import { LogoSettingsView } from "@/components/settings/logo-settings-view";

type Route = AppView | "welcome" | "settings_logos";

function App() {
  const [view, setView] = useState<Route>("welcome");
  const goHome = () => setView("welcome");

  if (view === "welcome") return <WelcomeScreen onSelect={setView} onOpenSettings={() => setView("settings_logos")} />;
  if (view === "settings_logos") return <LogoSettingsView onBack={goHome} />;
  if (view === "validar") return <ValidateView onBack={goHome} />;
  return <SignerModal mode={view} onBack={goHome} />;
}

export default App;
