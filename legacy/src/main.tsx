import ReactDOM from "react-dom/client";
import App from "./App";
import "@fontsource-variable/inter";
import "@fontsource-variable/geist-mono";
import "./index.css";

// No StrictMode: its double-invoked effects make react-pdf re-transfer a detached buffer (DataCloneError).
ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <App />,
);
