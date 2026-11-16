import ReactDOM from "react-dom/client";
import App from "./App";
import "@fontsource-variable/inter";
import "@fontsource-variable/geist-mono";
import "./index.css";

// No <React.StrictMode>: it double-invokes effects in dev to catch impure
// ones, but react-pdf transfers (detaches) the PDF's ArrayBuffer to its
// worker on load — the second invocation then tries to transfer an
// already-detached buffer and fails with "DataCloneError". Production
// builds never ran under StrictMode anyway, so this only affects dev.
ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <App />,
);
