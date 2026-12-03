import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { ProjectScreenshot } from '../types';
import { useApp } from '../context/AppContext';
import {
  clampPan,
  clampSlideIndex,
  clampZoom,
  computePinchScale,
  getNextSlideIndex,
  getPrevSlideIndex,
  getTouchDistance,
  getTouchMidpoint,
  MAX_ZOOM,
  MIN_ZOOM,
  resolveSwipeDirection,
} from '../utils/gallery';

interface ProjectGalleryLightboxProps {
  open: boolean;
  projectTitle: string;
  images: ProjectScreenshot[];
  initialIndex?: number;
  onClose: () => void;
}

const SLIDE_TRANSITION_MS = 380;

export function ProjectGalleryLightbox({
  open,
  projectTitle,
  images,
  initialIndex = 0,
  onClose,
}: ProjectGalleryLightboxProps) {
  const { language } = useApp();
  const [activeIndex, setActiveIndex] = useState(() => clampSlideIndex(initialIndex, images.length));
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isAnimatingSlide, setIsAnimatingSlide] = useState(false);

  // Zoom & pan state for the active photo
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPinchingOrPanning, setIsPinchingOrPanning] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const slideTimerRef = useRef<number | null>(null);

  // Mutable gesture refs for responsive 60fps interaction
  const swipeRef = useRef<{
    startX: number;
    startY: number;
    startTime: number;
    pointerId?: number;
  } | null>(null);

  const pinchRef = useRef<{
    initialDistance: number;
    initialZoom: number;
    initialPanX: number;
    initialPanY: number;
    initialMidX: number;
    initialMidY: number;
  } | null>(null);

  const panRef = useRef<{
    startX: number;
    startY: number;
    initialPanX: number;
    initialPanY: number;
    pointerId?: number;
  } | null>(null);

  const lastTapRef = useRef<{ time: number; x: number; y: number } | null>(null);

  const clearSlideTimer = useCallback(() => {
    if (slideTimerRef.current !== null) {
      window.clearTimeout(slideTimerRef.current);
      slideTimerRef.current = null;
    }
  }, []);

  const resetZoom = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setIsPinchingOrPanning(false);
  }, []);

  useEffect(() => {
    if (open) {
      clearSlideTimer();
      setActiveIndex(clampSlideIndex(initialIndex, images.length));
      setDragOffsetX(0);
      setIsAnimatingSlide(false);
      resetZoom();
    }
    return clearSlideTimer;
  }, [open, initialIndex, images.length, clearSlideTimer, resetZoom]);

  const getStageWidth = () => stageRef.current?.clientWidth || window.innerWidth || 390;
  const getStageHeight = () => stageRef.current?.clientHeight || window.innerHeight || 700;

  const animateToSlide = useCallback(
    (direction: 'next' | 'prev') => {
      if (images.length <= 1) return;
      clearSlideTimer();
      resetZoom();
      setIsAnimatingSlide(true);

      const targetOffset = direction === 'next' ? -getStageWidth() : getStageWidth();
      setDragOffsetX(targetOffset);

      slideTimerRef.current = window.setTimeout(() => {
        setIsAnimatingSlide(false);
        setDragOffsetX(0);
        setActiveIndex((prev) =>
          direction === 'next'
            ? getNextSlideIndex(prev, images.length)
            : getPrevSlideIndex(prev, images.length)
        );
        slideTimerRef.current = null;
      }, SLIDE_TRANSITION_MS);
    },
    [images.length, clearSlideTimer, resetZoom]
  );

  const goNext = useCallback(() => {
    if (isAnimatingSlide || images.length <= 1) return;
    animateToSlide('next');
  }, [animateToSlide, isAnimatingSlide, images.length]);

  const goPrev = useCallback(() => {
    if (isAnimatingSlide || images.length <= 1) return;
    animateToSlide('prev');
  }, [animateToSlide, isAnimatingSlide, images.length]);

  const jumpToIndex = useCallback(
    (targetIdx: number) => {
      const clamped = clampSlideIndex(targetIdx, images.length);
      if (clamped === activeIndex || isAnimatingSlide) return;
      clearSlideTimer();
      resetZoom();
      setDragOffsetX(0);
      setActiveIndex(clamped);
    },
    [activeIndex, images.length, isAnimatingSlide, clearSlideTimer, resetZoom]
  );

  const adjustZoomBy = useCallback((delta: number) => {
    setZoom((prevZoom) => {
      const nextZoom = clampZoom(prevZoom + delta, MIN_ZOOM, MAX_ZOOM);
      setPan((prevPan) => clampPan(prevPan.x, prevPan.y, nextZoom, getStageWidth(), getStageHeight()));
      return nextZoom;
    });
  }, []);

  const toggleDoubleTapZoom = useCallback(
    (clientX: number, clientY: number) => {
      if (zoom > 1.05) {
        resetZoom();
        return;
      }
      const rect = stageRef.current?.getBoundingClientRect();
      const targetZoom = 2.25;
      if (rect) {
        const offsetX = clientX - (rect.left + rect.width / 2);
        const offsetY = clientY - (rect.top + rect.height / 2);
        const nextPan = clampPan(
          -offsetX * (targetZoom - 1) * 0.75,
          -offsetY * (targetZoom - 1) * 0.75,
          targetZoom,
          rect.width,
          rect.height
        );
        setZoom(targetZoom);
        setPan(nextPan);
      } else {
        setZoom(targetZoom);
        setPan({ x: 0, y: 0 });
      }
    },
    [zoom, resetZoom]
  );

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        adjustZoomBy(0.5);
      } else if (e.key === '-') {
        e.preventDefault();
        adjustZoomBy(-0.5);
      } else if (e.key === '0') {
        e.preventDefault();
        resetZoom();
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [open, onClose, goNext, goPrev, adjustZoomBy, resetZoom]);

  useEffect(() => {
    if (!open) return;
    thumbRefs.current[activeIndex]?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }, [activeIndex, open]);

  // Attach non-passive wheel listener for smooth trackpad/mouse zoom
  useEffect(() => {
    if (!open) return;
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) > 0) {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 0.25 : -0.25;
        setZoom((prevZoom) => {
          const nextZoom = clampZoom(prevZoom + factor, MIN_ZOOM, MAX_ZOOM);
          setPan((prevPan) =>
            clampPan(prevPan.x, prevPan.y, nextZoom, stageEl.clientWidth, stageEl.clientHeight)
          );
          return nextZoom;
        });
      }
    };

    stageEl.addEventListener('wheel', onWheel, { passive: false });
    return () => stageEl.removeEventListener('wheel', onWheel);
  }, [open]);

  if (!open || images.length === 0) return null;

  const safeIndex = clampSlideIndex(activeIndex, images.length);
  const prevIndex = getPrevSlideIndex(safeIndex, images.length);
  const nextIndex = getNextSlideIndex(safeIndex, images.length);
  const current = images[safeIndex];
  const prevImage = images[prevIndex];
  const nextImage = images[nextIndex];
  const currentCaption =
    language === 'hi' && current.captionHi ? current.captionHi : current.caption;
  const hasMultiple = images.length > 1;

  // Touch handlers: 2-finger pinch-to-zoom, 1-finger pan (zoomed), or 1-finger card slide (1x)
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (isAnimatingSlide) return;

    if (e.touches.length === 2) {
      swipeRef.current = null;
      panRef.current = null;
      setDragOffsetX(0);

      const p1 = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      const p2 = { x: e.touches[1].clientX, y: e.touches[1].clientY };
      const mid = getTouchMidpoint(p1, p2);
      pinchRef.current = {
        initialDistance: getTouchDistance(p1, p2),
        initialZoom: zoom,
        initialPanX: pan.x,
        initialPanY: pan.y,
        initialMidX: mid.x,
        initialMidY: mid.y,
      };
      setIsPinchingOrPanning(true);
      return;
    }

    if (e.touches.length === 1) {
      const touch = e.touches[0];
      const now = Date.now();
      if (
        lastTapRef.current &&
        now - lastTapRef.current.time < 280 &&
        Math.hypot(touch.clientX - lastTapRef.current.x, touch.clientY - lastTapRef.current.y) < 36
      ) {
        lastTapRef.current = null;
        toggleDoubleTapZoom(touch.clientX, touch.clientY);
        return;
      }
      lastTapRef.current = { time: now, x: touch.clientX, y: touch.clientY };

      if (zoom > 1.02) {
        panRef.current = {
          startX: touch.clientX,
          startY: touch.clientY,
          initialPanX: pan.x,
          initialPanY: pan.y,
        };
        setIsPinchingOrPanning(true);
      } else if (hasMultiple) {
        swipeRef.current = {
          startX: touch.clientX,
          startY: touch.clientY,
          startTime: now,
        };
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const p1 = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      const p2 = { x: e.touches[1].clientX, y: e.touches[1].clientY };
      const currentDistance = getTouchDistance(p1, p2);
      const currentMid = getTouchMidpoint(p1, p2);

      const nextZoom = computePinchScale(
        pinchRef.current.initialZoom,
        pinchRef.current.initialDistance,
        currentDistance,
        MIN_ZOOM,
        MAX_ZOOM
      );

      const rawPanX = pinchRef.current.initialPanX + (currentMid.x - pinchRef.current.initialMidX);
      const rawPanY = pinchRef.current.initialPanY + (currentMid.y - pinchRef.current.initialMidY);
      const clampedPan = clampPan(rawPanX, rawPanY, nextZoom, getStageWidth(), getStageHeight());

      setZoom(nextZoom);
      setPan(clampedPan);
      return;
    }

    if (e.touches.length === 1 && panRef.current && zoom > 1.02) {
      const touch = e.touches[0];
      const nextPan = clampPan(
        panRef.current.initialPanX + (touch.clientX - panRef.current.startX),
        panRef.current.initialPanY + (touch.clientY - panRef.current.startY),
        zoom,
        getStageWidth(),
        getStageHeight()
      );
      setPan(nextPan);
      return;
    }

    if (e.touches.length === 1 && swipeRef.current) {
      const touch = e.touches[0];
      const dx = touch.clientX - swipeRef.current.startX;
      const dy = touch.clientY - swipeRef.current.startY;
      if (Math.abs(dx) > Math.abs(dy)) {
        const limit = getStageWidth() * 0.92;
        setDragOffsetX(Math.max(-limit, Math.min(limit, dx)));
      }
    }
  };

  const finishSwipe = (dx: number, dy: number, elapsedMs: number) => {
    const velocity = elapsedMs > 0 ? dx / elapsedMs : 0;
    const threshold = Math.min(85, getStageWidth() * 0.16);
    const direction = resolveSwipeDirection(dx, dy, threshold, velocity);

    swipeRef.current = null;

    if (direction === 'next') {
      animateToSlide('next');
    } else if (direction === 'prev') {
      animateToSlide('prev');
    } else if (Math.abs(dx) > 2) {
      setIsAnimatingSlide(true);
      setDragOffsetX(0);
      clearSlideTimer();
      slideTimerRef.current = window.setTimeout(() => {
        setIsAnimatingSlide(false);
        slideTimerRef.current = null;
      }, SLIDE_TRANSITION_MS);
    } else {
      setDragOffsetX(0);
      setIsAnimatingSlide(false);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (pinchRef.current && e.touches.length < 2) {
      pinchRef.current = null;
      setIsPinchingOrPanning(false);
      if (zoom <= 1.04) {
        resetZoom();
      }
      return;
    }

    if (panRef.current && e.touches.length === 0) {
      panRef.current = null;
      setIsPinchingOrPanning(false);
      return;
    }

    if (swipeRef.current && e.touches.length === 0) {
      const endTouch = e.changedTouches[0];
      const dx = endTouch.clientX - swipeRef.current.startX;
      const dy = endTouch.clientY - swipeRef.current.startY;
      const elapsed = Date.now() - swipeRef.current.startTime;
      finishSwipe(dx, dy, elapsed);
    }
  };

  // Mouse/pointer drag support for desktop users
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || e.button !== 0 || isAnimatingSlide) return;

    if (zoom > 1.02) {
      panRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        initialPanX: pan.x,
        initialPanY: pan.y,
        pointerId: e.pointerId,
      };
      setIsPinchingOrPanning(true);
    } else if (hasMultiple) {
      swipeRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        startTime: Date.now(),
        pointerId: e.pointerId,
      };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (panRef.current && panRef.current.pointerId === e.pointerId && zoom > 1.02) {
      const nextPan = clampPan(
        panRef.current.initialPanX + (e.clientX - panRef.current.startX),
        panRef.current.initialPanY + (e.clientY - panRef.current.startY),
        zoom,
        getStageWidth(),
        getStageHeight()
      );
      setPan(nextPan);
      return;
    }

    if (swipeRef.current && swipeRef.current.pointerId === e.pointerId) {
      const dx = e.clientX - swipeRef.current.startX;
      const dy = e.clientY - swipeRef.current.startY;
      if (Math.abs(dx) > Math.abs(dy)) {
        const limit = getStageWidth() * 0.92;
        setDragOffsetX(Math.max(-limit, Math.min(limit, dx)));
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (panRef.current && panRef.current.pointerId === e.pointerId) {
      panRef.current = null;
      setIsPinchingOrPanning(false);
      return;
    }

    if (swipeRef.current && swipeRef.current.pointerId === e.pointerId) {
      const dx = e.clientX - swipeRef.current.startX;
      const dy = e.clientY - swipeRef.current.startY;
      const elapsed = Date.now() - swipeRef.current.startTime;
      finishSwipe(dx, dy, elapsed);
    }
  };

  const handlePointerCancel = () => {
    swipeRef.current = null;
    panRef.current = null;
    pinchRef.current = null;
    setIsPinchingOrPanning(false);
    setDragOffsetX(0);
  };

  // Compute physical card-sliding depth based on horizontal slide progress
  const stageWidth = getStageWidth();
  const dragProgress = Math.min(1, Math.abs(dragOffsetX) / Math.max(1, stageWidth));
  const activeCardScale = 1 - dragProgress * 0.06;
  const sideCardScale = 0.92 + dragProgress * 0.08;
  const sideCardOpacity = 0.5 + dragProgress * 0.5;
  const trackTransition = isAnimatingSlide
    ? `transform ${SLIDE_TRANSITION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`
    : 'none';
  const cardDepthTransition = isAnimatingSlide
    ? `transform ${SLIDE_TRANSITION_MS}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${SLIDE_TRANSITION_MS}ms ease`
    : 'none';
  const zoomTransition = isPinchingOrPanning
    ? 'none'
    : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${projectTitle} fullscreen photo viewer`}
      data-testid="project-gallery-lightbox"
      className="fixed inset-0 z-[70] flex flex-col bg-[#050508]/98 backdrop-blur-md text-[#F5F3FF]"
    >
      {/* Compact Top Bar with Zoom Controls & Close */}
      <div className="flex items-center justify-between gap-2 sm:gap-3 px-3 sm:px-5 py-2.5 border-b border-white/10 bg-[#09090F]/90 shrink-0 z-20">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-[#A1A1AA]">
            <span className="font-mono tabular-nums font-semibold text-[#A78BFA] whitespace-nowrap shrink-0">
              {safeIndex + 1} / {images.length}
            </span>
            <span aria-hidden="true" className="shrink-0">·</span>
            <span className="truncate font-medium text-[#F5F3FF]">{projectTitle}</span>
          </div>
          <p className="text-[11px] sm:text-xs text-[#A1A1AA] truncate mt-0.5">{currentCaption}</p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Zoom Controls */}
          <div className="inline-flex items-center rounded-xl border border-white/15 bg-white/5 p-0.5">
            <button
              type="button"
              onClick={() => adjustZoomBy(-0.5)}
              disabled={zoom <= MIN_ZOOM}
              aria-label="Zoom out"
              className="h-8 w-8 sm:h-9 sm:w-9 inline-flex items-center justify-center rounded-lg text-[#F5F3FF] hover:bg-white/10 disabled:opacity-35 transition-colors"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span
              data-testid="lightbox-zoom-level"
              className="px-1 sm:px-1.5 font-mono tabular-nums text-[11px] font-medium text-[#D4D4D8] min-w-[38px] sm:min-w-[44px] text-center whitespace-nowrap"
            >
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => adjustZoomBy(0.5)}
              disabled={zoom >= MAX_ZOOM}
              aria-label="Zoom in"
              className="h-8 w-8 sm:h-9 sm:w-9 inline-flex items-center justify-center rounded-lg text-[#F5F3FF] hover:bg-white/10 disabled:opacity-35 transition-colors"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            {zoom > 1.02 && (
              <button
                type="button"
                onClick={resetZoom}
                aria-label="Reset zoom"
                className="h-8 w-8 sm:h-9 sm:w-9 inline-flex items-center justify-center rounded-lg text-[#A78BFA] hover:bg-white/10 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close fullscreen gallery"
            className="h-9 w-9 sm:h-10 sm:w-10 inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#F5F3FF] hover:bg-white/15 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Fullscreen Card-Sliding & Pinch-Zoom Stage */}
      <div
        ref={stageRef}
        className={`relative flex-1 min-h-0 overflow-hidden select-none touch-none ${
          zoom > 1.02 ? 'cursor-grab active:cursor-grabbing' : hasMultiple ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handlePointerCancel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onDoubleClick={(e) => toggleDoubleTapZoom(e.clientX, e.clientY)}
      >
        {/* Desktop Prev Arrow */}
        {hasMultiple && zoom <= 1.05 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label="Previous screenshot"
            className="hidden sm:inline-flex absolute left-4 top-1/2 -translate-y-1/2 z-20 h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#11111B]/85 text-[#F5F3FF] hover:bg-[#8B5CF6] hover:border-[#8B5CF6] shadow-xl transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {/* Smooth 3-Card Sliding Track: [Prev | Current | Next] */}
        <div
          className="relative w-full h-full"
          style={{
            transform: `translate3d(${dragOffsetX}px, 0, 0)`,
            transition: trackTransition,
            willChange: 'transform',
          }}
        >
          {/* Previous Card */}
          {hasMultiple && (
            <div
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center p-2 sm:p-6 pointer-events-none"
              style={{
                transform: `translate3d(-100%, 0, 0) scale(${sideCardScale})`,
                opacity: sideCardOpacity,
                transition: cardDepthTransition,
              }}
            >
              <div className="max-h-full max-w-full rounded-2xl overflow-hidden border border-white/12 bg-[#0B0B14] shadow-2xl">
                <img
                  src={prevImage.url}
                  alt=""
                  draggable={false}
                  className="max-h-[calc(100dvh-195px)] sm:max-h-[calc(100dvh-156px)] max-w-[96vw] sm:max-w-[88vw] w-auto h-auto object-contain block"
                />
              </div>
            </div>
          )}

          {/* Active Card (Pinch-to-Zoom + Pan enabled) */}
          <figure
            className="absolute inset-0 flex items-center justify-center p-2 sm:p-6"
            style={{
              transform: `scale(${zoom > 1.01 ? 1 : activeCardScale})`,
              transition: cardDepthTransition,
            }}
          >
            <div
              className="max-h-full max-w-full flex items-center justify-center"
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                transition: zoomTransition,
                willChange: 'transform',
              }}
            >
              <img
                src={current.url}
                alt={`${projectTitle} — ${current.caption}`}
                draggable={false}
                className="max-h-[calc(100dvh-195px)] sm:max-h-[calc(100dvh-156px)] max-w-[96vw] sm:max-w-[88vw] w-auto h-auto object-contain rounded-xl border border-white/15 shadow-2xl bg-[#0B0B14] block"
              />
            </div>
          </figure>

          {/* Next Card */}
          {hasMultiple && (
            <div
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center p-2 sm:p-6 pointer-events-none"
              style={{
                transform: `translate3d(100%, 0, 0) scale(${sideCardScale})`,
                opacity: sideCardOpacity,
                transition: cardDepthTransition,
              }}
            >
              <div className="max-h-full max-w-full rounded-2xl overflow-hidden border border-white/12 bg-[#0B0B14] shadow-2xl">
                <img
                  src={nextImage.url}
                  alt=""
                  draggable={false}
                  className="max-h-[calc(100dvh-195px)] sm:max-h-[calc(100dvh-156px)] max-w-[96vw] sm:max-w-[88vw] w-auto h-auto object-contain block"
                />
              </div>
            </div>
          )}
        </div>

        {/* Desktop Next Arrow */}
        {hasMultiple && zoom <= 1.05 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label="Next screenshot"
            className="hidden sm:inline-flex absolute right-4 top-1/2 -translate-y-1/2 z-20 h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#11111B]/85 text-[#F5F3FF] hover:bg-[#8B5CF6] hover:border-[#8B5CF6] shadow-xl transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Bottom Bar: Mobile Prev/Next + Gesture Hint + Thumbnail Strip */}
      {hasMultiple && (
        <div className="border-t border-white/10 bg-[#09090F]/95 px-3 sm:px-5 py-2.5 shrink-0 z-20 space-y-2">
          <div className="flex items-center justify-between gap-2 sm:hidden">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous screenshot"
              className="min-h-[38px] px-3 inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 text-xs font-medium text-[#F5F3FF] active:bg-white/15"
            >
              <ChevronLeft className="w-4 h-4" />
              {language === 'hi' ? 'पिछला' : 'Prev'}
            </button>
            <span className="text-[11px] text-[#A1A1AA] text-center">
              {zoom > 1.05
                ? language === 'hi'
                  ? 'ज़ूम रीसेट करने के लिए डबल टैप करें'
                  : 'Double-tap to reset zoom'
                : language === 'hi'
                ? 'स्लाइड करें · उँगलियों से ज़ूम करें'
                : 'Slide to switch · Pinch to zoom'}
            </span>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next screenshot"
              className="min-h-[38px] px-3 inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 text-xs font-medium text-[#F5F3FF] active:bg-white/15"
            >
              {language === 'hi' ? 'अगला' : 'Next'}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div
            role="tablist"
            aria-label="Project screenshots"
            className="flex items-center justify-center gap-2 overflow-x-auto pb-0.5"
          >
            {images.map((item, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={item.url}
                  ref={(el) => {
                    thumbRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={`View screenshot ${idx + 1}: ${item.caption}`}
                  onClick={() => jumpToIndex(idx)}
                  className={`relative h-12 w-16 sm:h-13 sm:w-20 shrink-0 rounded-lg overflow-hidden border-2 transition-all ${
                    isSelected
                      ? 'border-[#8B5CF6] opacity-100 scale-105'
                      : 'border-white/15 opacity-55 hover:opacity-90'
                  }`}
                >
                  <img
                    src={item.url}
                    alt={item.caption}
                    loading="lazy"
                    className="w-full h-full object-cover object-top"
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
