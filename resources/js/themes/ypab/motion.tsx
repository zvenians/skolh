import { router } from '@inertiajs/react';
import { motion, useReducedMotion } from 'framer-motion';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { useEffect } from 'react';
import type { ReactNode } from 'react';

const easing = [0.22, 1, 0.36, 1] as const;

export function Reveal({
    children,
    delay = 0,
    className,
}: {
    children: ReactNode;
    delay?: number;
    className?: string;
}) {
    const reduced = useReducedMotion();

    return (
        <motion.div
            className={className}
            initial={reduced ? false : { opacity: 0.82, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{
                duration: reduced ? 0 : 0.52,
                delay: reduced ? 0 : delay,
                ease: easing,
            }}
        >
            {children}
        </motion.div>
    );
}

export function usePublicScroll() {
    useEffect(() => {
        const media = window.matchMedia(
            '(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
        );
        let lenis: Lenis | undefined;
        const configure = () => {
            lenis?.destroy();
            lenis = media.matches
                ? new Lenis({
                      autoRaf: true,
                      syncTouch: false,
                      anchors: false,
                      allowNestedScroll: true,
                      prevent: (node) =>
                          node.matches(
                              '[role="dialog"], dialog, [data-lenis-prevent], [scroll-region]',
                          ),
                  })
                : undefined;
        };
        const reset = () => {
            lenis?.stop();
            lenis?.start();
        };
        const unsubscribe = router.on('navigate', reset);
        media.addEventListener('change', configure);
        window.addEventListener('hashchange', reset);
        window.addEventListener('popstate', reset);
        configure();

        return () => {
            unsubscribe();
            media.removeEventListener('change', configure);
            window.removeEventListener('hashchange', reset);
            window.removeEventListener('popstate', reset);
            lenis?.destroy();
        };
    }, []);
}
