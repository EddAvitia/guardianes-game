import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MobileApp } from "./ui-mobile/MobileApp.tsx";
import "./ui/styles/index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MobileApp />
  </StrictMode>,
);
