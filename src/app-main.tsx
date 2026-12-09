import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ClientApp from "./client-app/ClientApp";
import { loadCatalog } from "./client-app/nutrition/catalog";
import "./index.css";

// Kick off food catalog fetch immediately in parallel with React mount (eliminates sequential waterfall)
void loadCatalog().catch(() => {});

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <Routes>
      <Route path="/app/*" element={<ClientApp />} />
      <Route path="*" element={<Navigate to="/app" replace />} />
    </Routes>
  </BrowserRouter>
);
