import { createContext, useContext } from 'react';

const SiteReadyContext = createContext(true);

export const SiteReadyProvider = SiteReadyContext.Provider;

export function useSiteReady(): boolean {
  return useContext(SiteReadyContext);
}
