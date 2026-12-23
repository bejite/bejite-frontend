import React, { useState, useRef, useCallback, useEffect } from 'react';
import { FaPlay } from 'react-icons/fa';
import {
  resolvePostMediaUrl,
  getVideoPosterUrl,
  isVideoMedia,
} from '../utils/postMediaUrl';

function PostMediaModal({ item, onClose }) {
  const resolvedUrl = resolvePostMediaUrl(item?.url);
  const isVideo = isVideoMedia(item);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!resolvedUrl) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isVideo ? 'Video player' : 'Image viewer'}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        {isVideo ? (
          <video
            src={resolvedUrl}
            controls
            autoPlay
            playsInline
            className="max-w-full max-h-[85vh] w-full object-contain rounded-lg bg-black"
          />
        ) : (
          <img
            src={resolvedUrl}
            alt="Post media"
            className="max-w-full max-h-[85vh] w-full object-contain rounded-lg"
          />
        )}
        <button
          type="button"
          aria-label="Close"
          className="absolute -top-2 right-0 sm:top-0 sm:right-0 text-white text-2xl bg-black/50 hover:bg-black/70 rounded-full w-10 h-10 flex items-center justify-center"
          onClick={onClose}
        >
          ×
        </button>
      </div>
    </div>
  );
}

function VideoMediaTile({ item, onOpen, showFullMedia, matchRowHeight, rowHeight, onNaturalHeight }) {
  const videoUrl = resolvePostMediaUrl(item.url);
  const posterUrl = getVideoPosterUrl(item);
  const hoverVideoRef = useRef(null);
  const [hovering, setHovering] = useState(false);
  const [aspect, setAspect] = useState(16 / 9);
  const interactive = typeof onOpen === 'function';
  const Wrapper = interactive ? 'button' : 'div';
  const wrapperProps = interactive
    ? {
        type: 'button',
        onClick: onOpen,
        'aria-label': 'Play video',
      }
    : {};

  const handleMouseEnter = useCallback(() => {
    setHovering(true);
    const el = hoverVideoRef.current;
    if (!el || !videoUrl) return;
    el.currentTime = 0;
    el.play().catch(() => {});
  }, [videoUrl]);

  const handleMouseLeave = useCallback(() => {
    setHovering(false);
    const el = hoverVideoRef.current;
    if (!el) return;
    el.pause();
    el.currentTime = 0;
  }, []);

  const handlePosterLoad = useCallback((event) => {
    const img = event.currentTarget;
    const { naturalWidth, naturalHeight } = img;
    if (naturalWidth > 0 && naturalHeight > 0) {
      setAspect(naturalWidth / naturalHeight);
      const width = img.parentElement?.clientWidth || img.clientWidth;
      if (width > 0) {
        const viewportCap = window.innerHeight * 0.55;
        const maxHeight = window.innerWidth >= 640 ? Math.min(viewportCap, 384) : viewportCap;
        onNaturalHeight?.(Math.round(Math.min(width * (naturalHeight / naturalWidth), maxHeight)));
      }
    }
  }, [onNaturalHeight]);

  if (!videoUrl) return null;

  const frameClass = showFullMedia
    ? 'relative h-[min(70vh,32rem)] w-full'
    : rowHeight
      ? 'relative w-full'
      : matchRowHeight
        ? 'relative h-full w-full'
        : 'relative w-full max-h-[55vh] sm:max-h-96';

  return (
    <div className={`flex w-full ${matchRowHeight || showFullMedia || rowHeight ? 'h-full' : 'justify-center'}`}>
      <Wrapper
        {...wrapperProps}
        className={`${frameClass} overflow-hidden rounded-xl bg-black group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16730F]`}
        style={
          rowHeight
            ? { height: rowHeight }
            : !showFullMedia && !matchRowHeight
              ? { aspectRatio: String(aspect) }
              : undefined
        }
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {posterUrl ? (
          <img
            src={posterUrl}
            alt=""
            aria-hidden
            className="absolute inset-0 h-full w-full scale-110 object-cover blur-2xl brightness-75 saturate-150"
          />
        ) : (
          <div className="absolute inset-0 bg-neutral-900" />
        )}
        <div className="absolute inset-0 bg-black/20" aria-hidden />
        {posterUrl ? (
          <img
            src={posterUrl}
            alt="Video thumbnail"
            onLoad={handlePosterLoad}
            className={`absolute left-1/2 top-1/2 z-10 max-h-full max-w-full -translate-x-1/2 -translate-y-1/2 object-contain transition-opacity duration-200 ${
              hovering ? 'opacity-0' : 'opacity-100'
            }`}
          />
        ) : null}
        <video
          ref={hoverVideoRef}
          src={videoUrl}
          muted
          playsInline
          loop
          preload="metadata"
          className={`absolute inset-0 z-10 h-full w-full object-contain transition-opacity duration-200 ${
            hovering ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />
        <span
          className={`absolute inset-0 z-20 flex items-center justify-center bg-black/20 transition-opacity ${
            hovering ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-black/55 text-white">
            <FaPlay className="ml-1" size={22} />
          </span>
        </span>
      </Wrapper>
    </div>
  );
}

function ImageMediaTile({ item, onOpen, showFullMedia, sharedHeight, onNaturalHeight }) {
  const imageUrl = resolvePostMediaUrl(item.url);
  const frameRef = useRef(null);
  const [naturalHeight, setNaturalHeight] = useState(0);
  const interactive = typeof onOpen === 'function';
  const Wrapper = interactive ? 'button' : 'div';
  const wrapperProps = interactive
    ? {
        type: 'button',
        onClick: onOpen,
        'aria-label': 'View image',
      }
    : {};

  const reportNaturalHeight = useCallback((img) => {
    if (!img || img.dataset.naturalMedia !== 'true') return;
    const height = Math.round(img.getBoundingClientRect().height);
    if (height < 1) return;
    setNaturalHeight(height);
    onNaturalHeight?.(height);
  }, [onNaturalHeight]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || showFullMedia) return undefined;
    const observer = new ResizeObserver(() => {
      const img = frame.querySelector('img[data-natural-media="true"]');
      if (img) reportNaturalHeight(img);
    });
    observer.observe(frame);
    const img = frame.querySelector('img');
    if (img?.complete) reportNaturalHeight(img);
    return () => observer.disconnect();
  }, [reportNaturalHeight, showFullMedia, imageUrl]);

  if (!imageUrl) return null;

  if (showFullMedia) {
    return (
      <Wrapper
        {...wrapperProps}
        className="relative w-full h-[min(70vh,32rem)] rounded-xl overflow-hidden bg-black cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16730F]"
      >
        <img
          src={imageUrl}
          alt=""
          aria-hidden
          className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl brightness-75 saturate-150"
        />
        <div className="absolute inset-0 bg-black/20" aria-hidden />
        <img
          src={imageUrl}
          alt="Post media"
          className="absolute inset-0 z-10 w-full h-full object-contain hover:opacity-95 transition-opacity"
        />
      </Wrapper>
    );
  }

  const useBlurFrame = sharedHeight > 0 && naturalHeight > 0 && naturalHeight + 2 < sharedHeight;

  if (sharedHeight > 0 && naturalHeight > 0) {
    return (
      <Wrapper
        {...wrapperProps}
        ref={frameRef}
        className="relative w-full overflow-hidden rounded-xl bg-black cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16730F]"
        style={{ height: sharedHeight }}
      >
        {useBlurFrame ? (
          <>
            <img
              src={imageUrl}
              alt=""
              aria-hidden
              className="absolute inset-0 h-full w-full scale-110 object-cover blur-2xl brightness-75 saturate-150"
            />
            <div className="absolute inset-0 bg-black/20" aria-hidden />
            <img
              src={imageUrl}
              alt="Post media"
              className="absolute left-1/2 top-1/2 z-10 max-h-full max-w-full -translate-x-1/2 -translate-y-1/2 object-contain hover:opacity-95 transition-opacity"
            />
          </>
        ) : (
          <img
            src={imageUrl}
            alt="Post media"
            className="h-full w-full object-cover hover:opacity-95 transition-opacity"
          />
        )}
      </Wrapper>
    );
  }

  return (
    <Wrapper
      {...wrapperProps}
      ref={frameRef}
      className="w-full rounded-xl overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16730F]"
    >
      <img
        src={imageUrl}
        alt="Post media"
        data-natural-media="true"
        onLoad={(event) => reportNaturalHeight(event.currentTarget)}
        className="w-full rounded-xl max-h-[55vh] sm:max-h-96 object-cover hover:opacity-95 transition-opacity"
      />
    </Wrapper>
  );
}

export default function PostMediaGallery({ media, showFullMedia = false }) {
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [modalItem, setModalItem] = useState(null);
  const openLightbox = showFullMedia ? (item) => setModalItem(item) : undefined;
  const matchRowHeight =
    Array.isArray(media) &&
    media.length > 1 &&
    media.some((item) => isVideoMedia(item)) &&
    media.some((item) => !isVideoMedia(item));
  const [imageHeights, setImageHeights] = useState({});
  const sharedImageHeight =
    !showFullMedia && Array.isArray(media) && media.length > 1
      ? Math.max(0, ...Object.values(imageHeights))
      : 0;

  const handleNaturalHeight = useCallback((index, height) => {
    setImageHeights((current) => (
      current[index] === height ? current : { ...current, [index]: height }
    ));
  }, []);

  if (!media || media.length === 0) return null;

  const handleMediaScroll = (e) => {
    if (media.length <= 1) return;
    const container = e.currentTarget;
    const itemWidth = container.clientWidth * 0.8;
    if (!itemWidth) return;
    const idx = Math.round(container.scrollLeft / itemWidth);
    const bounded = Math.max(0, Math.min(idx, media.length - 1));
    setActiveMediaIndex(bounded);
  };

  return (
    <>
      <div className="space-y-2">
        <div
          className={
            media.length === 1
              ? 'grid grid-cols-1'
              : 'flex items-stretch gap-2 overflow-x-auto snap-x snap-mandatory pb-1'
          }
          onScroll={handleMediaScroll}
        >
          {media.map((item, index) => (
            <div
              key={item.id ?? `${item.url}-${index}`}
              className={
                media.length === 1
                  ? 'w-full'
                  : 'flex w-[80%] shrink-0 snap-start sm:w-[45%]'
              }
            >
              {isVideoMedia(item) ? (
                <VideoMediaTile
                  item={item}
                  showFullMedia={showFullMedia}
                  matchRowHeight={matchRowHeight && !showFullMedia}
                  rowHeight={!showFullMedia ? sharedImageHeight : 0}
                  onNaturalHeight={(height) => handleNaturalHeight(index, height)}
                  onOpen={openLightbox ? () => openLightbox(item) : undefined}
                />
              ) : (
                <ImageMediaTile
                  item={item}
                  showFullMedia={showFullMedia}
                  sharedHeight={sharedImageHeight}
                  onNaturalHeight={(height) => handleNaturalHeight(index, height)}
                  onOpen={openLightbox ? () => openLightbox(item) : undefined}
                />
              )}
            </div>
          ))}
        </div>
        {media.length > 1 && (
          <div className="flex justify-center">
            <span className="text-xs font-medium text-white bg-black/60 px-2 py-1 rounded-full">
              {activeMediaIndex + 1}/{media.length}
            </span>
          </div>
        )}
      </div>

      {showFullMedia && modalItem && (
        <PostMediaModal item={modalItem} onClose={() => setModalItem(null)} />
      )}
    </>
  );
}
