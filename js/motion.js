/* The page works without the kit, including when motion is reduced. */
import { animate, animateMini, press, spring, springValue, frame } from '/vendor/motion-kit.min.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if (!reduced.matches) {
  document.documentElement.classList.add('springs');
  press('.btn', el => {
    if (reduced.matches) return;
    animateMini(el, { transform: 'scale(0.97)' }, { type: spring, visualDuration: 0.12, bounce: 0 });
    return () => animateMini(el, { transform: 'scale(1)' }, { type: spring, visualDuration: 0.18, bounce: 0 });
  });
}

animateDiagram();

function animateDiagram() {
  const exhibit = document.querySelector('.exhibit');
  const link = exhibit.querySelector('.drawing');
  const controls = exhibit.querySelector('.controls');
  const pause = controls.querySelector('.pause');
  const captions = [...exhibit.querySelectorAll('[data-target]')];
  const diagram = document.querySelector('.diagram');
  const get = id => diagram.querySelector('#' + id);
  const report = get('report'), board = get('board'), records = get('records');
  const sheets = [...get('stack').children], backing = get('backing');
  const left = get('left-wall'), right = get('right-wall');
  const lower = get('lower-guides'), upper = get('upper-guides');
  const leaders = get('leaders'), labels = get('labels');
  const caption = link.querySelector('.caption');
  const scan = get('scan'), pulse = get('pulse'), write = get('write'), reveal = get('reveal');

  const scenes = [get('ehds'), get('firmat'), get('clipa')];
  const layers = scenes.map(scene => [...scene.querySelectorAll('[data-plane]')].map(el => {
    const [x, y, z, face] = el.dataset.plane.split(' ');
    return { el, x: +x, y: +y, z: +z, face };
  }));
  const annotations = [leaders, ...scenes.slice(1).map(scene => scene.querySelector('.annotations'))];
  const points = annotations.map(group => group.querySelectorAll('circle'));
  function callouts(i, anchors, path, opacity) {
    annotations[i].style.opacity = opacity;
    anchors.forEach(([x, y], j) => {
      points[i][j].setAttribute('cx', x);
      points[i][j].setAttribute('cy', y);
    });
    annotations[i].firstElementChild.setAttribute('d', path);
  }
  const playhead = get('playhead');
  // Hidroelectrica turnover in billions of lei, 2014–25. Draw farthest first.
  const turnover = [3.41, 3.18, 3.34, 3.25, 4.26, 4.15, 3.84, 6.34, 9.22, 12.34, 9.66, 9.76];
  const columns = turnover.map((value, i) => {
    const bar = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    bar.innerHTML = `<g><rect width="62" height="1" fill="var(--tint)"/><rect width="62" height="1" fill="url(#hatch)"/></g>
      <rect width="20" height="1" fill="var(--print)"/><rect width="20" height="62" class="paper"/>`;
    get('columns').prepend(bar);
    return { faces: bar.children, y: 153 - i*26, height: value * 14 };
  });

  let index = 0, outgoing = -1, paused = false, inView = false;
  const orbit = { stiffness: 130, damping: 22, restDelta: 0.0001, restSpeed: 0.001 };
  const yaw = springValue(0, orbit), pitch = springValue(0, orbit);
  const pose = { fold: 0, turn: 0, rise: 1 };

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

    const visibility = Math.max(0, 1 - pose.fold * 3);
    // Rotate all three products in the same coordinate system during a handoff.
    for (const i of [outgoing, index]) {
      if (i < 1) continue;
      for (const { el, x, y, z, face } of layers[i]) {
        const origin = point(x, y, z);
        if (face === 'front') plane(el, origin, a, b, 0, gap);
        else if (face === 'side') plane(el, origin, -c, -d, 0, gap);
        else if (face === 'across') plane(el, origin, -c, -d, a, b);
        else plane(el, origin);
      }
      if (i === 1) {
        const tops = columns.map(({ faces, y, height }, year) => {
          const progress = Math.min(1, Math.max(0, pose.rise * 1.65 - year * .055));
          const h = height * (1 - (1 - progress) ** 3);
          const top = point(-39, y, 66 - h);
          plane(faces[0], top, a, b, 0, h * gap);
          plane(faces[1], point(23, y, 66 - h), -c, -d, 0, h * gap);
          plane(faces[2], top, -c, -d, a, b);
          return point(-26, y - 10, 66 - h);
        });
        callouts(i, [tops[9], tops[0]], `M${tops[9]}L383 38H498M${tops[0]}H95L67 286H25`, visibility * pose.rise);
      } else {
        const wide = point(-145, -30, -33), short = point(185, -9, -5);
        callouts(i, [wide, short], `M${wide}H89L60 98H26M${short}H509L539 241H576`, visibility);
      }
    }
    if (index !== 0 && outgoing !== 0) return;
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
    callouts(0, anchors, `M${anchors[0]}H472L505 56H558M${anchors[1]}H103L70 211H28M${anchors[2]}H466L496 406H565`, visibility);
    labels.style.opacity = visibility;
  }

  // One pass through the pipeline. On hover or keyboard focus only replay the data flow.
  let assembly, running;
  function play(assemble) {
    if (reduced.matches || paused || running || transition) return;
    if (index === 1) {
      if (pose.rise < 1) {
        running = animate(pose, { rise: 1, duration: 720, ease: 'linear', onUpdate: project,
          onComplete: () => { running = null; } });
      }
      return;
    }
    if (index === 2) {
      const head = { x: 12 };
      running = animate(head, { x: 255, duration: 2300, ease: 'inOutSine',
        onUpdate: () => playhead.setAttribute('transform', `translate(${head.x} 0)`),
        onComplete: () => { running = null; } });
      return;
    }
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

  let timer, transition, first = true;
  function schedule() {
    clearTimeout(timer);
    if (!inView || document.hidden || paused || reduced.matches || link.matches(':focus-visible')) return;
    if (matchMedia('(hover: hover)').matches && link.matches(':hover')) return;
    timer = setTimeout(() => change(1), 6000);
  }

  function change(step) {
    transition?.complete();
    assembly?.complete();
    running?.complete();
    outgoing = index;
    index = (index + step + scenes.length) % scenes.length;
    const from = scenes[outgoing], to = scenes[index];
    to.style.opacity = 0;
    to.removeAttribute('display');
    const mix = { progress: 0 };
    if (index === 1) pose.rise = reduced.matches || paused ? 1 : .15;
    let switched = false;
    function draw() {
      const t = mix.progress;
      const weight = Math.max(0, Math.min(1, (t - .31) / .38));
      pose.turn = step * .48 * Math.sin(2 * Math.PI * t);
      pose.fold = .7 * Math.sin(Math.PI * t) ** 2;
      from.style.opacity = 1 - weight;
      to.style.opacity = weight;
      caption.style.opacity = Math.abs(1 - 2 * weight);
      if (index === 1) pose.rise = Math.max(pose.rise, t - .49);
      if (t >= .5 && !switched) {
        switched = true;
        captions[outgoing].hidden = true;
        captions[index].hidden = false;
        link.setAttribute('href', captions[index].dataset.target);
      }
      project();
    }
    function finish() {
      from.setAttribute('display', 'none');
      outgoing = -1;
      transition = null;
      play(false);
    }
    if (reduced.matches || paused) {
      mix.progress = 1;
      draw();
      finish();
    } else {
      transition = animate(mix, { progress: 1, duration: 1150, ease: 'inOutSine', onUpdate: draw, onComplete: finish });
    }
    schedule();
  }

  function syncMotion() {
    document.documentElement.classList.toggle('paused', paused);
    pause.setAttribute('aria-pressed', String(paused));
    document.dispatchEvent(new Event('motionchange'));
    if (paused || reduced.matches) {
      pose.rise = 1;
      transition?.complete();
      assembly?.complete();
      running?.complete();
      yaw.jump(0);
      pitch.jump(0);
    }
    schedule();
  }

  controls.hidden = false;
  controls.querySelector('.prev').onclick = () => change(-1);
  controls.querySelector('.next').onclick = () => change(1);
  pause.onclick = () => { paused = !paused; syncMotion(); };
  link.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse') { clearTimeout(timer); play(false); }
  });
  link.addEventListener('pointerleave', schedule);
  link.addEventListener('focus', () => { clearTimeout(timer); play(false); });
  link.addEventListener('blur', schedule);
  reduced.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', schedule);
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .25;
    if (inView && first) { first = false; play(true); }
    schedule();
  }, { threshold: .25 });
  observer.observe(diagram);
  yaw.on('change', () => frame.render(project));
  pitch.on('change', () => frame.render(project));
  diagram.addEventListener('pointermove', e => {
    if (paused || reduced.matches || e.pointerType === 'touch') return;
    yaw.set((e.offsetX / diagram.clientWidth - .5) * .44);
    pitch.set((e.offsetY / diagram.clientHeight - .5) * .11);
  });
  diagram.addEventListener('pointerleave', () => { yaw.set(0); pitch.set(0); });
}
