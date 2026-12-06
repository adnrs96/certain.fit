import "./index.css";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.tsx";
import { getPageSeo } from "./lib/seo";

const root = document.getElementById("root")!;
if (root.hasChildNodes() && getPageSeo(window.location.pathname).canonical) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
