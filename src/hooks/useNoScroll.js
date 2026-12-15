import { useEffect } from 'react';

/** The add/edit screen never scrolls: lock the document while it's open. */
export default function useNoScroll() {
  useEffect(() => {
    document.documentElement.classList.add('no-scroll');
    return () => document.documentElement.classList.remove('no-scroll');
  }, []);
}
