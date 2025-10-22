import React from "react";
import { createRoot } from "react-dom/client";
import { PhotoEditor } from "@/features/photo-editor/components/photo-editor";
import { PrintDescriptionProvider } from "@/features/photo-editor/contexts/printDescriptionContext";

const container = document.getElementById("app");

const root = createRoot(container!);

root.render(
  <PrintDescriptionProvider>
    <PhotoEditor />
  </PrintDescriptionProvider>,
);
