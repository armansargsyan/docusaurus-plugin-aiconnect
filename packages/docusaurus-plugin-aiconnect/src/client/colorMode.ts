// Follows the site's light or dark mode. Docusaurus marks it on <html data-theme>, and the visitor can switch
// it at any time with the navbar toggle: the chat switches with it. Reading the attribute keeps the plugin
// free of any one Docusaurus theme package.
import { useEffect, useState } from 'react';

export type ColorMode = 'light' | 'dark';

export function colorModeOf(element: HTMLElement): ColorMode {
  return element.dataset.theme === 'dark' ? 'dark' : 'light';
}

export function useSiteColorMode(): ColorMode {
  const [mode, setMode] = useState<ColorMode>(() => colorModeOf(document.documentElement));
  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => {
      setMode(colorModeOf(root));
    });
    // The first mode is read when the state is created: the chat only renders in the browser.
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      observer.disconnect();
    };
  }, []);
  return mode;
}
