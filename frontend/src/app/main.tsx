import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "@/components/theme-provider";
import { CatalogPage } from "./CatalogPage";
import { AppProviders } from "./AppProviders";
import "@/shared/styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <AppProviders>
        <CatalogPage />
      </AppProviders>
    </ThemeProvider>
  </StrictMode>,
);
