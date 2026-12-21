import { useEffect, useState, type ReactNode } from "react";
import { ContentContext, DEFAULT_CONTENT } from "./content";
import { mergeContent } from "./mergeContent";

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState(DEFAULT_CONTENT);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/content", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((answer) => setContent(mergeContent(DEFAULT_CONTENT, answer)))
      .catch(() => {
        // API indisponible : le site garde son contenu intégré.
      });
    return () => controller.abort();
  }, []);

  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>;
}
