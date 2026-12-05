import '@fontsource/dm-serif-display/latin-400.css';
import '@fontsource-variable/plus-jakarta-sans';
import { router, usePage } from '@inertiajs/react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { SiteConfig, SiteNavItem } from '@/types/site-config';
import { SiteLink } from '../links';
import { usePublicScroll } from '../motion';
import '../theme.css';

function navHref(href: string) {
    return href.startsWith('#') && href !== '#' ? '/' + href : href;
}

function NavItems({
    items,
    close,
}: {
    items: SiteNavItem[];
    close: () => void;
}) {
    return items
        .filter((item) => item.visible)
        .map((item) => (
            <li key={item.id}>
                {item.children?.some((child) => child.visible) ? (
                    <details name="ypab-dropdown">
                        <summary>
                            {item.label}
                            <ChevronDown size={16} aria-hidden="true" />
                        </summary>
                        <ul>
                            <NavItems items={item.children} close={close} />
                        </ul>
                    </details>
                ) : (
                    <SiteLink href={navHref(item.href)} onClick={close}>
                        {item.label}
                    </SiteLink>
                )}
            </li>
        ));
}

export default function GuestLayout({ children }: { children: ReactNode }) {
    const { props, url } = usePage<{ siteConfig: SiteConfig }>();
    const { identity, navigation, social, units } = props.siteConfig;
    const [menuOpen, setMenuOpen] = useState(false);
    const toggle = useRef<HTMLButtonElement>(null);
    const nav = useRef<HTMLElement>(null);
    const header = useRef<HTMLElement>(null);
    const main = useRef<HTMLElement>(null);
    usePublicScroll();

    const close = () => {
        setMenuOpen(false);
        nav.current
            ?.querySelectorAll('details[open]')
            .forEach((item) => item.removeAttribute('open'));
    };
    useEffect(() => {
        const currentHeader = header.current;
        const update = () =>
            currentHeader?.toggleAttribute(
                'data-scrolled',
                window.scrollY > 32,
            );
        update();
        window.addEventListener('scroll', update, { passive: true });

        return () => window.removeEventListener('scroll', update);
    }, []);
    useEffect(() => {
        let transition: Animation | undefined;
        const unsubscribe = router.on('navigate', () => {
            transition?.cancel();

            if (
                window.matchMedia('(prefers-reduced-motion: no-preference)')
                    .matches
            ) {
                transition = main.current?.animate(
                    [{ opacity: 0.88 }, { opacity: 1 }],
                    {
                        duration: 180,
                        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    },
                );
            }
        });

        return () => {
            unsubscribe();
            transition?.cancel();
        };
    }, []);

    const home = url.split(/[?#]/)[0] === '/';
    const telephone = identity.phone?.replace(/[^+\d]/g, '');

    return (
        <div className="ypab">
            <a className="ypab-skip" href="#konten">
                Lewati ke konten
            </a>
            <div className="ypab-utility">
                <div className="ypab-container ypab-utility-inner">
                    <span>Balikpapan, Kalimantan Timur</span>
                    <div>
                        {telephone && (
                            <a href={'tel:' + telephone}>{identity.phone}</a>
                        )}
                        <SiteLink href="/contact">Kontak</SiteLink>
                    </div>
                </div>
            </div>
            <header
                className="ypab-header"
                ref={header}
                onKeyDown={(event) => {
                    if (event.key !== 'Escape') {
                        return;
                    }

                    const disclosure = (event.target as HTMLElement).closest(
                        'details[open]',
                    );

                    if (disclosure) {
                        disclosure.removeAttribute('open');
                        disclosure.querySelector('summary')?.focus();
                    } else if (menuOpen) {
                        close();
                        toggle.current?.focus();
                    }
                }}
            >
                <div className="ypab-container ypab-header-inner">
                    <SiteLink href="/" className="ypab-brand" onClick={close}>
                        {identity.logo_url ? (
                            <img src={identity.logo_url} alt="" />
                        ) : (
                            <strong>YPAB</strong>
                        )}
                        <span>{identity.name}</span>
                    </SiteLink>
                    <button
                        ref={toggle}
                        type="button"
                        className="ypab-menu-toggle"
                        aria-expanded={menuOpen}
                        aria-controls="ypab-nav"
                        onClick={() => setMenuOpen(!menuOpen)}
                    >
                        {menuOpen ? (
                            <X size={22} aria-hidden="true" />
                        ) : (
                            <Menu size={22} aria-hidden="true" />
                        )}
                        <span>Menu</span>
                    </button>
                    <nav
                        id="ypab-nav"
                        className="ypab-nav"
                        data-open={menuOpen}
                        aria-label="Navigasi utama"
                        ref={nav}
                        data-lenis-prevent
                    >
                        <ul>
                            <NavItems
                                key={url}
                                items={navigation.header.filter(
                                    (item) => item.id !== 'kontak',
                                )}
                                close={close}
                            />
                            <li>
                                <SiteLink
                                    className="ypab-button"
                                    href={home ? '#penerimaan' : '/admission'}
                                    onClick={close}
                                >
                                    Penerimaan
                                </SiteLink>
                            </li>
                        </ul>
                    </nav>
                </div>
            </header>
            <main className="ypab-main" id="konten" ref={main} tabIndex={-1}>
                {children}
            </main>
            <footer className="ypab-footer">
                <div className="ypab-container ypab-footer-grid">
                    <div>
                        <strong className="ypab-footer-brand">YPAB</strong>
                        <p>{identity.name}</p>
                        {identity.address && <p>{identity.address}</p>}
                    </div>
                    <div>
                        <h2>Satuan pendidikan</h2>
                        <ul>
                            {units?.map((unit) => (
                                <li key={unit.npsn}>
                                    <SiteLink href={unit.url}>
                                        {unit.name}
                                    </SiteLink>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h2>Informasi</h2>
                        <ul>
                            <li>
                                <SiteLink href="/admission">
                                    Penerimaan murid baru
                                </SiteLink>
                            </li>
                            <li>
                                <SiteLink href="/contact">
                                    Kontak yayasan
                                </SiteLink>
                            </li>
                            {Object.entries(social)
                                .filter(([, href]) => href)
                                .map(([name, href]) => (
                                    <li key={name}>
                                        <SiteLink href={href ?? ''}>
                                            {name[0].toUpperCase() +
                                                name.slice(1)}
                                        </SiteLink>
                                    </li>
                                ))}
                        </ul>
                    </div>
                    {navigation.footer.map((group) => {
                        const links = group.links.filter(
                            (link) => link.href !== '#',
                        );

                        return (
                            links.length > 0 && (
                                <div key={group.title}>
                                    <h2>{group.title}</h2>
                                    <ul>
                                        {links.map((link) => (
                                            <li key={link.href}>
                                                <SiteLink
                                                    href={navHref(link.href)}
                                                >
                                                    {link.label}
                                                </SiteLink>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )
                        );
                    })}
                </div>
            </footer>
        </div>
    );
}
