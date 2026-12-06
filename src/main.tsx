import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./presentation/styles/variables.css";
import "./presentation/styles/global.css";
import "./presentation/styles/app.css";
import App from "./App";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element '#root' was not found in index.html");
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
