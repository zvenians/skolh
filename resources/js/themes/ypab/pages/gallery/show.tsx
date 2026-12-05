import { Head } from '@inertiajs/react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import type { GalleryAlbumResource } from '@/types';
import { SiteLink } from '../../links';

export default function GalleryShow({
    album,
}: {
    album: GalleryAlbumResource;
}) {
    const dialog = useRef<HTMLDialogElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    const [index, setIndex] = useState(0);
    const image = album.images[index];
    const move = (direction: number) => {
        setIndex((current) =>
            Math.min(album.images.length - 1, Math.max(0, current + direction)),
        );
    };

    return (
        <section className="ypab-container ypab-section ypab-gallery">
            <Head title={album.title} />
            <SiteLink href="/gallery" className="ypab-text-link">
                Kembali ke galeri
            </SiteLink>
            <h1>{album.title}</h1>
            {album.description && <p>{album.description}</p>}
            {album.images.length ? (
                <ul className="ypab-gallery-grid">
                    {album.images.map((photo, position) => (
                        <li key={photo.id}>
                            <button
                                type="button"
                                aria-label={
                                    'Buka foto ' +
                                    (photo.caption || position + 1)
                                }
                                onClick={(event) => {
                                    trigger.current = event.currentTarget;
                                    setIndex(position);
                                    dialog.current?.showModal();
                                }}
                            >
                                <img
                                    src={photo.image_url}
                                    alt={photo.caption ?? ''}
                                    loading="lazy"
                                />
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p>Album ini belum memiliki foto.</p>
            )}
            <dialog
                className="ypab-lightbox"
                ref={dialog}
                aria-label={album.title}
                data-lenis-prevent
                onClose={() => trigger.current?.focus()}
                onKeyDown={(event) => {
                    if (event.key === 'ArrowLeft') {
                        event.preventDefault();
                        move(-1);
                    }

                    if (event.key === 'ArrowRight') {
                        event.preventDefault();
                        move(1);
                    }
                }}
            >
                {image && (
                    <figure>
                        <img
                            key={image.id}
                            src={image.image_url}
                            alt={
                                image.caption ??
                                'Foto dari album ' + album.title
                            }
                        />
                        <figcaption>{image.caption}</figcaption>
                    </figure>
                )}
                <div className="ypab-lightbox-controls">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={index === 0}
                        onClick={() => move(-1)}
                    >
                        Sebelumnya
                    </Button>
                    <span aria-live="polite">
                        {index + 1} / {album.images.length}
                    </span>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={index >= album.images.length - 1}
                        onClick={() => move(1)}
                    >
                        Berikutnya
                    </Button>
                    <form method="dialog">
                        <Button type="submit" variant="outline">
                            Tutup
                        </Button>
                    </form>
                </div>
            </dialog>
        </section>
    );
}
