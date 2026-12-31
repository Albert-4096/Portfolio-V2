/* The page works without the kit, including when motion is reduced. */
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if (!reduced.matches) {
  import('/vendor/motion-kit.min.js').then(({ animate, animateMini, press, spring, springValue, frame }) => {
    if (reduced.matches) return;
    animateDiagram(animate, springValue, frame);

    // The two cuts of the A slide into place once. Keep both visible throughout.
    const joint = document.querySelector('.alberyt-mark .joint');
    const lock = animate(joint, { translateX: [6, 0], translateY: [6, 0], duration: 460, ease: 'out(3)' });

    reduced.addEventListener('change', () => lock.complete(), { once: true });
    document.documentElement.classList.add('springs');
    press('.btn', el => {
      if (reduced.matches) return;
      animateMini(el, { transform: 'scale(0.97)' }, { type: spring, visualDuration: 0.12, bounce: 0 });
      return () => animateMini(el, { transform: 'scale(1)' }, { type: spring, visualDuration: 0.18, bounce: 0 });
    });
  });
}

function animateDiagram(animate, springValue, frame) {
  const diagram = document.querySelector('.diagram');
  const get = id => diagram.querySelector('#' + id);
  const report = get('report'), board = get('board'), records = get('records');
  const sheets = [...get('stack').children], backing = get('backing');
  const left = get('left-wall'), right = get('right-wall');
  const lower = get('lower-guides'), upper = get('upper-guides');
  const leaders = get('leaders'), labels = get('labels');
  const dots = leaders.querySelectorAll('circle'), lines = leaders.querySelector('path');
  const scan = get('scan'), pulse = get('pulse'), write = get('write'), reveal = get('reveal');

  const orbit = { stiffness: 130, damping: 22, restDelta: 0.0001, restSpeed: 0.001 };
  const yaw = springValue(0, orbit), pitch = springValue(0, orbit);
  const pose = { fold: 0, turn: 0 };

  // Orthographic camera. At rest the two axes project to (±.92, .44).
  const elevation = Math.asin(.44 / .92);
  function project() {
    const angle = Math.PI / 4 + yaw.get() * (1 - pose.turn) - pose.turn * .46;
    const tilt = elevation + pitch.get() - pose.fold * .18;
    const depth = Math.cos(tilt) / Math.cos(elevation);
    const gap = depth * (1 - pose.fold * .70);
    const a = .92 * Math.SQRT2 * Math.cos(angle), c = -.92 * Math.SQRT2 * Math.sin(angle);
    const b = -c * Math.sin(tilt), d = a * Math.sin(tilt);
    const point = (x, y, z) => [292 + a*x + c*y, 237 + b*x + d*y + gap*z];
    const plane = (el, origin, x = a, y = b, u = c, v = d) =>
      el.setAttribute('transform', `matrix(${x} ${y} ${u} ${v} ${origin.join(' ')})`);

    const [x, y] = point(-98, -122, -128);
    sheets.forEach((sheet, i) => plane(sheet, [x, y + (16 - 4*i) * depth]));
    plane(report, [x, y]);
    plane(board, point(0, 0, 0));
    plane(left, point(-110, 110, 0), a, b, 0, depth);
    plane(right, point(110, 110, 0), -c, -d, 0, depth);
    const [rx, ry] = point(-98, -122, 126);
    plane(backing, [rx, ry + 8 * depth]);
    plane(records, [rx, ry]);

    // Project the vertical guides and the three callouts with their surfaces.
    const guides = (from, to) => [[-98, 122], [98, -122]]
      .map(([x, y]) => `M${point(x, y, from)}v${(to-from)*gap}`).join('');
    upper.setAttribute('d', guides(-128, 0));
    lower.setAttribute('d', guides(0, 126) + `M${point(98, 122, 0)}v${126 * gap}`);
    const anchors = [point(52, -75, -128), point(-68, 84, 0), point(76, -46, 126)];
    anchors.forEach(([x, y], i) => {
      dots[i].setAttribute('cx', x);
      dots[i].setAttribute('cy', y);
    });
    lines.setAttribute('d',
      `M${anchors[0]}H472L505 56H558M${anchors[1]}H103L70 211H28M${anchors[2]}H466L496 406H565`);
    leaders.style.opacity = labels.style.opacity = Math.max(0, 1 - pose.fold * 3);
  }

  // One pass through the pipeline. On hover or keyboard focus only replay the data flow.
  let assembly, running;
  function play(assemble) {
    if (reduced.matches || running) return;
    const start = assemble ? 1050 : 0;
    if (assemble) {
      assembly = animate(pose, {
        fold: [{ to: 1, duration: 520, ease: 'inOutSine' }, { to: 0, duration: 980, ease: 'out(3)' }],
        turn: [{ to: 1, duration: 590, ease: 'inOutSine' }, { to: 0, duration: 1150, ease: 'inOut(3)' }],
        onUpdate: project,
        onComplete: () => { assembly = null; }
      });
    }
    const flow = { height: 244, scan: 0, pulse: 0, write: 0 };
    running = animate(flow, {
      // Dim the records while the planes close, then reveal them beneath the write head.
      height: { to: assemble ? 0 : 244, duration: 400, delay: 260, ease: 'inOutSine' },
      scan: { to: 1, delay: start, duration: 810, ease: 'inOutSine' },
      pulse: { to: 1, delay: start + 630, duration: 550, ease: 'out(2)' },
      write: { to: 1, delay: start + 930, duration: 900, ease: 'inOutSine' },
      onUpdate: () => {
        scan.setAttribute('y', flow.scan * 292);
        scan.setAttribute('opacity', flow.scan > 0 && flow.scan < 1 ? 1 : 0);
        pulse.setAttribute('transform', `scale(${.82 + 1.28 * flow.pulse})`);
        pulse.setAttribute('opacity', Math.sin(Math.PI * flow.pulse));
        write.setAttribute('y', flow.write * 292);
        write.setAttribute('opacity', flow.write > 0 && flow.write < 1 ? 1 : 0);
        if (assemble) reveal.setAttribute('height', Math.min(244, flow.height + 292 * flow.write));
      },
      onComplete: () => { running = null; }
    });
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < .25) return;
    observer.disconnect();
    play(true);
  }, { threshold: .25 });
  observer.observe(diagram);
  yaw.on('change', () => frame.render(project));
  pitch.on('change', () => frame.render(project));
  diagram.addEventListener('pointermove', e => {
    if (reduced.matches || e.pointerType === 'touch') return;
    yaw.set((e.offsetX / diagram.clientWidth - .5) * .44);
    pitch.set((e.offsetY / diagram.clientHeight - .5) * .11);
  });
  diagram.addEventListener('pointerleave', () => { yaw.set(0); pitch.set(0); });
  diagram.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') play(false); });
  diagram.parentElement.addEventListener('focus', () => play(false));
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return;
    assembly?.complete();
    running?.complete();
    yaw.jump(0);
    pitch.jump(0);
  });
}
