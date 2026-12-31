// Entry for /vendor/motion-kit.min.js. Only what js/motion.js uses, so esbuild can tree-shake the rest.
// anime.js: SVG drawing. Motion: scroll-linked values, WAAPI fills and gesture springs.
export { animate, createDrawable } from 'animejs';
export { animateMini, mapValue, press, scroll, spring, springValue, motionValue, styleEffect } from 'motion';
