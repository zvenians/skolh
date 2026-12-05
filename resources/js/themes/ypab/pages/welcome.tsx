import { Head, usePage } from '@inertiajs/react';
import type { SiteConfig } from '@/types/site-config';
import { DirectionArrow, SiteLink } from '../links';
import { Reveal } from '../motion';

type Story = {
    slug: string;
    title: string;
    excerpt?: string | null;
    featured_image?: string | null;
};

export default function Welcome({
    articles = [],
    announcements = [],
    facilities = [],
    hasGallery = false,
    hasExtracurriculars = false,
}: {
    articles?: Story[];
    announcements?: Story[];
    facilities?: Story[];
    hasGallery?: boolean;
    hasExtracurriculars?: boolean;
}) {
    const { siteConfig: site } = usePage<{ siteConfig: SiteConfig }>().props;
    const {
        identity,
        hero,
        about,
        units = [],
        cta,
        sections,
        pageMeta,
        foundation,
    } = site;
    const heroImage = hero.side_image_url ?? hero.bg_image_url;
    const phone = identity.phone?.replace(/[^+\d]/g, '');
    const schoolLife = [
        ...(facilities.length
            ? [{ href: '/facilities', label: 'Fasilitas sekolah' }]
            : []),
        ...(hasExtracurriculars
            ? [{ href: '/extracurriculars', label: 'Ekstrakurikuler' }]
            : []),
        ...(hasGallery ? [{ href: '/gallery', label: 'Galeri foto' }] : []),
    ];

    return (
        <>
            <Head title={pageMeta.title}>
                {pageMeta.description && (
                    <meta name="description" content={pageMeta.description} />
                )}
                <meta property="og:title" content={pageMeta.title} />
                {pageMeta.description && (
                    <meta
                        property="og:description"
                        content={pageMeta.description}
                    />
                )}
                {heroImage && <meta property="og:image" content={heroImage} />}
            </Head>
            {sections.hero.enabled ? (
                <section className="ypab-hero">
                    <div
                        className="ypab-container ypab-hero-grid"
                        data-photo={Boolean(heroImage)}
                    >
                        <div className="ypab-hero-copy">
                            <Reveal>
                                <p className="ypab-location">
                                    {hero.subtitle || identity.name}
                                </p>
                            </Reveal>
                            <Reveal delay={0.08}>
                                <h1>
                                    {[hero.title, hero.title_accent]
                                        .filter(Boolean)
                                        .join(' ') || identity.name}
                                </h1>
                            </Reveal>
                            <Reveal delay={0.16}>
                                {hero.description && (
                                    <p className="ypab-hero-description">
                                        {hero.description}
                                    </p>
                                )}
                                <div className="ypab-actions">
                                    {hero.cta_buttons.map((button) => (
                                        <SiteLink
                                            key={button.href}
                                            href={button.href}
                                            className={
                                                button.variant === 'primary'
                                                    ? 'ypab-button'
                                                    : 'ypab-text-link'
                                            }
                                        >
                                            {button.label}
                                            <DirectionArrow />
                                        </SiteLink>
                                    ))}
                                </div>
                            </Reveal>
                        </div>
                        {heroImage ? (
                            <img
                                className="ypab-hero-image"
                                src={heroImage}
                                alt=""
                                fetchPriority="high"
                            />
                        ) : (
                            <div className="ypab-hero-index">
                                <p>Balikpapan, Kalimantan Timur</p>
                                <ul>
                                    {units.map((unit) => (
                                        <li key={unit.npsn}>
                                            <a
                                                href={
                                                    '#unit-' +
                                                    unit.level.toLowerCase()
                                                }
                                            >
                                                {unit.level}
                                                <DirectionArrow />
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </section>
            ) : (
                <h1 className="ypab-container ypab-section">{identity.name}</h1>
            )}
            <section
                id="tentang"
                className="ypab-container ypab-section ypab-editorial"
            >
                <Reveal>
                    <p className="ypab-kicker">Tentang yayasan</p>
                    <h2>
                        {sections.about.enabled ? about.heading : identity.name}
                    </h2>
                </Reveal>
                <Reveal className="ypab-prose">
                    {sections.about.enabled &&
                        about.plain_content
                            ?.split(/\n+/)
                            .filter(Boolean)
                            .map((paragraph, index) => (
                                <p key={index}>{paragraph}</p>
                            ))}
                    <p>
                        Pendidikan Advent menempatkan Kristus di pusat
                        pembelajaran. Iman dan pengetahuan bertumbuh bersama,
                        dengan pelayanan kepada sesama sebagai bagian dari
                        kehidupan.
                    </p>
                    {foundation && (
                        <dl className="ypab-foundation-record">
                            <div>
                                <dt>NPYP</dt>
                                <dd>{foundation.npyp}</dd>
                            </div>
                            <div>
                                <dt>Tanggal pendirian yayasan</dt>
                                <dd>
                                    <time dateTime={foundation.founded}>
                                        {new Intl.DateTimeFormat('id-ID', {
                                            dateStyle: 'long',
                                            timeZone: 'Asia/Makassar',
                                        }).format(new Date(foundation.founded))}
                                    </time>
                                </dd>
                            </div>
                        </dl>
                    )}
                    <SiteLink
                        href="https://adventisteducation.org/brand-standards"
                        className="ypab-text-link"
                    >
                        Tentang pendidikan Advent
                        <DirectionArrow />
                    </SiteLink>
                </Reveal>
            </section>
            <section id="program" className="ypab-surface">
                <div className="ypab-container ypab-section">
                    <Reveal>
                        <h2>Satuan pendidikan</h2>
                    </Reveal>
                    <ul className="ypab-units">
                        {units.map((unit) => (
                            <li
                                key={unit.npsn}
                                id={'unit-' + unit.level.toLowerCase()}
                            >
                                <SiteLink href={unit.url} className="ypab-unit">
                                    <span className="ypab-unit-level">
                                        {unit.level}
                                    </span>
                                    <h3>{unit.name}</h3>
                                    <span className="ypab-unit-meta">
                                        NPSN {unit.npsn}
                                        <DirectionArrow />
                                    </span>
                                </SiteLink>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
            {schoolLife.length > 0 && (
                <section
                    id="fasilitas"
                    className="ypab-container ypab-section ypab-editorial"
                >
                    <Reveal>
                        <h2>Kehidupan sekolah</h2>
                    </Reveal>
                    <ul className="ypab-list">
                        {schoolLife.map((item) => (
                            <li key={item.href}>
                                <SiteLink href={item.href}>
                                    {item.label}
                                    <DirectionArrow />
                                </SiteLink>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
            {(articles.length > 0 || announcements.length > 0) && (
                <section className="ypab-container ypab-section" id="berita">
                    <Reveal>
                        <h2>Berita dan pengumuman</h2>
                    </Reveal>
                    <div className="ypab-news">
                        {articles[0] && (
                            <article>
                                <SiteLink
                                    href={'/articles/' + articles[0].slug}
                                    className="ypab-feature"
                                >
                                    {articles[0].featured_image && (
                                        <span className="ypab-story-image">
                                            <img
                                                src={articles[0].featured_image}
                                                alt=""
                                                loading="lazy"
                                            />
                                        </span>
                                    )}
                                    <h3>{articles[0].title}</h3>
                                    {articles[0].excerpt && (
                                        <p>{articles[0].excerpt}</p>
                                    )}
                                </SiteLink>
                            </article>
                        )}
                        <ul className="ypab-list">
                            {articles.slice(1).map((story) => (
                                <li key={story.slug}>
                                    <SiteLink href={'/articles/' + story.slug}>
                                        {story.title}
                                        <DirectionArrow />
                                    </SiteLink>
                                </li>
                            ))}
                            {announcements.map((story) => (
                                <li key={'announcement-' + story.slug}>
                                    <SiteLink
                                        href={'/announcements/' + story.slug}
                                    >
                                        {story.title}
                                        <DirectionArrow />
                                    </SiteLink>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}
            <section className="ypab-admission" id="penerimaan">
                <div className="ypab-container ypab-section ypab-editorial">
                    <Reveal>
                        <h2>{cta.title || 'Penerimaan murid baru'}</h2>
                    </Reveal>
                    <Reveal>
                        {cta.subtitle && <p>{cta.subtitle}</p>}
                        <SiteLink
                            className="ypab-button"
                            href={cta.button_href || '/admission'}
                        >
                            {cta.button_label || 'Informasi penerimaan'}
                            <DirectionArrow />
                        </SiteLink>
                    </Reveal>
                </div>
            </section>
            {sections.contact.enabled && (
                <section
                    className="ypab-container ypab-section ypab-editorial"
                    id="kontak"
                >
                    <Reveal>
                        <h2>Hubungi yayasan</h2>
                    </Reveal>
                    <div className="ypab-contact">
                        <address>
                            {identity.address && <p>{identity.address}</p>}
                            {phone && (
                                <p>
                                    <SiteLink
                                        className="ypab-text-link"
                                        href={'tel:' + phone}
                                    >
                                        {identity.phone}
                                    </SiteLink>
                                </p>
                            )}
                            {identity.email && (
                                <p>
                                    <SiteLink
                                        className="ypab-text-link"
                                        href={'mailto:' + identity.email}
                                    >
                                        {identity.email}
                                    </SiteLink>
                                </p>
                            )}
                            {units
                                .filter((unit) => unit.email)
                                .map((unit) => (
                                    <p key={unit.npsn}>
                                        {unit.level}:{' '}
                                        <SiteLink
                                            className="ypab-text-link"
                                            href={'mailto:' + unit.email}
                                        >
                                            {unit.email}
                                        </SiteLink>
                                    </p>
                                ))}
                        </address>
                        {identity.map_url && (
                            <SiteLink
                                href={identity.map_url}
                                className="ypab-text-link"
                            >
                                Lihat lokasi di peta
                                <DirectionArrow />
                            </SiteLink>
                        )}
                    </div>
                </section>
            )}
        </>
    );
}
