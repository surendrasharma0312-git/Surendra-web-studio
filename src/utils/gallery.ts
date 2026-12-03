import type { PortfolioProject, ProjectScreenshot } from '../types';

export type SwipeDirection = 'next' | 'prev' | 'none';

export interface Point2D {
  x: number;
  y: number;
}

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;

export function clampSlideIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  return ((index % total) + total) % total;
}

export function getNextSlideIndex(current: number, total: number): number {
  return clampSlideIndex(current + 1, total);
}

export function getPrevSlideIndex(current: number, total: number): number {
  return clampSlideIndex(current - 1, total);
}

/**
 * Resolves a horizontal touch/pointer swipe gesture into next/prev/none.
 * Supports either crossing the distance threshold or a brisk horizontal flick.
 */
export function resolveSwipeDirection(
  deltaX: number,
  deltaY: number,
  thresholdPx = 45,
  velocityPxPerMs = 0
): SwipeDirection {
  const absX = Math.abs(deltaX);
  const absY = Math.abs(deltaY);
  if (absX <= absY) {
    return 'none';
  }
  const isFastFlick = absX >= 22 && Math.abs(velocityPxPerMs) >= 0.45;
  if (absX < thresholdPx && !isFastFlick) {
    return 'none';
  }
  return deltaX < 0 ? 'next' : 'prev';
}

export function clampZoom(scale: number, min = MIN_ZOOM, max = MAX_ZOOM): number {
  if (!Number.isFinite(scale)) return min;
  return Math.min(max, Math.max(min, Math.round(scale * 1000) / 1000));
}

export function getTouchDistance(p1: Point2D, p2: Point2D): number {
  return Math.hypot(p2.x - p1.x, p2.y - p1.y);
}

export function getTouchMidpoint(p1: Point2D, p2: Point2D): Point2D {
  return {
    x: (p1.x + p2.x) / 2,
    y: (p1.y + p2.y) / 2,
  };
}

export function computePinchScale(
  initialScale: number,
  initialDistance: number,
  currentDistance: number,
  min = MIN_ZOOM,
  max = MAX_ZOOM
): number {
  if (initialDistance <= 0 || currentDistance <= 0) {
    return clampZoom(initialScale, min, max);
  }
  return clampZoom(initialScale * (currentDistance / initialDistance), min, max);
}

/**
 * Clamps pan offsets when zoomed in so the photo cannot be dragged completely out of view.
 */
export function clampPan(
  panX: number,
  panY: number,
  scale: number,
  viewportWidth: number,
  viewportHeight: number
): Point2D {
  if (scale <= 1.01) {
    return { x: 0, y: 0 };
  }
  const maxX = Math.max(0, ((scale - 1) * viewportWidth) / 2);
  const maxY = Math.max(0, ((scale - 1) * viewportHeight) / 2);
  return {
    x: Math.min(maxX, Math.max(-maxX, panX)),
    y: Math.min(maxY, Math.max(-maxY, panY)),
  };
}

export function getProjectGallery(
  project: Pick<PortfolioProject, 'title' | 'imageUrl' | 'galleryImages'>
): ProjectScreenshot[] {
  if (project.galleryImages && project.galleryImages.length > 0) {
    return project.galleryImages.filter((item) => Boolean(item.url?.trim()));
  }
  if (project.imageUrl?.trim()) {
    return [{ url: project.imageUrl.trim(), caption: project.title }];
  }
  return [];
}
