// Wraps every page of the site and adds the Ask AI chat. The chat only exists in the browser: the SDK needs
// window and the wallet, and loading it lazily keeps it out of the first page load.
import { lazy, Suspense, type ReactNode } from 'react';
import BrowserOnly from '@docusaurus/BrowserOnly';
import { usePluginData } from '@docusaurus/useGlobalData';
import type { ClientData } from '../index.js';

const AskAi = lazy(() => import('../client/AskAi.js'));

export default function Root({ children }: { children: ReactNode }) {
  const { system } = usePluginData('docusaurus-plugin-aiconnect') as ClientData;
  return (
    <>
      {children}
      <BrowserOnly>
        {() => (
          <Suspense fallback={null}>
            <AskAi system={system} />
          </Suspense>
        )}
      </BrowserOnly>
    </>
  );
}
