// Entry for /vendor/motion-kit.min.js. Only what js/motion.js and js/stage.js use, so esbuild can tree-shake the rest.
// anime.js: SVG drawing. Motion: scroll-linked values, WAAPI fills and gesture springs.
export { animate, createDrawable } from 'animejs';
export { animateMini, mapValue, motionValue, press, scroll, spring, springValue, styleEffect } from 'motion';
