import { useEffect, type RefObject } from 'react';

/**
 * Scrollcraft-lite: a compact adaptation of the reference runtime's techniques.
 * One passive scroll listener writes a target; one rAF loop walks a smoothed playhead toward it.
 *   data-sc-act            tall section with a sticky stage; publishes --p (0..1) on itself
 *   data-sc-cue="a b fi fo" opacity/rise window keyed to the act's progress (inside an act)
 *   data-sc-in             staggered reveal on entering the viewport (children of [data-sc-stagger] get --i)
 *   data-sc-kinetic        headline reveals word by word through a mask
 *   data-sc-parallax="k"   vertical drift relative to viewport centre
 *   data-sc-spotlight      publishes --sc-mx/--sc-my for a pointer-tracked light
 *   data-sc-magnet="k" / data-sc-tilt="deg"   pointer-driven transforms (fine pointers only)
 * Reduced motion: nothing is hidden or moved; content is simply visible. Touch/small screens: no pointer or parallax effects.
 */
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
const $$ = (root: ParentNode, sel: string) => Array.from(root.querySelectorAll<HTMLElement>(sel));

export function useScrollcraft(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const small = matchMedia('(max-width: 860px)').matches || matchMedia('(hover: none)').matches;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches && !small;
    root.classList.add('sc-on');
    const cleanups: Array<() => void> = [];

    // Kinetic headlines: wrap words in masked spans (once).
    $$(root, '[data-sc-kinetic]').forEach(el => {
      if (el.dataset.scSplit) return;
      el.dataset.scSplit = '1';
      const text = el.textContent ?? '';
      el.setAttribute('aria-label', text);
      el.textContent = '';
      text.split(/\s+/).filter(Boolean).forEach((w, i) => {
        const o = document.createElement('span');
        o.className = 'sc-line'; o.style.display = 'inline-block'; o.style.setProperty('--l', String(i)); o.setAttribute('aria-hidden', 'true');
        const s = document.createElement('span'); s.textContent = w; o.appendChild(s);
        el.appendChild(o); el.appendChild(document.createTextNode(' '));
      });
    });

    // Reveals
    $$(root, '[data-sc-stagger]').forEach(p => Array.from(p.children).forEach((c, i) => (c as HTMLElement).style.setProperty('--i', String(i))));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$(root, '[data-sc-in], [data-sc-kinetic]').forEach(el => io.observe(el));
    cleanups.push(() => io.disconnect());

    // Acts, cues, parallax: one smoothed playhead.
    const acts = $$(root, '[data-sc-act]').map(el => ({
      el, cur: 0, tgt: 0,
      cues: $$(el, '[data-sc-cue]').map(c => { const n = (c.dataset.scCue ?? '').trim().split(/\s+/).map(parseFloat); return { c, a: n[0] || 0, b: n[1] ?? 1, fi: n[2] || 0.07, fo: n[3] || 0.07 }; }),
    }));
    const drifts = small ? [] : $$(root, '[data-sc-parallax]').map(el => ({ el, k: parseFloat(el.dataset.scParallax || '0.15'), cur: 0 }));
    const lerpRate = 0.14;
    let raf = 0, running = false;
    const measure = () => {
      const vh = innerHeight;
      acts.forEach(a => { const r = a.el.getBoundingClientRect(); a.tgt = clamp(-r.top / Math.max(1, r.height - vh)); });
    };
    const frame = () => {
      let busy = false;
      acts.forEach(a => {
        const d = a.tgt - a.cur;
        if (Math.abs(d) > 0.0004) { a.cur += d * lerpRate; busy = true; } else a.cur = a.tgt;
        a.el.style.setProperty('--p', a.cur.toFixed(4));
        a.cues.forEach(q => {
          const up = smooth((a.cur - q.a) / q.fi);
          const down = q.b >= 1 ? 1 : 1 - smooth((a.cur - (q.b - q.fo)) / q.fo);
          q.c.style.setProperty('--sc-o', (up * down).toFixed(3));
        });
      });
      drifts.forEach(p => {
        const r = p.el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) return;
        const tgt = (r.top + r.height / 2 - innerHeight / 2) * -p.k;
        const base = parseFloat(p.el.dataset.scBase || '0');
        const next = base + (tgt - base) * 0.12;
        p.el.dataset.scBase = String(next);
        p.el.style.transform = `translate3d(0, ${next.toFixed(1)}px, 0)`;
        if (Math.abs(tgt - next) > 0.3) busy = true;
      });
      if (busy) raf = requestAnimationFrame(frame); else running = false;
    };
    const kick = () => { measure(); if (!running) { running = true; raf = requestAnimationFrame(frame); } };
    addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick);
    kick();
    cleanups.push(() => { removeEventListener('scroll', kick); removeEventListener('resize', kick); cancelAnimationFrame(raf); });

    // Pointer effects: fine pointers only, never on forms or the map.
    if (fine) {
      $$(root, '[data-sc-spotlight]').forEach(el => {
        const mv = (e: PointerEvent) => { const r = el.getBoundingClientRect(); el.style.setProperty('--sc-mx', ((e.clientX - r.left) / r.width).toFixed(3)); el.style.setProperty('--sc-my', ((e.clientY - r.top) / r.height).toFixed(3)); };
        el.addEventListener('pointermove', mv); cleanups.push(() => el.removeEventListener('pointermove', mv));
      });
      $$(root, '[data-sc-magnet]').forEach(el => {
        const k = parseFloat(el.dataset.scMagnet || '0.3');
        const mv = (e: PointerEvent) => { const r = el.getBoundingClientRect(); el.style.transition = 'transform .15s ease-out'; el.style.transform = `translate3d(${((e.clientX - r.left - r.width / 2) * k).toFixed(1)}px, ${((e.clientY - r.top - r.height / 2) * k).toFixed(1)}px, 0)`; };
        const lv = () => { el.style.transition = 'transform .7s cubic-bezier(.23,1,.32,1)'; el.style.transform = ''; };
        el.addEventListener('pointermove', mv); el.addEventListener('pointerleave', lv);
        cleanups.push(() => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerleave', lv); });
      });
      $$(root, '[data-sc-tilt]').forEach(el => {
        const max = parseFloat(el.dataset.scTilt || '6');
        const mv = (e: PointerEvent) => { const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; el.style.transition = 'transform .12s ease-out'; el.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg)`; };
        const lv = () => { el.style.transition = 'transform .8s cubic-bezier(.23,1,.32,1)'; el.style.transform = ''; };
        el.addEventListener('pointermove', mv); el.addEventListener('pointerleave', lv);
        cleanups.push(() => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerleave', lv); });
      });
    }
    return () => { cleanups.forEach(f => f()); root.classList.remove('sc-on'); };
  }, [ref]);
}
