import {
  ShaderMount, ShaderFitOptions, getShaderColorFromString as color, getShaderNoiseTexture,
  liquidMetalFragmentShader, warpFragmentShader, WarpPatterns,
  halftoneDotsFragmentShader, HalftoneDotsTypes, HalftoneDotsGrids
} from '@paper-design/shaders';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const sizing = {
  u_scale: 1, u_rotation: 0, u_originX: .5, u_originY: .5,
  u_offsetX: 0, u_offsetY: 0, u_worldWidth: 0, u_worldHeight: 0
};

// Each effect has a CSS or SVG fallback. Only allocate a canvas near the viewport.
const observer = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    observer.unobserve(target);
    mount(target).catch(() => target.replaceChildren());
  }
}, { rootMargin: '250px' });
document.querySelectorAll('[data-effect]').forEach(el => observer.observe(el));

async function mount(el) {
  const effect = el.dataset.effect;
  const image = effect === 'warp' ? getShaderNoiseTexture() : new Image();
  if (effect === 'metal') image.src = '/assets/metal-mask.png';
  if (effect === 'dots') image.src = '/assets/fold.svg';
  await image.decode();

  const shaders = {
    metal: [liquidMetalFragmentShader, {
      // The A is preprocessed with toProcessedLiquidMetal. Leave the paper behind it visible.
      u_image: image, u_isImage: true, u_shape: 0, u_fit: ShaderFitOptions.contain,
      u_colorBack: color('#aaaaac00'), u_colorTint: color('#ffffff'), u_scale: .6,
      u_repetition: 2, u_contour: .4, u_distortion: .07, u_softness: .1,
      u_angle: 70, u_shiftRed: .3, u_shiftBlue: .3
    }],
    dots: [halftoneDotsFragmentShader, {
      u_image: image, u_fit: ShaderFitOptions.cover, u_type: HalftoneDotsTypes.gooey,
      u_colorBack: color('#f2f1e8'), u_colorFront: color('#2b2b2b'),
      u_originalColors: false, u_inverted: false, u_grid: HalftoneDotsGrids.hex,
      u_size: .5, u_radius: 1.25, u_contrast: .4, u_grainMixer: .2, u_grainOverlay: .2, u_grainSize: .5
    }],
    warp: [warpFragmentShader, {
      u_noiseTexture: image, u_fit: ShaderFitOptions.none, u_shape: WarpPatterns.checks,
      u_colors: ['#121212', '#9470ff', '#121212', '#8838ff'].map(color), u_colorsCount: 4,
      u_softness: 1, u_proportion: .45, u_swirl: .8, u_swirlIterations: 10, u_distortion: .25, u_shapeScale: .1
    }]
  };
  const [shader, uniforms] = shaders[effect];
  const speed = () => reduced.matches || effect === 'dots' || document.documentElement.classList.contains('paused') ? 0 : 1;
  const surface = new ShaderMount(el, shader, { ...sizing, ...uniforms }, undefined,
    speed(), 0, effect === 'metal' ? 5 : 1, effect === 'warp' ? 560000 : 1000000, ['u_image']);
  const update = () => surface.setSpeed(speed());
  reduced.addEventListener('change', update);
  document.addEventListener('motionchange', update);
  surface.canvasElement.addEventListener('webglcontextlost', () => surface.dispose());
}
