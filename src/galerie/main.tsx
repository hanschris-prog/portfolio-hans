import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../index.css";
import { ContentProvider } from "../data/ContentProvider.tsx";
import { GalleryPage } from "./GalleryPage.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ContentProvider>
      <GalleryPage />
    </ContentProvider>
  </StrictMode>,
);
