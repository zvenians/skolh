import { Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';

export function SiteLink({
    href,
    children,
    className,
    onClick,
}: {
    href: string;
    children: ReactNode;
    className?: string;
    onClick?: () => void;
}) {
    const local =
        href.startsWith('/') && !href.startsWith('//') && !href.includes('\\');

    if (local && !href.includes('#')) {
        return (
            <Link href={href} className={className} onClick={onClick}>
                {children}
            </Link>
        );
    }

    if ((local || /^(https?:\/\/|mailto:|tel:|#)/.test(href)) && href !== '#') {
        return (
            <a href={href} className={className} onClick={onClick}>
                {children}
            </a>
        );
    }

    return null;
}

export function DirectionArrow() {
    return <ArrowUpRight size={18} aria-hidden="true" className="ypab-arrow" />;
}
