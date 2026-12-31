/* The page works without the kit, including when motion is reduced. */
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  import('/vendor/motion-kit.min.js').then(({ animate, animateMini, press, spring }) => {
    // The two cuts of the A slide into place once. Keep both visible throughout.
    const joint = document.querySelector('.alberyt-mark .joint');
    animate(joint, { translateX: [6, 0], translateY: [6, 0], duration: 460, ease: 'out(3)' });

    document.documentElement.classList.add('springs');
    press('.btn', el => {
      animateMini(el, { transform: 'scale(0.97)' }, { type: spring, visualDuration: 0.12, bounce: 0 });
      return () => animateMini(el, { transform: 'scale(1)' }, { type: spring, visualDuration: 0.18, bounce: 0 });
    });
  });
}
