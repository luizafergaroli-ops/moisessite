/* M-Car: nav sólida ao rolar, entrada única dos blocos, inclinação 3D com brilho, botão fixo no celular. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // nav
  const nav = document.querySelector('[data-nav]');
  const onScroll = () => nav && nav.classList.toggle('is-solid', scrollY > 24);
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  // entrada: cada bloco aparece uma vez, em cascata dentro do mesmo pai
  const items = [...document.querySelectorAll('[data-in]')];
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('is-in'));
  } else {
    const groups = new Map();
    items.forEach(el => {
      const p = el.parentElement;
      const i = groups.get(p) || 0;
      el.style.setProperty('--d', (i * 0.08).toFixed(2) + 's');
      groups.set(p, i + 1);
    });
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(el => io.observe(el));
    // segurança: nada fica escondido
    setTimeout(() => items.forEach(el => el.classList.add('is-in')), 4000);
  }

  // inclinação 3D com brilho que segue o cursor
  if (fine && !reduce) {
    document.querySelectorAll('[data-tilt]').forEach(el => {
      const max = parseFloat(el.dataset.tiltMax || '7');
      const target = el.querySelector('.frame3d, .showcase__frame') || el;
      const base = getComputedStyle(target).transform;
      const baseT = base && base !== 'none' ? base : '';
      let raf = 0;
      const move = ev => {
        const r = el.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width;
        const y = (ev.clientY - r.top) / r.height;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          target.style.transform = `${baseT} rotateY(${(x - .5) * max * 2}deg) rotateX(${(.5 - y) * max * 2}deg) translateY(-4px)`;
          el.querySelectorAll('.glare').forEach(g => { g.style.setProperty('--gx', x * 100 + '%'); g.style.setProperty('--gy', y * 100 + '%'); });
        });
      };
      const leave = () => { cancelAnimationFrame(raf); target.style.transform = ''; };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
    });
  }

  // vitrine: trocar a foto do Kwid
  const main = document.getElementById('kwid-main');
  const thumbs = [...document.querySelectorAll('.thumb')];
  thumbs.forEach(t => t.addEventListener('click', () => {
    if (!main || t.classList.contains('is-on')) return;
    thumbs.forEach(o => { o.classList.toggle('is-on', o === t); o.setAttribute('aria-pressed', o === t); });
    const pre = new Image(); pre.src = t.dataset.src;
    const show = () => { main.src = t.dataset.src; main.alt = t.dataset.alt; requestAnimationFrame(() => main.classList.remove('is-swap')); };
    main.classList.add('is-swap');
    setTimeout(() => (pre.complete ? show() : pre.onload = show), reduce ? 0 : 300);
  }));

  // botão fixo some quando o rodapé com contatos está na tela
  const fab = document.querySelector('.fab');
  const contact = document.querySelector('.contact');
  const hero = document.querySelector('.hero .btn-row');
  if (fab && 'IntersectionObserver' in window) {
    const seen = new Set();
    const io2 = new IntersectionObserver(es => {
      es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
      fab.classList.toggle('is-hidden', seen.size > 0);
    });
    [contact, hero].forEach(el => el && io2.observe(el));
  }
})();
