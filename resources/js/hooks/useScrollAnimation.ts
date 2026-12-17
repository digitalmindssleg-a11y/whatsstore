import { useEffect, useRef, useState } from 'react';

export function useScrollAnimation(threshold = 0.05) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Helper to check if current element matches the window location hash
    const checkHashMatch = () => {
      const hash = typeof window !== 'undefined' ? window.location.hash.replace(/^#/, '').trim().toLowerCase() : '';
      if (!hash) return false;

      const elementId = (el.id || el.getAttribute('data-section') || '').toLowerCase();
      if (!elementId) return false;

      const normalizedHash = hash.replace(/[-_]/g, '');
      const normalizedId = elementId.replace(/[-_]/g, '');

      if (
        normalizedHash === normalizedId
      ) {
        setIsVisible(true);
        return true;
      }
      return false;
    };

    // If section matches the current URL hash, make it visible immediately
    if (checkHashMatch()) {
      return;
    }

    // If section is already within the visible viewport on mount, make it visible immediately
    const rect = el.getBoundingClientRect();
    const windowHeight = window.innerHeight || document.documentElement.clientHeight;
    if (rect.top < windowHeight && rect.bottom > 0) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      {
        threshold,
        rootMargin: '0px 0px 100px 0px',
      }
    );

    observer.observe(el);

    // Also listen to hashchange so clicking internal or external anchors activates the section
    const onHashChange = () => {
      checkHashMatch();
    };
    window.addEventListener('hashchange', onHashChange);

    return () => {
      observer.disconnect();
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [threshold]);

  return { ref, isVisible };
}