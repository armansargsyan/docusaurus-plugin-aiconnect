// Wraps every page of the site and adds the Ask AI chat. The chat only exists in the browser: the SDK needs
// window and the wallet, and loading it lazily keeps it out of the first page load. The chat is an extra:
// if its code fails to load or render, the boundary drops it and the docs keep working.
import { lazy, Suspense, type ReactNode } from 'react';
import BrowserOnly from '@docusaurus/BrowserOnly';
import ErrorBoundary from '@docusaurus/ErrorBoundary';
import { usePluginData } from '@docusaurus/useGlobalData';
import { PLUGIN_NAME } from '../constants.js';
import type { ClientData } from '../index.js';

const AskAi = lazy(() => import('../client/AskAi.js'));

export default function Root({ children }: { children: ReactNode }) {
  const data = usePluginData(PLUGIN_NAME) as ClientData;
  return (
    <>
      {children}
      <BrowserOnly>
        {() => (
          <ErrorBoundary fallback={() => null}>
            <Suspense fallback={null}>
              <AskAi {...data} />
            </Suspense>
          </ErrorBoundary>
        )}
      </BrowserOnly>
    </>
  );
}
