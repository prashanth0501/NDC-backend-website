import { createContext, useContext } from "react";

export const PageAccessContext = createContext({ hasWriteAccess: true });

export function usePageAccess() {
  return useContext(PageAccessContext);
}
