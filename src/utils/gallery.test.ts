import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampPan,
  clampSlideIndex,
  clampZoom,
  computePinchScale,
  getNextSlideIndex,
  getPrevSlideIndex,
  getProjectGallery,
  getTouchDistance,
  getTouchMidpoint,
  resolveSwipeDirection,
} from './gallery';

test('slide index helpers wrap cleanly across boundaries', () => {
  assert.equal(clampSlideIndex(0, 4), 0);
  assert.equal(clampSlideIndex(4, 4), 0);
  assert.equal(clampSlideIndex(-1, 4), 3);
  assert.equal(clampSlideIndex(3, 0), 0);

  assert.equal(getNextSlideIndex(3, 4), 0);
  assert.equal(getNextSlideIndex(0, 4), 1);
  assert.equal(getPrevSlideIndex(0, 4), 3);
  assert.equal(getPrevSlideIndex(2, 4), 1);
});

test('resolveSwipeDirection detects swipes and brisk flicks while ignoring vertical drags', () => {
  assert.equal(resolveSwipeDirection(-80, 10), 'next');
  assert.equal(resolveSwipeDirection(80, -12), 'prev');
  assert.equal(resolveSwipeDirection(-25, 0), 'none');
  assert.equal(resolveSwipeDirection(-28, 4, 45, -0.6), 'next');
  assert.equal(resolveSwipeDirection(30, 5, 45, 0.55), 'prev');
  assert.equal(resolveSwipeDirection(-60, 90), 'none');
  assert.equal(resolveSwipeDirection(50, 50), 'none');
});

test('pinch-to-zoom math computes distance, midpoint, and clamped scale accurately', () => {
  assert.equal(getTouchDistance({ x: 0, y: 0 }, { x: 30, y: 40 }), 50);
  assert.deepEqual(getTouchMidpoint({ x: 10, y: 20 }, { x: 50, y: 80 }), { x: 30, y: 50 });

  assert.equal(clampZoom(0.4), 1);
  assert.equal(clampZoom(2.5), 2.5);
  assert.equal(clampZoom(7), 4);

  assert.equal(computePinchScale(1, 100, 200), 2);
  assert.equal(computePinchScale(2, 100, 50), 1);
  assert.equal(computePinchScale(3, 100, 250), 4);
  assert.equal(computePinchScale(1.5, 0, 100), 1.5);
});

test('clampPan resets to origin at 1x and constrains zoomed panning within viewport bounds', () => {
  assert.deepEqual(clampPan(120, -80, 1, 400, 800), { x: 0, y: 0 });
  assert.deepEqual(clampPan(500, -900, 2, 400, 800), { x: 200, y: -400 });
  assert.deepEqual(clampPan(80, -150, 2, 400, 800), { x: 80, y: -150 });
});

test('getProjectGallery returns project galleryImages or falls back to single imageUrl', () => {
  const multi = getProjectGallery({
    title: 'Sharma Ji Carpentry Works',
    imageUrl: '/thumb.jpg',
    galleryImages: [
      { url: '/s1.jpg', caption: 'Hero' },
      { url: '/s2.jpg', caption: 'Services' },
    ],
  });
  assert.equal(multi.length, 2);
  assert.equal(multi[0].url, '/s1.jpg');

  const single = getProjectGallery({
    title: 'Rebel Test',
    imageUrl: '/rebel.jpg',
  });
  assert.equal(single.length, 1);
  assert.equal(single[0].url, '/rebel.jpg');
});
