import { useEffect, useMemo, useRef, useState } from 'react';

const ZOOM_FACTOR = 2.5;
const LENS_SIZE = 150;
const PREVIEW_SIZE = { width: 300, height: 360 };

const makeGalleryItems = (product) => {
  const productImages = Array.isArray(product.images) ? product.images : [];
  const candidates = [
    ...productImages
      .filter((image) => image.status !== false)
      .map((image) => ({
        thumbnail: image.thumbnail || image.large || image.original,
        main: image.large || image.original || image.thumbnail,
        zoom: image.original || image.large || image.thumbnail,
      })),
    product.featured_image && {
      thumbnail: product.featured_image,
      main: product.featured_image,
      zoom: product.featured_image,
    },
    product.cat_image && {
      thumbnail: product.cat_image,
      main: product.cat_image,
      zoom: product.cat_image,
    },
  ].filter((image) => image && image.main);

  const unique = new Map();
  candidates.forEach((image) => {
    if (!unique.has(image.main)) {
      unique.set(image.main, image);
    }
  });
  return [...unique.values()];
};

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export default function ProductImageGallery({ product }) {
  const images = useMemo(() => makeGalleryItems(product), [product]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lens, setLens] = useState(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const galleryRef = useRef(null);
  const stageRef = useRef(null);
  const imageRef = useRef(null);
  const animationFrameRef = useRef(null);

  useEffect(() => {
    setActiveIndex(0);
    setLens(null);
    setLightboxOpen(false);
  }, [product.id]);

  useEffect(() => {
    if (!lightboxOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setLightboxOpen(false);
      if (event.key === 'ArrowLeft') setActiveIndex((index) => (index - 1 + images.length) % images.length);
      if (event.key === 'ArrowRight') setActiveIndex((index) => (index + 1) % images.length);
    };

    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [images.length, lightboxOpen]);

  useEffect(() => () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  }, []);

  const activeImage = images[activeIndex];
  const showImage = (index) => {
    setActiveIndex((index + images.length) % images.length);
    setLens(null);
  };

  const handlePointerMove = (event) => {
    if (event.pointerType !== 'mouse' || !activeImage?.zoom || !imageRef.current || !stageRef.current) {
      return;
    }

    const stage = stageRef.current.getBoundingClientRect();
    const image = imageRef.current;
    const naturalWidth = image.naturalWidth;
    const naturalHeight = image.naturalHeight;
    if (!naturalWidth || !naturalHeight) return;

    const scale = Math.min(stage.width / naturalWidth, stage.height / naturalHeight);
    const renderedWidth = naturalWidth * scale;
    const renderedHeight = naturalHeight * scale;
    const offsetX = (stage.width - renderedWidth) / 2;
    const offsetY = (stage.height - renderedHeight) / 2;
    const pointX = event.clientX - stage.left - offsetX;
    const pointY = event.clientY - stage.top - offsetY;

    if (pointX < 0 || pointY < 0 || pointX > renderedWidth || pointY > renderedHeight) {
      setLens(null);
      return;
    }

    const focusX = clamp(pointX, Math.min(LENS_SIZE / 2, renderedWidth / 2), Math.max(renderedWidth - LENS_SIZE / 2, renderedWidth / 2));
    const focusY = clamp(pointY, Math.min(LENS_SIZE / 2, renderedHeight / 2), Math.max(renderedHeight - LENS_SIZE / 2, renderedHeight / 2));
    const lensLeft = offsetX + focusX - LENS_SIZE / 2;
    const lensTop = offsetY + focusY - LENS_SIZE / 2;
    const backgroundWidth = renderedWidth * ZOOM_FACTOR;
    const backgroundHeight = renderedHeight * ZOOM_FACTOR;

    const nextLens = {
      left: lensLeft,
      top: lensTop,
      backgroundSize: `${backgroundWidth}px ${backgroundHeight}px`,
      backgroundPosition: `${-(focusX * ZOOM_FACTOR - LENS_SIZE / 2)}px ${-(focusY * ZOOM_FACTOR - LENS_SIZE / 2)}px`,
      previewPosition: `${-(focusX * ZOOM_FACTOR - PREVIEW_SIZE.width / 2)}px ${-(focusY * ZOOM_FACTOR - PREVIEW_SIZE.height / 2)}px`,
      previewBackgroundSize: `${backgroundWidth}px ${backgroundHeight}px`,
    };

    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    animationFrameRef.current = requestAnimationFrame(() => setLens(nextLens));
  };

  const handleGalleryKeyDown = (event) => {
    if (event.key === 'ArrowLeft' && images.length > 1) {
      event.preventDefault();
      showImage(activeIndex - 1);
    }
    if (event.key === 'ArrowRight' && images.length > 1) {
      event.preventDefault();
      showImage(activeIndex + 1);
    }
    if ((event.key === 'Enter' || event.key === ' ') && activeImage) {
      event.preventDefault();
      setLightboxOpen(true);
    }
  };

  return (
    <>
      <div
        className={`pdp-gallery${images.length <= 1 ? ' pdp-gallery-single' : ''}`}
        ref={galleryRef}
        role="group"
        aria-label="Product image gallery. Use the arrow keys to change images."
        tabIndex={0}
        onKeyDown={handleGalleryKeyDown}
      >
        {images.length > 1 && (
          <div className="pdp-thumbnails" aria-label="Product images">
            {images.map((image, index) => (
              <button
                type="button"
                key={`${image.main}-${index}`}
                className={index === activeIndex ? 'is-selected' : ''}
                aria-label={`View product image ${index + 1}`}
                aria-pressed={index === activeIndex}
                onClick={() => showImage(index)}
              >
                <img
                  src={image.thumbnail}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              </button>
            ))}
          </div>
        )}

        <div
          className="pdp-gallery-stage"
          ref={stageRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setLens(null)}
        >
          {activeImage ? (
            <img
              ref={imageRef}
              key={activeImage.main}
              className="pdp-gallery-main-image"
              src={activeImage.main}
              alt={`${product.name}, view ${activeIndex + 1}`}
              fetchPriority={activeIndex === 0 ? 'high' : 'auto'}
              loading={activeIndex === 0 ? 'eager' : 'lazy'}
              decoding="async"
              onLoad={() => setLens(null)}
            />
          ) : (
            <span className="pdp-gallery-placeholder">Image unavailable</span>
          )}

          {images.length > 1 && (
            <>
              <button
                type="button"
                className="pdp-gallery-nav pdp-gallery-previous"
                aria-label="Previous product image"
                onClick={() => showImage(activeIndex - 1)}
              >
                ‹
              </button>
              <button
                type="button"
                className="pdp-gallery-nav pdp-gallery-next"
                aria-label="Next product image"
                onClick={() => showImage(activeIndex + 1)}
              >
                ›
              </button>
            </>
          )}

          {lens && activeImage?.zoom && (
            <div
              className="pdp-magnifier-lens"
              aria-hidden="true"
              style={{
                left: lens.left,
                top: lens.top,
                backgroundImage: `url(${JSON.stringify(activeImage.zoom)})`,
                backgroundSize: lens.backgroundSize,
                backgroundPosition: lens.backgroundPosition,
              }}
            />
          )}

          {activeImage && (
            <button
              type="button"
              className="pdp-open-image"
              aria-label="Open enlarged product image"
              onClick={() => setLightboxOpen(true)}
            >
              <span aria-hidden="true">⌕</span>
            </button>
          )}
        </div>

        {lens && activeImage?.zoom && (
          <div
            className="pdp-zoom-preview"
            role="img"
            aria-label="Magnified view of the product image"
            style={{
              backgroundImage: `url(${JSON.stringify(activeImage.zoom)})`,
              backgroundSize: lens.previewBackgroundSize,
              backgroundPosition: lens.previewPosition,
            }}
          />
        )}
      </div>

      {lightboxOpen && activeImage && (
        <div
          className="pdp-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Enlarged image of ${product.name}`}
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            className="pdp-lightbox-close"
            aria-label="Close enlarged image"
            autoFocus
            onClick={() => setLightboxOpen(false)}
          >
            ×
          </button>
          {images.length > 1 && (
            <>
              <button
                type="button"
                className="pdp-lightbox-nav pdp-lightbox-previous"
                aria-label="Previous product image"
                onClick={(event) => {
                  event.stopPropagation();
                  showImage(activeIndex - 1);
                }}
              >
                ‹
              </button>
              <button
                type="button"
                className="pdp-lightbox-nav pdp-lightbox-next"
                aria-label="Next product image"
                onClick={(event) => {
                  event.stopPropagation();
                  showImage(activeIndex + 1);
                }}
              >
                ›
              </button>
            </>
          )}
          <img
            src={activeImage.zoom || activeImage.main}
            alt={`${product.name}, enlarged view ${activeIndex + 1}`}
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
