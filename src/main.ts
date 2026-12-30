import {
  CAREER_LINE,
  CAREER_MILESTONES,
  CAREER_YEAR_MONTHS,
  COVERAGE_WAFFLE,
  DELIVERY_STREAM,
  EDUCATION,
  EXPERIENCE,
  IMPACT_COMPARISONS,
  IMPACT_FILTERS,
  PALETTE,
  PERSONAL_PROJECTS,
  PORTFOLIO_CATALOG,
  PROFILE,
  SECTIONS,
  SKILLS_MATRIX_DATA,
  STACK_MATRIX,
} from './portfolio-data';
import {
  buildCatalogCsv,
  countShippedCells,
  filterAndSortCatalog,
  scaleLinear,
  sortImpactComparisons,
  type CatalogSortKey,
  type ImpactSortKey,
} from './portfolio-logic';

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = (val: number, dec = 0): string =>
  new Intl.NumberFormat('en-GB', {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  }).format(val);

type ChildLike = Node | string | null | undefined;

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number | boolean | null | undefined> = {},
  children: ChildLike | ChildLike[] = []
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'text') node.textContent = String(v);
    else if (k === 'html') node.innerHTML = String(v);
    else if (k === 'class') node.className = String(v);
    else if (v === true) node.setAttribute(k, '');
    else node.setAttribute(k, String(v));
  }
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child !== null && child !== undefined) {
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    }
  }
  return node;
}

function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number | null | undefined> = {},
  children: SVGElement | SVGElement[] | null = null
): SVGElementTagNameMap[K] {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined) continue;
    if (k === 'text') node.textContent = String(v);
    else node.setAttribute(k, String(v));
  }
  if (children) {
    const list = Array.isArray(children) ? children : [children];
    for (const child of list) {
      node.appendChild(child);
    }
  }
  return node;
}

interface TooltipInfo {
  cat: string;
  val: string;
  sub: string;
}

interface TooltipController {
  show: (owner: Element | null, data: TooltipInfo, pointerEvent?: PointerEvent) => void;
  hide: () => void;
}

let tooltipController: TooltipController;

function initTooltip(): TooltipController {
  const tt = document.getElementById('tt') as HTMLElement;
  const ttCat = document.getElementById('ttCat') as HTMLElement;
  const ttVal = document.getElementById('ttVal') as HTMLElement;
  const ttSub = document.getElementById('ttSub') as HTMLElement;
  const live = document.getElementById('liveRegion') as HTMLElement;
  let activeOwner: Element | null = null;

  function clampPosition(x: number, y: number): { x: number; y: number } {
    const pad = 12;
    const rect = tt.getBoundingClientRect();
    const maxX = window.innerWidth - rect.width - pad;
    const maxY = window.innerHeight - rect.height - pad;
    return {
      x: Math.max(pad, Math.min(x, maxX)),
      y: Math.max(48, Math.min(y, maxY)),
    };
  }

  function show(owner: Element | null, data: TooltipInfo, pointerEvent?: PointerEvent): void {
    if (activeOwner && activeOwner !== owner) {
      activeOwner.removeAttribute('aria-describedby');
    }
    activeOwner = owner;
    ttCat.textContent = data.cat || '';
    ttVal.textContent = data.val || '';
    ttSub.textContent = data.sub || '';
    tt.hidden = false;
    tt.classList.add('is-visible');
    if (owner) owner.setAttribute('aria-describedby', 'tt');
    live.textContent = [data.cat, data.val, data.sub].filter(Boolean).join('. ');

    let x: number;
    let y: number;
    if (pointerEvent && typeof pointerEvent.clientX === 'number') {
      x = pointerEvent.clientX + 16;
      y = pointerEvent.clientY + 16;
      const rect = tt.getBoundingClientRect();
      if (x + rect.width > window.innerWidth - 12) {
        x = pointerEvent.clientX - rect.width - 16;
      }
      if (y + rect.height > window.innerHeight - 12) {
        y = pointerEvent.clientY - rect.height - 16;
      }
    } else if (owner) {
      const or = owner.getBoundingClientRect();
      const tr = tt.getBoundingClientRect();
      x = or.left + or.width / 2 - tr.width / 2;
      y = or.top - tr.height - 10;
      if (y < 48) y = or.bottom + 10;
    } else {
      x = 16;
      y = 56;
    }
    const pos = clampPosition(x, y);
    tt.style.transform = `translate3d(${Math.round(pos.x)}px, ${Math.round(pos.y)}px, 0)`;
  }

  function hide(): void {
    if (activeOwner) {
      activeOwner.removeAttribute('aria-describedby');
      activeOwner = null;
    }
    tt.classList.remove('is-visible');
    tt.hidden = true;
  }

  window.addEventListener('scroll', hide, { passive: true });
  document.addEventListener('pointerdown', (e) => {
    const target = e.target as Node;
    if (activeOwner && !activeOwner.contains(target) && !tt.contains(target)) {
      hide();
    }
  });

  return { show, hide };
}

function renderFigureCaption(
  targetId: string,
  opts: {
    fig: string;
    caption: string;
    source?: string;
    cols: { label: string; num?: boolean }[];
    rows?: string[][];
    getRows?: () => string[][];
  }
): { refreshTable: () => void } {
  const host = document.getElementById(targetId);
  if (!host) return { refreshTable: () => {} };
  const tblId = `${targetId}-tbl`;
  const btn = el('button', {
    type: 'button',
    class: 'fig-table-btn',
    'aria-expanded': 'false',
    'aria-controls': tblId,
    text: 'Show data table ↓',
  });
  const wrap = el('div', { class: 'fig-table-wrap', id: tblId, hidden: true });

  function buildTable(): void {
    wrap.innerHTML = '';
    const rows = opts.getRows ? opts.getRows() : opts.rows || [];
    const thead = el(
      'thead',
      {},
      el(
        'tr',
        {},
        opts.cols.map((c) => el('th', { class: c.num ? 'is-num' : '', scope: 'col', text: c.label }))
      )
    );
    const tbody = el(
      'tbody',
      {},
      rows.map((r) =>
        el(
          'tr',
          {},
          r.map((cell, idx) =>
            el('td', {
              class: opts.cols[idx] && opts.cols[idx].num ? 'is-num' : '',
              text: String(cell),
            })
          )
        )
      )
    );
    wrap.appendChild(el('table', { class: 'data-table' }, [thead, tbody]));
  }

  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') === 'true';
    if (!open) buildTable();
    btn.setAttribute('aria-expanded', String(!open));
    btn.textContent = open ? 'Show data table ↓' : 'Hide data table ↑';
    wrap.hidden = open;
  });

  const cap = el('div', { class: 'fig-caption' }, [
    el('div', { class: 'fig-meta' }, [
      el('span', { class: 'micro-upper', text: opts.fig }),
      el('span', { class: 'fig-text', text: opts.caption }),
      el('span', { class: 'mono-meta', text: opts.source || 'Source: Mohit Goyal resume' }),
    ]),
    btn,
  ]);
  host.innerHTML = '';
  host.appendChild(cap);
  host.appendChild(wrap);
  return {
    refreshTable: () => {
      if (btn.getAttribute('aria-expanded') === 'true') buildTable();
    },
  };
}

function countUp(node: HTMLElement): void {
  const raw = node.getAttribute('data-countup') || '';
  const target = parseFloat(raw);
  const decimals = parseInt(node.getAttribute('data-decimals') || '0', 10);
  if (Number.isNaN(target)) return;
  if (REDUCED_MOTION) {
    node.textContent = fmt(target, decimals);
    return;
  }
  const dur = 1000;
  const start = performance.now();
  function tick(now: number): void {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    node.textContent = fmt(target * eased, decimals);
    if (t < 1) requestAnimationFrame(tick);
    else node.textContent = fmt(target, decimals);
  }
  requestAnimationFrame(tick);
}

interface PagerApi {
  getActive: () => number;
  jumpTo: (idx: number) => void;
  closeDropdown: (returnFocus?: boolean) => void;
  isDropdownOpen: () => boolean;
}

function initPager(): PagerApi {
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.pager-link'));
  const circle = document.getElementById('pagerCircle');
  const folioL = document.getElementById('bandFolioLeft');
  const folioR = document.getElementById('bandFolioRight');
  const bandTitle = document.getElementById('bandTitle') as HTMLElement;
  const mobileNum = document.getElementById('pagerMobileNum') as HTMLElement;
  const toggleBtn = document.getElementById('pagerToggle') as HTMLButtonElement;
  const dropdown = document.getElementById('pagerMenu') as HTMLElement;
  const dropdownList = document.getElementById('pagerDropdownList') as HTMLOListElement;
  const prevBtn = document.getElementById('pagerPrev') as HTMLButtonElement;
  const nextBtn = document.getElementById('pagerNext') as HTMLButtonElement;
  const sections = SECTIONS.map((s) => document.getElementById(s.id) as HTMLElement);
  let activeIdx = 0;

  SECTIONS.forEach((s, idx) => {
    const a = el('a', { href: `#${s.id}`, 'data-msec': idx }, [
      el('span', { class: 'num', text: s.num }),
      el('span', { text: s.short }),
    ]);
    a.addEventListener('click', (e) => {
      e.preventDefault();
      closeDropdown();
      jumpTo(idx);
    });
    dropdownList.appendChild(el('li', {}, a));
  });

  function updateCircle(idx: number): void {
    if (!circle) return;
    const activeLink = links[idx];
    if (!activeLink) return;
    const parentLi = activeLink.parentElement;
    if (!parentLi) return;
    const x = parentLi.offsetLeft;
    const w = parentLi.offsetWidth;
    circle.style.width = `${w}px`;
    circle.style.transform = `translate3d(${x}px, 0, 0)`;
  }

  window.addEventListener('resize', () => updateCircle(activeIdx), { passive: true });
  document.fonts?.ready?.then(() => updateCircle(activeIdx));

  function setActive(idx: number, updateHash = true): void {
    if (idx < 0 || idx >= SECTIONS.length) return;
    const changed = idx !== activeIdx;
    activeIdx = idx;
    const sec = SECTIONS[idx];
    links.forEach((a, i) => {
      if (i === idx) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    dropdownList.querySelectorAll('a').forEach((a, i) => {
      if (i === idx) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    updateCircle(idx);
    if (folioL) folioL.textContent = 'Mohit Goyal';
    if (folioR) folioR.textContent = sec.folioR;
    mobileNum.textContent = sec.short;
    if (changed) {
      if (REDUCED_MOTION) {
        bandTitle.textContent = sec.short;
      } else {
        bandTitle.classList.add('is-fading');
        window.setTimeout(() => {
          bandTitle.textContent = sec.short;
          bandTitle.classList.remove('is-fading');
        }, 90);
      }
    }
    if (updateHash && window.location.hash !== `#${sec.id}`) {
      try {
        history.replaceState(null, '', `#${sec.id}`);
      } catch {
        // Ignore history restriction
      }
    }
  }

  function jumpTo(idx: number): void {
    if (idx < 0 || idx >= sections.length) return;
    const secEl = sections[idx];
    const heading = secEl.querySelector<HTMLElement>('h1, h2');
    secEl.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'start' });
    if (heading) {
      window.setTimeout(() => heading.focus({ preventScroll: true }), REDUCED_MOTION ? 0 : 350);
    }
  }

  function openDropdown(): void {
    dropdown.hidden = false;
    toggleBtn.setAttribute('aria-expanded', 'true');
  }

  function closeDropdown(returnFocus = false): void {
    if (dropdown.hidden) return;
    dropdown.hidden = true;
    toggleBtn.setAttribute('aria-expanded', 'false');
    if (returnFocus) toggleBtn.focus();
  }

  links.forEach((a, idx) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      jumpTo(idx);
    });
  });

  toggleBtn.addEventListener('click', () => {
    if (toggleBtn.getAttribute('aria-expanded') === 'true') closeDropdown();
    else openDropdown();
  });
  prevBtn.addEventListener('click', () => jumpTo(Math.max(0, activeIdx - 1)));
  nextBtn.addEventListener('click', () => jumpTo(Math.min(sections.length - 1, activeIdx + 1)));

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const idx = parseInt(entry.target.getAttribute('data-sec-index') || '', 10);
          if (!Number.isNaN(idx)) setActive(idx, true);
        }
      });
    },
    { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
  );
  sections.forEach((s) => io.observe(s));

  setActive(0, false);

  return {
    getActive: () => activeIdx,
    jumpTo,
    closeDropdown,
    isDropdownOpen: () => !dropdown.hidden,
  };
}

/* SECTION 01: 43-Skill Interactive Unit Matrix */
function renderSkillsMatrix(): { reveal: () => void } {
  const host = document.getElementById('chart01') as HTMLElement;
  type MatrixMode = 'all' | 'domain' | 'category' | 'focus';
  let mode: MatrixMode = 'all';
  const total = SKILLS_MATRIX_DATA.total;

  const svgNode = svgEl('svg', {
    class: 'matrix-svg',
    role: 'group',
    'aria-labelledby': 'matrixTitle matrixDesc',
  });
  svgNode.appendChild(svgEl('title', { id: 'matrixTitle', text: 'Skills map of 43 technical skills and tools' }));
  svgNode.appendChild(svgEl('desc', { id: 'matrixDesc', text: 'Interactive skills map of 43 active technologies led by Frontend and Express.js/Node.js Backend Services, grouped by domain, category or focus.' }));

  const labelsLayer = svgEl('g', { class: 'matrix-labels' });
  const squaresLayer = svgEl('g', { class: 'matrix-squares' });
  const hitLayer = svgEl('g', { class: 'matrix-hits' });
  svgNode.appendChild(labelsLayer);
  svgNode.appendChild(squaresLayer);
  svgNode.appendChild(hitLayer);
  host.innerHTML = '';
  host.appendChild(svgNode);

  const rects: SVGRectElement[] = [];
  for (let i = 0; i < total; i++) {
    const r = svgEl('rect', { class: 'matrix-sq', width: 28, height: 28, 'aria-hidden': 'true' });
    squaresLayer.appendChild(r);
    rects.push(r);
  }

  const capApi = renderFigureCaption('cap01', {
    fig: 'FIG. 01',
    caption: 'Each square is 1 skill from my stack (43 total). Hover to inspect, or click Domain / Category / Focus to regroup.',
    cols: [
      { label: 'Group', num: false },
      { label: 'Skills (n)', num: true },
      { label: 'Included items', num: false },
    ],
    getRows: () => {
      if (mode === 'all') {
        return [['All listed skills', String(total), 'Frontend, Backend & Services, Cloud & Delivery, AI & LLMs, Data, Testing']];
      }
      return SKILLS_MATRIX_DATA[mode].map((g) => [g.name, String(g.count), g.items.join(', ')]);
    },
  });

  function layout(): void {
    const w = Math.max(260, host.clientWidth || 520);
    const gap = w < 440 ? 6 : 8;
    labelsLayer.innerHTML = '';
    hitLayer.innerHTML = '';

    if (mode === 'all') {
      const cols = 7;
      const rows = Math.ceil(total / cols);
      const sq = Math.min(48, (w - (cols - 1) * gap) / cols);
      const gridW = cols * sq + (cols - 1) * gap;
      const gridH = rows * sq + (rows - 1) * gap;
      const offsetX = Math.max(0, (w - gridW) / 2);
      const step = sq + gap;
      svgNode.setAttribute('viewBox', `0 0 ${w} ${gridH}`);

      const allItems = SKILLS_MATRIX_DATA.domain.flatMap((g) =>
        g.items.map((item) => ({ item, group: g.name }))
      );

      const maxDiag = cols + rows - 2 || 1;
      for (let i = 0; i < total; i++) {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const node = rects[i];
        node.setAttribute('width', sq.toFixed(2));
        node.setAttribute('height', sq.toFixed(2));
        node.setAttribute('fill', i < 10 ? 'var(--violet)' : i < 20 ? 'var(--ink)' : 'var(--ink-3)');
        node.style.transform = `translate3d(${(offsetX + c * step).toFixed(2)}px, ${(r * step).toFixed(2)}px, 0)`;
        node.style.transitionDelay = REDUCED_MOTION ? '0ms' : `${Math.round(((c + r) / maxDiag) * 520)}ms`;

        const entry = allItems[i];
        const hit = svgEl('rect', {
          x: offsetX + c * step,
          y: r * step,
          width: sq,
          height: sq,
          fill: 'transparent',
          tabindex: i === 0 ? 0 : -1,
          role: 'img',
          class: 'matrix-group-hit',
          'aria-label': `${entry.item} (${entry.group})`,
        });
        const info = { cat: entry.group, val: entry.item, sub: 'Listed on resume skills stack' };
        hit.addEventListener('pointerenter', (e) => tooltipController.show(hit, info, e));
        hit.addEventListener('pointermove', (e) => tooltipController.show(hit, info, e));
        hit.addEventListener('pointerleave', tooltipController.hide);
        hit.addEventListener('focus', () => tooltipController.show(hit, info));
        hit.addEventListener('blur', tooltipController.hide);
        hitLayer.appendChild(hit);
      }
      return;
    }

    const groups = SKILLS_MATRIX_DATA[mode];
    const twoCol = w >= 420;
    const colGap = 24;
    const blockW = twoCol ? (w - colGap) / 2 : w;
    const bCols = Math.max(5, Math.min(7, Math.floor((blockW + gap) / 30)));
    const bSq = Math.min(28, (blockW - (bCols - 1) * gap) / bCols);
    const bStep = bSq + gap;

    let idxCursor = 0;
    let rowY = 0;
    const stride = twoCol ? 2 : 1;

    for (let rIdx = 0; rIdx < groups.length; rIdx += stride) {
      const slice = groups.slice(rIdx, rIdx + stride);
      let maxRowH = 0;

      slice.forEach((grp, colPos) => {
        const gIdx = rIdx + colPos;
        const color = PALETTE[gIdx % PALETTE.length];
        const baseX = twoCol ? colPos * (blockW + colGap) : 0;
        const share = fmt((grp.count / total) * 100, 1);

        labelsLayer.appendChild(
          svgEl('text', {
            x: baseX,
            y: rowY + 13,
            class: 'svg-label',
            text: `${grp.name} · ${grp.count} (${share}%)`,
          })
        );

        const gridTop = rowY + 24;
        const rows = Math.ceil(grp.count / bCols);
        const blockH = rows * bStep - gap;
        if (blockH > maxRowH) maxRowH = blockH;

        for (let j = 0; j < grp.count; j++) {
          const node = rects[idxCursor + j];
          if (!node) continue;
          const c = j % bCols;
          const r = Math.floor(j / bCols);
          node.setAttribute('width', bSq.toFixed(2));
          node.setAttribute('height', bSq.toFixed(2));
          node.setAttribute('fill', color);
          node.style.transform = `translate3d(${(baseX + c * bStep).toFixed(2)}px, ${(gridTop + r * bStep).toFixed(2)}px, 0)`;
          node.style.transitionDelay = REDUCED_MOTION ? '0ms' : `${Math.min(450, (idxCursor + j) * 9)}ms`;
        }

        const hit = svgEl('rect', {
          x: baseX,
          y: gridTop,
          width: blockW,
          height: blockH,
          fill: 'transparent',
          tabindex: 0,
          role: 'img',
          class: 'matrix-group-hit',
          'aria-label': `${grp.name}: ${grp.count} skills. ${grp.items.join(', ')}`,
        });
        const info = {
          cat: `${grp.name} (${grp.count} of ${total})`,
          val: `${share}% of stack`,
          sub: grp.items.join(', '),
        };
        hit.addEventListener('pointerenter', (e) => tooltipController.show(hit, info, e));
        hit.addEventListener('pointermove', (e) => tooltipController.show(hit, info, e));
        hit.addEventListener('pointerleave', tooltipController.hide);
        hit.addEventListener('focus', () => tooltipController.show(hit, info));
        hit.addEventListener('blur', tooltipController.hide);
        hitLayer.appendChild(hit);

        idxCursor += grp.count;
      });

      rowY += 24 + maxRowH + 26;
    }

    svgNode.setAttribute('viewBox', `0 0 ${w} ${Math.max(120, rowY - 12)}`);
  }

  document.querySelectorAll<HTMLButtonElement>('[data-matrix-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = (btn.getAttribute('data-matrix-mode') || 'all') as MatrixMode;
      document
        .querySelectorAll('[data-matrix-mode]')
        .forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      layout();
      capApi.refreshTable();
    });
  });

  new ResizeObserver(() => requestAnimationFrame(layout)).observe(host);
  layout();

  return { reveal: () => svgNode.classList.add('is-revealed') };
}

/* SECTION 08: Personal Projects (All Ongoing) */
function renderFeaturedProjects(): void {
  const host = document.getElementById('featuredProjects');
  if (!host) return;
  host.innerHTML = '';

  PERSONAL_PROJECTS.forEach((proj) => {
    const metaParts: (string | undefined)[] = [proj.kind, proj.status];
    if (proj.period && !proj.status.toLowerCase().includes(proj.period.toLowerCase())) {
      metaParts.push(proj.period);
    }
    const meta = el(
      'p',
      { class: 'proj-meta' },
      metaParts.filter((p): p is string => Boolean(p)).flatMap((part, idx) => {
        const nodes: Node[] = [];
        if (idx > 0) nodes.push(el('span', { 'aria-hidden': 'true', text: ' · ' }));
        nodes.push(el('span', { class: part === proj.period ? 'num' : undefined, text: part }));
        return nodes;
      })
    );

    const headRow = el('div', { class: 'proj-head' }, [
      el('div', {}, [meta, el('h3', { class: 'proj-title', text: proj.name })]),
      proj.url
        ? el('a', {
            href: proj.url,
            target: '_blank',
            rel: 'noopener noreferrer',
            class: 'proj-link',
            text: proj.linkLabel || 'Open link ↗',
          })
        : null,
    ]);

    const metricsRow = el(
      'div',
      { class: 'proj-metrics' },
      proj.metrics.map((m) =>
        el('div', { class: 'proj-metric' }, [
          el('span', { class: 'proj-metric-label', text: m.label }),
          el('span', { class: 'proj-metric-val num', text: m.value }),
        ])
      )
    );

    const list = el(
      'ul',
      { class: 'proj-bullets' },
      proj.bullets.map((b) => el('li', { text: b }))
    );

    const card = el('article', { class: 'proj-entry' }, [
      headRow,
      el('p', { class: 'proj-summary', text: proj.summary }),
      list,
      metricsRow,
      el('p', { class: 'mono-meta proj-stack', text: proj.stack }),
    ]);

    host.appendChild(card);
  });
}

function renderCareerStackBar(): { reveal: () => void } {
  const host = document.getElementById('chart02a') as HTMLElement;
  const items = EXPERIENCE;
  const svgNode = svgEl('svg', {
    style: 'width:100%;height:auto;display:block;overflow:visible;',
    role: 'group',
    'aria-labelledby': 'stackTitle stackDesc',
  });
  svgNode.appendChild(svgEl('title', { id: 'stackTitle', text: 'Career tenure split across three employers' }));
  svgNode.appendChild(svgEl('desc', { id: 'stackDesc', text: 'Nativebyte Softwares LLP 39 months (46%), NeoloteX 32 months (38%), Hybrowlabs 13 months (16%).' }));
  const gBars = svgEl('g');
  svgNode.appendChild(gBars);
  const legendDiv = el('div', { class: 'hm-ramp', style: 'margin-top:var(--s-3);' });
  host.innerHTML = '';
  host.appendChild(svgNode);
  host.appendChild(legendDiv);

  renderFigureCaption('cap02a', {
    fig: 'FIG. 02A',
    caption: 'Share of 84 elapsed calendar months across three roles (Sep 2019 – Aug 2026).',
    cols: [
      { label: 'Company', num: false },
      { label: 'Period', num: false },
      { label: 'Months', num: true },
      { label: 'Share (%)', num: true },
    ],
    rows: items.map((i) => [i.company, i.period, String(i.months), `${i.share} %`]),
  });

  let revealed = REDUCED_MOTION;

  function layout(): void {
    const w = Math.max(260, host.clientWidth || 500);
    const barH = 44;
    svgNode.setAttribute('viewBox', `0 0 ${w} ${barH}`);
    gBars.innerHTML = '';
    const innerG = svgEl('g', {
      style: `transform-origin:0 ${barH / 2}px;transform:scaleX(${revealed ? 1 : 0});transition:transform var(--d-3) var(--ease-out);`,
    });

    let x = 0;
    items.forEach((seg) => {
      const segW = (seg.share / 100) * w;
      const r = svgEl('rect', {
        x,
        y: 0,
        width: segW,
        height: barH,
        fill: seg.color,
        tabindex: 0,
        role: 'img',
        'aria-label': `${seg.company}: ${seg.months} months (${seg.share}%)`,
        style: 'cursor:pointer;',
      });
      const info = { cat: seg.period, val: `${seg.months} months`, sub: `${seg.company} (${seg.share}% of tenure)` };
      r.addEventListener('pointerenter', (e) => tooltipController.show(r, info, e));
      r.addEventListener('pointermove', (e) => tooltipController.show(r, info, e));
      r.addEventListener('pointerleave', tooltipController.hide);
      r.addEventListener('focus', () => tooltipController.show(r, info));
      r.addEventListener('blur', tooltipController.hide);
      innerG.appendChild(r);

      if (segW >= 54) {
        innerG.appendChild(
          svgEl('text', {
            x: x + 10,
            y: 27,
            style: `fill:${seg.text};font-size:13px;font-weight:500;pointer-events:none;`,
            text: `${seg.share}%`,
          })
        );
      }
      x += segW;
    });

    gBars.appendChild(innerG);
    legendDiv.innerHTML = '';
    items.forEach((seg) => {
      legendDiv.appendChild(
        el('span', { class: 'hm-ramp-item' }, [
          el('span', { class: 'hm-ramp-box', style: `background:${seg.color};width:10px;height:10px;` }),
          document.createTextNode(`${seg.shortName} · ${seg.months} mo (${seg.share}%)`),
        ])
      );
    });
  }

  new ResizeObserver(() => requestAnimationFrame(layout)).observe(host);
  layout();

  return {
    reveal: () => {
      revealed = true;
      const g = gBars.firstChild as SVGGElement | null;
      if (g) g.style.transform = 'scaleX(1)';
    },
  };
}

function renderExperienceTable(): void {
  const host = document.getElementById('chart02b') as HTMLElement;
  type ExpSort = 'months' | 'company' | 'location';
  let sortCol: ExpSort = 'months';
  let sortDir: 'asc' | 'desc' = 'desc';

  const cols: { key: ExpSort; label: string; num?: boolean }[] = [
    { key: 'company', label: 'Company' },
    { key: 'location', label: 'City' },
    { key: 'months', label: 'Months', num: true },
  ];

  function draw(): void {
    const sorted = [...EXPERIENCE].sort((a, b) => {
      const av = a[sortCol];
      const bv = b[sortCol];
      const cmp = typeof av === 'string' && typeof bv === 'string' ? av.localeCompare(bv) : Number(av) - Number(bv);
      return sortDir === 'asc' ? cmp : -cmp;
    });

    const thead = el(
      'thead',
      {},
      el('tr', {}, [
        ...cols.map((c) => {
          const isSorted = sortCol === c.key;
          const btn = el('button', {
            type: 'button',
            class: 'sort-btn',
            html: `${c.label} <span aria-hidden="true">${isSorted ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}</span>`,
          });
          btn.addEventListener('click', () => {
            if (sortCol === c.key) sortDir = sortDir === 'desc' ? 'asc' : 'desc';
            else {
              sortCol = c.key;
              sortDir = c.key === 'months' ? 'desc' : 'asc';
            }
            draw();
          });
          return el('th', { class: c.num ? 'is-num' : '', scope: 'col', 'aria-sort': isSorted ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none' }, btn);
        }),
        el('th', { scope: 'col', text: 'Role & Period' }),
      ])
    );

    const tbody = el(
      'tbody',
      {},
      sorted.map((r) =>
        el('tr', {}, [
          el('td', { style: 'font-weight:500;', text: r.shortName }),
          el('td', { style: 'color:var(--ink-2);', text: r.location }),
          el('td', { class: 'is-num' }, [
            el('span', { class: 'inline-bar-cell' }, [
              el('span', { class: 'inline-bar-track', 'aria-hidden': 'true' },
                el('span', { class: 'inline-bar-fill', style: `width:${(r.months / 42) * 100}%` })
              ),
              el('span', { text: String(r.months) }),
            ]),
          ]),
          el('td', { style: 'color:var(--ink-2);', text: `${r.role} · ${r.period}` }),
        ])
      )
    );

    const tfoot = el('tfoot', {},
      el('tr', {}, [
        el('td', { text: 'Total elapsed' }),
        el('td', { text: 'India' }),
        el('td', { class: 'is-num', text: '84' }),
        el('td', { text: 'Sep 2019 – Aug 2026 (6+ years)' }),
      ])
    );

    host.innerHTML = '';
    host.appendChild(el('div', { class: 'table-scroll' }, el('table', { class: 'data-table' }, [thead, tbody, tfoot])));
  }

  draw();
  const capHost = document.getElementById('cap02b');
  if (capHost) {
    capHost.innerHTML = '';
    capHost.appendChild(
      el('div', { class: 'fig-caption' },
        el('div', { class: 'fig-meta' }, [
          el('span', { class: 'micro-upper', text: 'FIG. 02B' }),
          el('span', { class: 'fig-text', text: 'Calendar months worked per role (overlapping boundary months counted once).' }),
        ])
      )
    );
  }
}

/* SECTION 03: Before vs After Impact Dumbbell */
function renderImpactDumbbell(): { reveal: () => void } {
  const host = document.getElementById('chart03') as HTMLElement;
  let sortBy: ImpactSortKey = 'reduction';
  let revealed = REDUCED_MOTION;

  const svgNode = svgEl('svg', {
    style: 'width:100%;height:auto;display:block;overflow:visible;',
    role: 'group',
    'aria-labelledby': 'dumbTitle dumbDesc',
  });
  svgNode.appendChild(svgEl('title', { id: 'dumbTitle', text: 'Measured before-and-after engineering reductions' }));
  svgNode.appendChild(svgEl('desc', { id: 'dumbDesc', text: 'Dumbbell chart showing relative time reduced from 100% baseline across company production work at NeoloteX (TerraPay Tops 2.0) and Hybrowlabs.' }));
  const gridG = svgEl('g');
  const rowsG = svgEl('g');
  svgNode.appendChild(gridG);
  svgNode.appendChild(rowsG);
  host.innerHTML = '';
  host.appendChild(svgNode);

  const capApi = renderFigureCaption('cap03', {
    fig: 'FIG. 03',
    caption: 'Company production improvements only (baseline = 100%, lower is faster). Personal ongoing builds are excluded.',
    cols: [
      { label: 'Optimization', num: false },
      { label: 'Before', num: false },
      { label: 'After', num: false },
      { label: 'Change', num: true },
    ],
    getRows: () =>
      sortImpactComparisons(IMPACT_COMPARISONS, sortBy).map((d) => [d.label, d.beforeRaw, d.afterRaw, d.deltaRaw]),
  });

  const rowEls = new Map<string, {
    g: SVGGElement;
    hit: SVGRectElement;
    label: SVGTextElement;
    sub: SVGTextElement;
    line: SVGLineElement;
    dotBefore: SVGCircleElement;
    dotAfter: SVGCircleElement;
    deltaTxt: SVGTextElement;
  }>();

  IMPACT_COMPARISONS.forEach((d, idx) => {
    const g = svgEl('g', {
      tabindex: 0,
      role: 'img',
      'aria-label': `${d.label}: ${d.beforeRaw} to ${d.afterRaw} (${d.deltaRaw})`,
      style: 'cursor:pointer;transition:transform var(--d-3) var(--ease-in-out);',
    });
    const hit = svgEl('rect', { x: 0, y: 0, height: 64, fill: 'transparent' });
    const label = svgEl('text', { x: 0, y: 24, class: 'svg-label', text: d.label });
    const sub = svgEl('text', { x: 0, y: 42, class: 'svg-micro', text: d.context });
    const line = svgEl('line', {
      y1: 28,
      y2: 28,
      stroke: 'var(--violet)',
      'stroke-width': 2.5,
      style: `transition:transform var(--d-3) var(--ease-out);transition-delay:${REDUCED_MOTION ? 0 : idx * 60 + 100}ms;`,
    });
    const dotBefore = svgEl('circle', {
      cy: 28,
      r: 5.5,
      fill: 'var(--paper)',
      stroke: 'var(--ink)',
      'stroke-width': 2,
    });
    const dotAfter = svgEl('circle', {
      cy: 28,
      r: 6.5,
      fill: 'var(--violet)',
    });
    const deltaTxt = svgEl('text', {
      y: 33,
      'text-anchor': 'end',
      style: 'font-size:13px;font-weight:600;fill:var(--violet-ink);',
      text: d.deltaRaw,
    });

    const info = { cat: d.label, val: `${d.beforeRaw} → ${d.afterRaw}`, sub: `${d.deltaRaw} · ${d.context}` };
    g.addEventListener('pointerenter', (e) => tooltipController.show(g, info, e));
    g.addEventListener('pointermove', (e) => tooltipController.show(g, info, e));
    g.addEventListener('pointerleave', tooltipController.hide);
    g.addEventListener('focus', () => tooltipController.show(g, info));
    g.addEventListener('blur', tooltipController.hide);

    g.append(hit, label, sub, line, dotBefore, dotAfter, deltaTxt);
    rowsG.appendChild(g);
    rowEls.set(d.id, { g, hit, label, sub, line, dotBefore, dotAfter, deltaTxt });
  });

  function layout(): void {
    const w = Math.max(280, host.clientWidth || 540);
    const stacked = w < 460;
    const rH = stacked ? 76 : 64;
    const tPad = 34;
    const plotL = stacked ? 10 : 215;
    const plotR = stacked ? w - 12 : w - 68;
    const xScale = scaleLinear(0, 100, plotL, plotR);
    const h = tPad + IMPACT_COMPARISONS.length * rH + 34;
    svgNode.setAttribute('viewBox', `0 0 ${w} ${h}`);

    gridG.innerHTML = '';
    gridG.appendChild(svgEl('circle', { cx: plotL + 5, cy: 10, r: 5, fill: 'var(--paper)', stroke: 'var(--ink)', 'stroke-width': 2 }));
    gridG.appendChild(svgEl('text', { x: plotL + 15, y: 14, class: 'svg-micro', text: 'Before (100%)' }));
    gridG.appendChild(svgEl('circle', { cx: plotL + 106, cy: 10, r: 5.5, fill: 'var(--violet)' }));
    gridG.appendChild(svgEl('text', { x: plotL + 116, y: 14, class: 'svg-micro', text: 'After (lower = faster)' }));

    [0, 25, 50, 75, 100].forEach((tick) => {
      const x = xScale(tick);
      gridG.appendChild(
        svgEl('line', {
          x1: x,
          y1: tPad,
          x2: x,
          y2: h - 24,
          stroke: tick === 0 ? 'var(--ink)' : 'var(--rule)',
          'stroke-width': tick === 0 ? 1.5 : 1,
        })
      );
      gridG.appendChild(svgEl('text', { x, y: h - 6, 'text-anchor': 'middle', class: 'svg-micro', text: `${tick}%` }));
    });

    const sorted = sortImpactComparisons(IMPACT_COMPARISONS, sortBy);
    sorted.forEach((d, rank) => {
      const refs = rowEls.get(d.id);
      if (!refs) return;
      const y = tPad + rank * rH;
      const trackY = stacked ? 54 : 28;
      refs.g.style.transform = `translate3d(0, ${y}px, 0)`;
      refs.hit.setAttribute('width', String(w));
      refs.hit.setAttribute('height', String(rH));
      refs.label.setAttribute('y', stacked ? '16' : '24');
      refs.sub.setAttribute('y', stacked ? '32' : '41');

      const xBefore = xScale(d.beforePct);
      const xAfter = xScale(d.afterPct);
      refs.line.setAttribute('x1', String(xBefore));
      refs.line.setAttribute('x2', String(xAfter));
      refs.line.setAttribute('y1', String(trackY));
      refs.line.setAttribute('y2', String(trackY));
      refs.line.style.transformOrigin = `${xBefore}px ${trackY}px`;
      refs.line.style.transform = revealed ? 'scaleX(1)' : 'scaleX(0)';
      refs.dotBefore.setAttribute('cx', String(xBefore));
      refs.dotBefore.setAttribute('cy', String(trackY));
      refs.dotBefore.style.opacity = revealed ? '1' : '0';
      refs.dotAfter.setAttribute('cx', String(xAfter));
      refs.dotAfter.setAttribute('cy', String(trackY));
      refs.dotAfter.style.opacity = revealed ? '1' : '0';
      refs.deltaTxt.setAttribute('x', String(w));
      refs.deltaTxt.setAttribute('y', stacked ? '16' : '32');
    });
  }

  document.querySelectorAll<HTMLButtonElement>('[data-dumb-sort]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sortBy = (btn.getAttribute('data-dumb-sort') || 'reduction') as ImpactSortKey;
      document
        .querySelectorAll('[data-dumb-sort]')
        .forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      layout();
      capApi.refreshTable();
    });
  });

  new ResizeObserver(() => requestAnimationFrame(layout)).observe(host);
  layout();

  return {
    reveal: () => {
      revealed = true;
      layout();
    },
  };
}

/* SECTION 04: Signature Rotated-Numeral Bars */
function renderRotatedBars(
  container: HTMLElement,
  data: { labels: string[]; colors: string[]; onColors: string[]; values: number[] },
  opts: {
    maxVal: number;
    ariaLabel: string;
    formatVal?: (val: number, idx: number) => string;
    getTooltip: (idx: number, val: number) => TooltipInfo;
  }
): { reveal: () => void; update: (newVals: number[], newLabels: string[]) => void } {
  const maxVal = opts.maxVal;
  const fmtVal = opts.formatVal || ((v: number) => `${v}%`);
  let currentVals = [...data.values];
  let currentLabels = [...data.labels];
  let revealed = REDUCED_MOTION;

  const wrap = el('div', { class: 'rot-bars-wrap' });
  const stage = el('div', {
    class: 'rot-bars-stage',
    role: 'group',
    'aria-label': opts.ariaLabel,
  });
  const labelsRow = el('div', { class: 'rot-bars-labels' });

  const barRefs = data.labels.map((label, idx) => {
    const val = currentVals[idx];
    const displayStr = fmtVal(val, idx);
    const delayMs = REDUCED_MOTION ? 0 : idx * 60;
    const fill = el('div', {
      class: 'rot-bar-fill',
      style: `background:${data.colors[idx]};transition-delay:${delayMs}ms;`,
    });
    const anchor = el('div', {
      class: 'rot-num-anchor',
      style: `transition-delay:${REDUCED_MOTION ? 0 : idx * 60 + 240}ms;`,
    });
    const numText = el('span', { class: 'rot-num-text is-active', text: displayStr });
    anchor.appendChild(numText);

    const onColor = data.onColors[idx] || 'var(--ink)';
    const anchorIn = el('div', {
      class: 'rot-num-anchor',
      style: `transition-delay:${REDUCED_MOTION ? 0 : idx * 60 + 240}ms;`,
    });
    const numTextIn = el('span', {
      class: 'rot-num-text is-active',
      style: `color:${onColor};`,
      text: displayStr,
    });
    anchorIn.appendChild(numTextIn);
    const clipLayer = el('div', {
      class: 'rot-bar-clip',
      'aria-hidden': 'true',
      style: `transition-delay:${delayMs}ms;`,
    }, anchorIn);

    const btn = el('button', {
      type: 'button',
      class: 'rot-bar-btn',
      'aria-label': `${label}: ${displayStr}`,
    }, [fill, anchor, clipLayer]);

    btn.addEventListener('pointerenter', (e) => tooltipController.show(btn, opts.getTooltip(idx, currentVals[idx]), e));
    btn.addEventListener('pointermove', (e) => tooltipController.show(btn, opts.getTooltip(idx, currentVals[idx]), e));
    btn.addEventListener('pointerleave', tooltipController.hide);
    btn.addEventListener('focus', () => tooltipController.show(btn, opts.getTooltip(idx, currentVals[idx])));
    btn.addEventListener('blur', tooltipController.hide);
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        barRefs[(idx + 1) % barRefs.length].btn.focus();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        barRefs[(idx - 1 + barRefs.length) % barRefs.length].btn.focus();
      }
    });

    const lblNode = el('span', { class: 'rot-bar-label', text: label });
    stage.appendChild(btn);
    labelsRow.appendChild(lblNode);
    return { btn, fill, anchor, numText, anchorIn, numTextIn, onColor, lblNode };
  });

  wrap.appendChild(stage);
  wrap.appendChild(labelsRow);
  container.innerHTML = '';
  container.appendChild(wrap);

  function applyHeights(): void {
    barRefs.forEach((ref, idx) => {
      const ratio = revealed ? Math.min(1, currentVals[idx] / maxVal) : 0;
      const rStr = ratio.toFixed(4);
      ref.fill.style.transform = `scaleY(${rStr})`;
      ref.btn.style.setProperty('--bar-ratio', rStr);
    });
  }

  function swapNum(anchor: HTMLElement, curEl: HTMLElement, newStr: string, extraStyle: string): HTMLElement {
    if (REDUCED_MOTION) {
      curEl.textContent = newStr;
      return curEl;
    }
    curEl.classList.remove('is-active');
    curEl.classList.add('is-exiting');
    const fresh = el('span', { class: 'rot-num-text is-entering', style: extraStyle || null, text: newStr });
    anchor.appendChild(fresh);
    void fresh.offsetWidth;
    fresh.classList.remove('is-entering');
    fresh.classList.add('is-active');
    window.setTimeout(() => {
      if (curEl.parentNode === anchor) curEl.remove();
    }, 620);
    return fresh;
  }

  applyHeights();

  return {
    reveal: () => {
      revealed = true;
      applyHeights();
    },
    update: (newVals: number[], newLabels: string[]) => {
      currentVals = [...newVals];
      currentLabels = [...newLabels];
      applyHeights();
      barRefs.forEach((ref, idx) => {
        const newStr = fmtVal(currentVals[idx], idx);
        ref.lblNode.textContent = currentLabels[idx];
        ref.btn.setAttribute('aria-label', `${currentLabels[idx]}: ${newStr}`);
        if (ref.numText.textContent === newStr) return;
        ref.numText = swapNum(ref.anchor, ref.numText, newStr, '');
        ref.numTextIn = swapNum(ref.anchorIn, ref.numTextIn, newStr, `color:${ref.onColor};`);
      });
    },
  };
}

function initImpactBars(): { reveal: () => void } {
  const host = document.getElementById('chart04') as HTMLElement;
  const live = document.getElementById('limitsLive') as HTMLElement;
  const leadKicker = document.getElementById('limitsLeadKicker') as HTMLElement;
  const leadNum = document.getElementById('limitsLeadNum') as HTMLElement;
  const leadCap = document.getElementById('limitsLeadCap') as HTMLElement;
  let activeKey = 'All';

  const formatMetric = (val: number): string => `${val}%`;

  const bars = renderRotatedBars(
    host,
    {
      labels: IMPACT_FILTERS.All.bars.map((b) => b.label),
      colors: ['var(--violet)', 'var(--vermilion)', 'var(--magenta)'],
      onColors: ['var(--on-violet)', 'var(--on-vermilion)', 'var(--on-magenta)'],
      values: IMPACT_FILTERS.All.bars.map((b) => b.value),
    },
    {
      maxVal: 100,
      ariaLabel: 'Company production benchmark bars',
      formatVal: formatMetric,
      getTooltip: (idx, val) => {
        const item = IMPACT_FILTERS[activeKey].bars[idx];
        return {
          cat: `${activeKey} · ${item.label}`,
          val: formatMetric(val),
          sub: item.detail,
        };
      },
    }
  );

  const capApi = renderFigureCaption('cap04', {
    fig: 'FIG. 04',
    caption: 'Company production outcomes only (NeoloteX & Hybrowlabs). Ongoing personal projects like AnchorLane are shown separately in Projects.',
    cols: [
      { label: 'Company', num: false },
      { label: 'Metric', num: false },
      { label: 'Value', num: true },
      { label: 'Detail', num: false },
    ],
    getRows: () =>
      IMPACT_FILTERS[activeKey].bars.map((b) => [activeKey, b.label, formatMetric(b.value), b.detail]),
  });

  document.querySelectorAll<HTMLButtonElement>('[data-limit-region]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeKey = btn.getAttribute('data-limit-region') || 'All';
      const group = IMPACT_FILTERS[activeKey];
      document
        .querySelectorAll('[data-limit-region]')
        .forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      bars.update(
        group.bars.map((b) => b.value),
        group.bars.map((b) => b.label)
      );
      leadKicker.textContent = group.kicker;
      leadNum.textContent = group.leadNum;
      leadCap.textContent = group.leadCap;
      live.textContent = `${activeKey}: ${group.bars.map((b) => `${b.label} ${formatMetric(b.value)}`).join(', ')}.`;
      capApi.refreshTable();
    });
  });

  return bars;
}

/* SECTION 05: Career Timeline */
function renderCareerTimeline(): { onScroll: (secEl: HTMLElement) => void } {
  const lineHost = document.getElementById('chart05a') as HTMLElement;
  const tlHost = document.getElementById('chart05b') as HTMLElement;
  const detailBox = document.getElementById('timelineDetail') as HTMLElement;
  let activeEventIdx = CAREER_MILESTONES.length - 1; // TerraPay Tops 2.0 default

  const lineSvg = svgEl('svg', {
    style: 'width:100%;height:auto;display:block;overflow:visible;',
    role: 'group',
    'aria-labelledby': 'regTitle regDesc',
  });
  lineSvg.appendChild(svgEl('title', { id: 'regTitle', text: 'Cumulative engineering experience, 2019 to 2026' }));
  lineSvg.appendChild(svgEl('desc', { id: 'regDesc', text: 'Scroll-drawn trajectory showing cumulative engineering years from 0.3 in late 2019 to 7.0 in August 2026.' }));
  const gridG = svgEl('g');
  const pathG = svgEl('g');
  const marksG = svgEl('g');
  lineSvg.append(gridG, pathG, marksG);
  lineHost.innerHTML = '';
  lineHost.appendChild(lineSvg);

  const tlSvg = svgEl('svg', {
    style: 'width:100%;height:auto;display:block;overflow:visible;',
    role: 'group',
    'aria-label': 'Career, education and project milestones',
  });
  const tlMobileList = el('div', {
    class: 'tl-mobile-list',
    role: 'group',
    'aria-label': 'Career milestones',
    hidden: true,
  });
  tlHost.innerHTML = '';
  tlHost.appendChild(tlSvg);
  tlHost.appendChild(tlMobileList);

  let pathEl: SVGPathElement | null = null;
  let pathLen = 1;
  let markerEls: { sq: SVGRectElement; lbl: SVGTextElement | null; frac: number }[] = [];
  let tlButtons: SVGGElement[] = [];
  let tlMobileButtons: HTMLButtonElement[] = [];
  let scrollProgress = REDUCED_MOTION ? 1 : 0;

  function updateDraw(): void {
    if (!pathEl) return;
    const p = REDUCED_MOTION ? 1 : scrollProgress;
    pathEl.style.strokeDashoffset = String(pathLen * (1 - p));
    markerEls.forEach(({ sq, lbl, frac }) => {
      const vis = p >= frac - 0.04 ? '1' : '0';
      sq.style.opacity = vis;
      if (lbl) lbl.style.opacity = vis;
    });
  }

  function renderDetail(idx: number): void {
    activeEventIdx = idx;
    const ev = CAREER_MILESTONES[idx];
    detailBox.innerHTML = '';
    detailBox.appendChild(el('div', { class: 'timeline-detail-date', text: ev.date }));
    detailBox.appendChild(el('h3', { class: 'timeline-detail-title', text: ev.title }));
    detailBox.appendChild(el('p', { class: 'timeline-detail-body', text: ev.summary }));
    detailBox.appendChild(el('p', { class: 'timeline-detail-why', text: ev.note }));
    if (ev.url) {
      detailBox.appendChild(
        el('a', {
          href: ev.url,
          target: '_blank',
          rel: 'noopener noreferrer',
          class: 'inline-ext-link',
          text: ev.linkLabel || 'Open link ↗',
        })
      );
    }

    tlButtons.forEach((btn, i) => {
      const isAct = i === idx;
      btn.setAttribute('tabindex', isAct ? '0' : '-1');
      btn.setAttribute('aria-pressed', String(isAct));
      const r = btn.querySelector('rect[fill]:not([fill="transparent"])');
      if (r) r.setAttribute('fill', isAct ? 'var(--vermilion)' : 'var(--ink)');
    });
    tlMobileButtons.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === idx)));
  }

  function layout(): void {
    const w = Math.max(280, lineHost.clientWidth || 540);
    const h = 240;
    const padL = 40;
    const padR = w < 420 ? 52 : 62;
    const padT = 20;
    const padB = 30;
    const xLine = scaleLinear(2019, 2026.2, padL, w - padR);
    const yLine = scaleLinear(0, 8, h - padB, padT);

    lineSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    gridG.innerHTML = '';
    pathG.innerHTML = '';
    marksG.innerHTML = '';
    markerEls = [];

    [0, 2, 4, 6, 8].forEach((tick) => {
      const y = yLine(tick);
      gridG.appendChild(
        svgEl('line', {
          x1: padL,
          y1: y,
          x2: w - padR,
          y2: y,
          stroke: tick === 0 ? 'var(--ink)' : 'var(--rule)',
          'stroke-width': tick === 0 ? 1.5 : 1,
        })
      );
      gridG.appendChild(svgEl('text', { x: padL - 8, y: y + 4, 'text-anchor': 'end', class: 'svg-micro', text: `${tick}y` }));
    });

    const pts = CAREER_LINE.map((d) => ({ x: xLine(d.year), y: yLine(d.value), d }));
    const dStr = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    pathEl = svgEl('path', { d: dStr, fill: 'none', stroke: 'var(--violet)', 'stroke-width': 2 });
    pathG.appendChild(pathEl);
    pathLen = pathEl.getTotalLength() || 1;
    pathEl.style.strokeDasharray = String(pathLen);

    pts.forEach((p, idx) => {
      gridG.appendChild(svgEl('text', { x: p.x, y: h - 8, 'text-anchor': 'middle', class: 'svg-micro', text: String(p.d.year) }));
      const sq = svgEl('rect', {
        x: p.x - 3,
        y: p.y - 3,
        width: 6,
        height: 6,
        fill: 'var(--violet)',
        tabindex: 0,
        role: 'img',
        'aria-label': `${p.d.year}: ${fmt(p.d.value, 1)} cumulative years`,
        style: 'cursor:pointer;transition:opacity 180ms var(--ease-out);',
      });
      const info = { cat: 'Cumulative experience', val: `${fmt(p.d.value, 1)} yrs`, sub: `As of ${p.d.year}` };
      sq.addEventListener('pointerenter', (e) => tooltipController.show(sq, info, e));
      sq.addEventListener('pointermove', (e) => tooltipController.show(sq, info, e));
      sq.addEventListener('pointerleave', tooltipController.hide);
      sq.addEventListener('focus', () => tooltipController.show(sq, info));
      sq.addEventListener('blur', tooltipController.hide);
      marksG.appendChild(sq);

      let lbl: SVGTextElement | null = null;
      if (idx === pts.length - 1) {
        lbl = svgEl('text', {
          x: p.x + 10,
          y: p.y + 6,
          style: 'font-size:20px;font-weight:500;letter-spacing:-0.015em;fill:var(--ink);transition:opacity 200ms;',
          text: '7.0 yrs',
        });
        marksG.appendChild(lbl);
      }
      markerEls.push({ sq, lbl, frac: idx / (pts.length - 1) });
    });

    const xTl = scaleLinear(2015.6, 2027.4, padL, w - padR);
    const compactTl = w < 540;
    tlSvg.innerHTML = '';
    tlButtons = [];
    tlMobileList.innerHTML = '';
    tlMobileButtons = [];

    if (compactTl) {
      tlSvg.setAttribute('viewBox', `0 0 ${w} 34`);
      tlSvg.appendChild(svgEl('line', { x1: padL, y1: 16, x2: w - padR, y2: 16, stroke: 'var(--ink)', 'stroke-width': 1.5 }));
      CAREER_MILESTONES.forEach((ev, idx) => {
        const x = xTl(ev.pos);
        const gBtn = svgEl('g', {
          role: 'button',
          tabindex: idx === activeEventIdx ? 0 : -1,
          'aria-pressed': String(idx === activeEventIdx),
          'aria-label': `${ev.date}: ${ev.title}`,
          style: 'cursor:pointer;',
        });
        gBtn.appendChild(svgEl('rect', { x: x - 10, y: 4, width: 20, height: 24, fill: 'transparent' }));
        gBtn.appendChild(svgEl('rect', { x: x - 5, y: 11, width: 10, height: 10, fill: idx === activeEventIdx ? 'var(--vermilion)' : 'var(--ink)' }));
        gBtn.addEventListener('click', () => renderDetail(idx));
        gBtn.addEventListener('focus', () => renderDetail(idx));
        tlSvg.appendChild(gBtn);
        tlButtons.push(gBtn);

        const mBtn = el('button', {
          type: 'button',
          class: 'tl-mobile-btn',
          'aria-pressed': String(idx === activeEventIdx),
        }, [
          el('span', { class: 'tl-mobile-sq', 'aria-hidden': 'true' }),
          el('span', { class: 'tl-mobile-date', text: ev.date }),
          el('span', { class: 'tl-mobile-title', text: ev.short }),
        ]);
        mBtn.addEventListener('click', () => renderDetail(idx));
        tlMobileList.appendChild(mBtn);
        tlMobileButtons.push(mBtn);
      });
      tlMobileList.hidden = false;
    } else {
      tlMobileList.hidden = true;
      tlSvg.setAttribute('viewBox', `0 0 ${w} 170`);
      tlSvg.appendChild(svgEl('line', { x1: padL, y1: 18, x2: w - padR, y2: 18, stroke: 'var(--ink)', 'stroke-width': 1.5 }));
      const tierMap = [0, 1, 2, 0, 1, 2, 0];

      CAREER_MILESTONES.forEach((ev, idx) => {
        const x = xTl(ev.pos);
        const stack = tierMap[idx] || 0;
        const tickY = 18 + stack * 48;
        if (stack > 0) {
          tlSvg.appendChild(svgEl('line', { x1: x, y1: 18, x2: x, y2: tickY, stroke: 'var(--rule)', 'stroke-width': 1 }));
        }
        const gBtn = svgEl('g', {
          role: 'button',
          tabindex: idx === activeEventIdx ? 0 : -1,
          'aria-pressed': String(idx === activeEventIdx),
          'aria-label': `${ev.date}: ${ev.title}`,
          style: 'cursor:pointer;',
        });
        gBtn.appendChild(svgEl('rect', { x: x - 12, y: tickY - 12, width: 24, height: 24, fill: 'transparent' }));
        gBtn.appendChild(svgEl('rect', { x: x - 6, y: tickY - 6, width: 12, height: 12, fill: idx === activeEventIdx ? 'var(--vermilion)' : 'var(--ink)' }));
        const anchor = ev.pos > 2025.5 ? 'end' : ev.pos < 2017.5 ? 'start' : 'middle';
        const tx = anchor === 'start' ? x - 6 : anchor === 'end' ? x + 6 : x;
        gBtn.appendChild(svgEl('text', { x: tx, y: tickY + 20, 'text-anchor': anchor, class: 'svg-micro', text: ev.date }));
        gBtn.appendChild(svgEl('text', { x: tx, y: tickY + 34, 'text-anchor': anchor, style: 'font-size:11px;font-weight:500;fill:var(--ink);', text: ev.short }));

        gBtn.addEventListener('click', () => renderDetail(idx));
        gBtn.addEventListener('focus', () => renderDetail(idx));
        gBtn.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            const next = (idx + 1) % tlButtons.length;
            renderDetail(next);
            tlButtons[next].focus();
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            const prev = (idx - 1 + tlButtons.length) % tlButtons.length;
            renderDetail(prev);
            tlButtons[prev].focus();
          }
        });
        tlSvg.appendChild(gBtn);
        tlButtons.push(gBtn);
      });
    }

    updateDraw();
  }

  renderFigureCaption('cap05', {
    fig: 'FIG. 05',
    caption: 'Cumulative years since Sep 2019 paired with key education, work, certification and project milestones.',
    cols: [
      { label: 'Date', num: false },
      { label: 'Milestone', num: false },
    ],
    rows: CAREER_MILESTONES.map((m) => [m.date, m.title]),
  });

  new ResizeObserver(() => requestAnimationFrame(layout)).observe(lineHost);
  layout();
  renderDetail(activeEventIdx);

  return {
    onScroll: (secEl: HTMLElement) => {
      if (REDUCED_MOTION) return;
      const r = secEl.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const next = Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (vh * 0.45)));
      if (Math.abs(next - scrollProgress) > 0.004) {
        scrollProgress = next;
        updateDraw();
      }
    },
  };
}

/* SECTION 06: Scrollytelling Calendar Months per Year */
function renderSystemsColumns(): { reveal: () => void } {
  const host = document.getElementById('chart06') as HTMLElement;
  const legendHost = document.getElementById('volumeLegend') as HTMLElement;
  const series = CAREER_YEAR_MONTHS.series;
  const years = CAREER_YEAR_MONTHS.years;

  const activeKeys = new Set(series.map((s) => s.key));
  let mode: 'abs' | 'share' = 'abs';
  let stepHighlight = 0; // 0: all, 1: neolotex, 2: hybrowlabs, 3: nativebyte
  let revealed = REDUCED_MOTION;

  series.forEach((s) => {
    const chip = el('button', {
      type: 'button',
      class: 'legend-chip',
      'aria-pressed': 'true',
      'data-series': s.key,
    }, [
      el('span', { class: 'legend-swatch', style: `background:${s.color};` }),
      el('span', { text: s.label.split(' ')[0] }),
    ]);
    chip.addEventListener('click', () => {
      if (activeKeys.has(s.key) && activeKeys.size === 1) return;
      if (activeKeys.has(s.key)) activeKeys.delete(s.key);
      else activeKeys.add(s.key);
      chip.setAttribute('aria-pressed', String(activeKeys.has(s.key)));
      layout();
      capApi.refreshTable();
    });
    legendHost.appendChild(chip);
  });

  const svgNode = svgEl('svg', {
    style: 'width:100%;height:auto;display:block;overflow:visible;',
    role: 'group',
    'aria-labelledby': 'volTitle volDesc',
  });
  svgNode.appendChild(svgEl('title', { id: 'volTitle', text: 'Calendar months worked per company by year' }));
  svgNode.appendChild(svgEl('desc', { id: 'volDesc', text: 'Stacked column chart of exact months worked at Nativebyte, Hybrowlabs and NeoloteX from 2019 to 2026.' }));

  const defs = svgEl('defs');
  series.forEach((s) => {
    const pat = svgEl('pattern', {
      id: `hatch-yr-${s.key}`,
      width: 6,
      height: 6,
      patternUnits: 'userSpaceOnUse',
      patternTransform: 'rotate(45)',
    });
    pat.appendChild(svgEl('rect', { width: 6, height: 6, fill: 'var(--paper)' }));
    pat.appendChild(svgEl('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: s.color, 'stroke-width': 2 }));
    defs.appendChild(pat);
  });
  const patNeut = svgEl('pattern', {
    id: 'hatch-yr-neutral',
    width: 6,
    height: 6,
    patternUnits: 'userSpaceOnUse',
    patternTransform: 'rotate(45)',
  });
  patNeut.appendChild(svgEl('rect', { width: 6, height: 6, fill: 'var(--paper)' }));
  patNeut.appendChild(svgEl('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: 'var(--neutral-data)', 'stroke-width': 2 }));
  defs.appendChild(patNeut);
  svgNode.appendChild(defs);

  const gridG = svgEl('g');
  const colsG = svgEl('g');
  const crosshair = svgEl('line', {
    y1: 24,
    y2: 316,
    stroke: 'var(--ink)',
    'stroke-width': 1,
    'stroke-dasharray': '3 3',
    style: 'opacity:0;pointer-events:none;',
  });
  svgNode.append(gridG, colsG, crosshair);
  host.innerHTML = '';
  host.appendChild(svgNode);

  const capApi = renderFigureCaption('cap06', {
    fig: 'FIG. 06',
    caption: 'Calendar months worked per year (hatched bars indicate partial calendar years: Sep–Dec 2019 and Jan–Aug 2026).',
    cols: [
      { label: 'Year', num: false },
      ...series.map((s) => ({ label: s.label.split(' ')[0], num: true })),
      { label: 'Total months', num: true },
    ],
    getRows: () =>
      years.map((yr) => {
        const sum = series.filter((s) => activeKeys.has(s.key)).reduce((a, s) => a + yr[s.key], 0);
        return [yr.year, ...series.map((s) => (activeKeys.has(s.key) ? String(yr[s.key]) : '—')), String(sum)];
      }),
  });

  function isHighlighted(key: 'nativebyte' | 'hybrowlabs' | 'neolotex'): boolean {
    if (stepHighlight === 0) return key === 'neolotex';
    if (stepHighlight === 1) return key === 'hybrowlabs';
    return key === 'nativebyte';
  }

  function layout(): void {
    const w = Math.max(280, host.clientWidth || 540);
    const h = 340;
    const padL = 44;
    const padR = 14;
    const padT = 30;
    const padB = 42;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    svgNode.setAttribute('viewBox', `0 0 ${w} ${h}`);
    gridG.innerHTML = '';
    colsG.innerHTML = '';
    crosshair.setAttribute('y1', String(padT));
    crosshair.setAttribute('y2', String(padT + plotH));

    const yMax = mode === 'share' ? 100 : 12;
    const yScale = scaleLinear(0, yMax, padT + plotH, padT);
    const ticks = mode === 'share' ? [0, 25, 50, 75, 100] : [0, 3, 6, 9, 12];
    ticks.forEach((t) => {
      const y = yScale(t);
      gridG.appendChild(
        svgEl('line', {
          x1: padL,
          y1: y,
          x2: w - padR,
          y2: y,
          stroke: t === 0 ? 'var(--ink)' : 'var(--rule)',
          'stroke-width': t === 0 ? 1.5 : 1,
        })
      );
      gridG.appendChild(
        svgEl('text', {
          x: padL - 8,
          y: y + 4,
          'text-anchor': 'end',
          class: 'svg-micro',
          text: mode === 'share' ? `${t}%` : `${t}m`,
        })
      );
    });

    const slotW = plotW / years.length;
    const barW = Math.max(18, Math.min(48, slotW * 0.66));

    years.forEach((yr, idx) => {
      const cx = padL + slotW * idx + slotW / 2;
      const x = cx - barW / 2;
      const activeSum = series.filter((s) => activeKeys.has(s.key)).reduce((a, s) => a + yr[s.key], 0);
      const colG = svgEl('g', {
        style: `transform-origin:${cx}px ${padT + plotH}px;transform:scaleY(${revealed ? 1 : 0});transition:transform var(--d-3) var(--ease-out);transition-delay:${REDUCED_MOTION ? 0 : idx * 45}ms;`,
      });

      let acc = 0;
      series.forEach((s) => {
        if (!activeKeys.has(s.key)) return;
        const raw = yr[s.key];
        if (raw <= 0) return;
        const val = mode === 'share' ? (activeSum > 0 ? (raw / activeSum) * 100 : 0) : raw;
        const yTop = yScale(acc + val);
        const yBot = yScale(acc);
        const hi = isHighlighted(s.key);
        const fill = yr.partial
          ? hi ? `url(#hatch-yr-${s.key})` : 'url(#hatch-yr-neutral)'
          : hi ? s.color : 'var(--neutral-data)';
        colG.appendChild(
          svgEl('rect', {
            x,
            y: yTop,
            width: barW,
            height: Math.max(0, yBot - yTop),
            fill,
            stroke: yr.partial ? (hi ? s.color : 'var(--neutral-data)') : 'none',
            'stroke-width': yr.partial ? 1 : 0,
          })
        );
        acc += val;
      });
      colsG.appendChild(colG);

      const topY = yScale(mode === 'share' ? (activeSum > 0 ? 100 : 0) : activeSum);
      colsG.appendChild(
        svgEl('text', {
          x: cx,
          y: topY - 7,
          'text-anchor': 'middle',
          class: 'svg-label',
          style: 'font-size:12px;',
          text: mode === 'share' ? (activeSum > 0 ? '100%' : '—') : `${activeSum}m`,
        })
      );
      colsG.appendChild(
        svgEl('text', {
          x: cx,
          y: padT + plotH + 18,
          'text-anchor': 'middle',
          class: 'svg-micro',
          text: yr.year,
        })
      );
      if (yr.partial) {
        colsG.appendChild(
          svgEl('text', {
            x: cx,
            y: padT + plotH + 32,
            'text-anchor': 'middle',
            class: 'svg-micro',
            style: 'fill:var(--violet-ink);',
            text: 'partial',
          })
        );
      }

      const breakdown = series
        .filter((s) => activeKeys.has(s.key) && yr[s.key] > 0)
        .map((s) => `${s.label.split(' ')[0]}: ${yr[s.key]} mo`)
        .join(' · ');
      const hit = svgEl('rect', {
        x: padL + slotW * idx,
        y: padT,
        width: slotW,
        height: plotH,
        fill: 'transparent',
        tabindex: 0,
        role: 'img',
        'aria-label': `${yr.year}: ${activeSum} months. ${breakdown}`,
        style: 'cursor:pointer;',
      });
      const info = {
        cat: `${yr.year}${yr.partial ? ' (partial year)' : ''}`,
        val: `${activeSum} months`,
        sub: breakdown || 'No active company months selected',
      };
      hit.addEventListener('pointerenter', (e) => {
        crosshair.setAttribute('x1', String(cx));
        crosshair.setAttribute('x2', String(cx));
        crosshair.style.opacity = '1';
        tooltipController.show(hit, info, e);
      });
      hit.addEventListener('pointermove', (e) => tooltipController.show(hit, info, e));
      hit.addEventListener('pointerleave', () => {
        crosshair.style.opacity = '0';
        tooltipController.hide();
      });
      hit.addEventListener('focus', () => {
        crosshair.setAttribute('x1', String(cx));
        crosshair.setAttribute('x2', String(cx));
        crosshair.style.opacity = '1';
        tooltipController.show(hit, info);
      });
      hit.addEventListener('blur', () => {
        crosshair.style.opacity = '0';
        tooltipController.hide();
      });
      colsG.appendChild(hit);
    });
  }

  document.querySelectorAll<HTMLButtonElement>('[data-vol-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = (btn.getAttribute('data-vol-mode') || 'abs') as 'abs' | 'share';
      document
        .querySelectorAll('[data-vol-mode]')
        .forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      layout();
    });
  });

  const stepBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.scrolly-step'));
  const mobileTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-step-tab]'));

  function setStep(idx: number): void {
    stepHighlight = idx;
    stepBtns.forEach((b, i) => {
      b.classList.toggle('is-active', i === idx);
      b.setAttribute('aria-pressed', String(i === idx));
    });
    mobileTabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === idx)));
    layout();
  }

  stepBtns.forEach((b, i) => {
    b.addEventListener('click', () => setStep(i));
  });
  mobileTabs.forEach((b, i) => b.addEventListener('click', () => setStep(i)));

  const stepIO = new IntersectionObserver(
    (entries) => {
      if (window.innerWidth < 768) return;
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const idx = parseInt(entry.target.getAttribute('data-step') || '', 10);
          if (!Number.isNaN(idx)) setStep(idx);
        }
      });
    },
    { rootMargin: '-48% 0px -48% 0px', threshold: 0 }
  );
  stepBtns.forEach((b) => stepIO.observe(b));

  new ResizeObserver(() => requestAnimationFrame(layout)).observe(host);
  layout();

  return {
    reveal: () => {
      revealed = true;
      layout();
    },
  };
}

/* SECTION 07: Stack × Role/Project Matrix */
function renderStackMatrix(): void {
  const host = document.getElementById('chart07') as HTMLElement;
  const liveCount = document.getElementById('hmLiveCount') as HTMLElement;
  let minLevel = 0; // 0 = all, 1 = listed or shipped, 2 = shipped directly

  function cellStyle(level: number): { bg: string; fg: string; label: string } {
    if (level === 2) return { bg: 'var(--violet-500)', fg: 'var(--white)', label: 'Shipped' };
    if (level === 1) return { bg: 'var(--violet-200)', fg: 'var(--ink)', label: 'Listed' };
    return { bg: 'var(--paper-raised)', fg: 'var(--ink-3)', label: '—' };
  }

  renderFigureCaption('cap07', {
    fig: 'FIG. 07',
    caption: 'Traceable evidence matrix mapping each skill group across employers and flagship projects.',
    cols: [{ label: 'Capability', num: false }, ...STACK_MATRIX.cols.map((c) => ({ label: c, num: false }))],
    rows: STACK_MATRIX.rows.map((r) => [
      r.skill,
      ...r.levels.map((lvl) => (lvl === 2 ? 'Shipped' : lvl === 1 ? 'Listed' : '—')),
    ]),
  });

  function draw(): void {
    const scrollWrap = el('div', { class: 'heatmap-scroll' });
    const table = el('table', {
      class: 'heatmap-table',
      role: 'grid',
      'aria-label': 'Technical stack evidence matrix across roles and projects',
    });

    const empCount = STACK_MATRIX.employerColCount;
    const persCount = STACK_MATRIX.cols.length - empCount;
    const thead = el('thead', {}, [
      el('tr', { class: 'hm-group-row' }, [
        el('th', { class: 'hm-sector-col', scope: 'col', text: '' }),
        el('th', { colspan: empCount, scope: 'colgroup', class: 'hm-group-head', text: 'Company Work (Production)' }),
        el('th', { colspan: persCount, scope: 'colgroup', class: 'hm-group-head hm-group-divider', text: 'Personal Projects (Ongoing)' }),
      ]),
      el('tr', {}, [
        el('th', { class: 'hm-sector-col', scope: 'col', text: 'Capability' }),
        ...STACK_MATRIX.cols.map((c, idx) =>
          el('th', { scope: 'col', class: idx === empCount ? 'hm-group-divider' : '', text: c })
        ),
      ]),
    ]);

    const cellMatrix: HTMLButtonElement[][] = [];
    const tbody = el(
      'tbody',
      {},
      STACK_MATRIX.rows.map((r, rIdx) => {
        const rowBtns: HTMLButtonElement[] = [];
        const tr = el('tr', {}, [
          el('th', { scope: 'row', class: 'hm-row-label', text: r.skill }),
          ...r.levels.map((lvl, cIdx) => {
            const st = cellStyle(lvl);
            const pass = lvl >= minLevel;
            const btn = el('button', {
              type: 'button',
              class: `hm-cell-btn${pass ? '' : ' is-below'}`,
              style: `background:${st.bg};color:${st.fg};border:1px solid var(--rule);font-size:12px;`,
              tabindex: rIdx === 0 && cIdx === 0 ? '0' : '-1',
              'aria-label': `${r.skill} at ${STACK_MATRIX.cols[cIdx]}: ${st.label}. ${r.notes[cIdx]}`,
              text: st.label,
            });
            const info = {
              cat: `${STACK_MATRIX.cols[cIdx]} · ${r.skill}`,
              val: st.label === '—' ? 'Other focus' : st.label,
              sub: r.notes[cIdx],
            };
            btn.addEventListener('pointerenter', (e) => {
              highlightCrosshair(rIdx, cIdx);
              tooltipController.show(btn, info, e);
            });
            btn.addEventListener('pointermove', (e) => tooltipController.show(btn, info, e));
            btn.addEventListener('pointerleave', () => {
              clearCrosshair();
              tooltipController.hide();
            });
            btn.addEventListener('focus', () => {
              highlightCrosshair(rIdx, cIdx);
              tooltipController.show(btn, info);
            });
            btn.addEventListener('blur', () => {
              clearCrosshair();
              tooltipController.hide();
            });
            btn.addEventListener('keydown', (e) => {
              let nr = rIdx;
              let nc = cIdx;
              if (e.key === 'ArrowRight') nc = Math.min(STACK_MATRIX.cols.length - 1, cIdx + 1);
              else if (e.key === 'ArrowLeft') nc = Math.max(0, cIdx - 1);
              else if (e.key === 'ArrowDown') nr = Math.min(STACK_MATRIX.rows.length - 1, rIdx + 1);
              else if (e.key === 'ArrowUp') nr = Math.max(0, rIdx - 1);
              else return;
              e.preventDefault();
              btn.setAttribute('tabindex', '-1');
              const nextBtn = cellMatrix[nr][nc];
              nextBtn.setAttribute('tabindex', '0');
              nextBtn.focus();
            });
            rowBtns.push(btn);
            return el('td', { class: cIdx === empCount ? 'hm-group-divider' : '' }, btn);
          }),
        ]);
        cellMatrix.push(rowBtns);
        return tr;
      })
    );

    function highlightCrosshair(tr: number, tc: number): void {
      cellMatrix.forEach((row, rIdx) =>
        row.forEach((b, cIdx) => b.classList.toggle('is-dim', rIdx !== tr && cIdx !== tc))
      );
    }
    function clearCrosshair(): void {
      cellMatrix.forEach((row) => row.forEach((b) => b.classList.remove('is-dim')));
    }

    table.append(thead, tbody);
    scrollWrap.appendChild(table);
    host.innerHTML = '';
    host.appendChild(scrollWrap);
    host.appendChild(el('p', { class: 'mono-meta hm-mobile-cue', text: 'Swipe table horizontally to compare all columns →' }));

    const counts = countShippedCells(STACK_MATRIX.rows, minLevel);
    liveCount.textContent = `${counts.matching} of ${counts.total} cells`;
  }

  document.querySelectorAll<HTMLButtonElement>('[data-matrix-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      minLevel = parseInt(btn.getAttribute('data-matrix-filter') || '0', 10);
      document
        .querySelectorAll('[data-matrix-filter]')
        .forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      draw();
    });
  });

  draw();
}

/* SECTION 08: Experience Details + Education + Test Waffle */
function renderExperienceDetails(): void {
  const expHost = document.getElementById('experienceList');
  if (expHost) {
    expHost.innerHTML = '';
    EXPERIENCE.forEach((role) => {
      expHost.appendChild(
        el('article', { class: 'exp-entry' }, [
          el('div', { class: 'exp-head' }, [
            el('div', {}, [
              el('h3', { class: 'exp-role', text: role.role }),
              el('p', { class: 'exp-company' }, [
                el('span', { text: role.company }),
                el('span', { 'aria-hidden': 'true', text: ' · ' }),
                el('span', { text: role.location }),
              ]),
            ]),
            el('span', { class: 'mono-meta num exp-period', text: role.period }),
          ]),
          el('ul', { class: 'proj-bullets' }, role.highlights.map((h) => el('li', { text: h }))),
        ])
      );
    });
  }

  const eduHost = document.getElementById('educationList');
  if (eduHost) {
    eduHost.innerHTML = '';
    EDUCATION.forEach((ed) => {
      eduHost.appendChild(
        el('div', { class: 'edu-row' }, [
          el('div', {}, [
            el('strong', { class: 'edu-degree', text: ed.degree }),
            el('span', { class: 'edu-inst', text: `${ed.institution} · ${ed.score}` }),
          ]),
          el('span', { class: 'mono-meta num', text: ed.period }),
        ])
      );
    });
  }
}

function renderDeliveryStream(): void {
  const host = document.getElementById('chart06b');
  if (!host) return;
  const minY = 2019.5;
  const maxY = 2027.05;
  const leftW = 192;
  const rightPad = 56;
  const rowH = 26;
  const topPad = 24;
  const botPad = 26;
  const totalW = 580;
  const totalH = topPad + DELIVERY_STREAM.length * rowH + botPad;
  const plotW = totalW - leftW - rightPad;
  const xFor = (yr: number): number => leftW + ((yr - minY) / (maxY - minY)) * plotW;

  const svgNode = svgEl('svg', {
    viewBox: `0 0 ${totalW} ${totalH}`,
    style: 'width:100%;height:auto;display:block;overflow:visible;',
    role: 'group',
    'aria-label': 'Continuous product delivery stream from 2019 through 2026',
  });
  svgNode.appendChild(svgEl('title', { text: 'Continuous product delivery stream (2019–2026)' }));

  for (let yr = 2020; yr <= 2026; yr++) {
    const x = xFor(yr);
    svgNode.appendChild(svgEl('line', {
      x1: x, y1: topPad - 6, x2: x, y2: totalH - botPad,
      stroke: 'var(--rule)', 'stroke-width': 1, 'stroke-dasharray': '2,3',
    }));
    svgNode.appendChild(svgEl('text', {
      x, y: totalH - 8, 'text-anchor': 'middle',
      fill: 'var(--ink-3)', 'font-family': 'var(--font-mono)', 'font-size': 10,
      text: String(yr),
    }));
  }

  DELIVERY_STREAM.forEach((item, i) => {
    const y = topPad + i * rowH;
    const x1 = xFor(item.startYear);
    const x2 = xFor(item.endYear);
    const barW = Math.max(12, x2 - x1);

    const g = svgEl('g', { tabindex: 0, role: 'img', 'aria-label': `${item.name} (${item.label}): ${item.note}`, style: 'cursor:pointer;' });
    g.appendChild(svgEl('text', {
      x: leftW - 10, y: y + 13, 'text-anchor': 'end',
      fill: 'var(--ink)', 'font-size': 11, 'font-weight': item.ongoing ? 400 : 500,
      text: item.name,
    }));
    g.appendChild(svgEl('rect', {
      x: x1, y: y + 3, width: barW, height: 14,
      fill: item.ongoing ? 'var(--paper-raised)' : item.color,
      stroke: item.color,
      'stroke-width': item.ongoing ? 1.5 : 0,
      'stroke-dasharray': item.ongoing ? '4,2' : null,
    }));
    g.appendChild(svgEl('text', {
      x: x2 + 6, y: y + 13,
      fill: 'var(--ink-3)', 'font-family': 'var(--font-mono)', 'font-size': 9.5,
      text: item.label,
    }));

    const info: TooltipInfo = { cat: item.group, val: item.name, sub: item.note };
    g.addEventListener('pointerenter', (e) => tooltipController.show(g, info, e));
    g.addEventListener('pointermove', (e) => tooltipController.show(g, info, e));
    g.addEventListener('pointerleave', tooltipController.hide);
    g.addEventListener('focus', () => tooltipController.show(g, info));
    g.addEventListener('blur', tooltipController.hide);
    svgNode.appendChild(g);
  });

  host.innerHTML = '';
  host.appendChild(svgNode);
}

function renderCoverageWaffle(): void {
  const host = document.getElementById('chart08a') as HTMLElement;
  const statHost = document.getElementById('waffleRotStat') as HTMLElement;
  const descEl = document.getElementById('waffleUnitDesc') as HTMLElement;
  let key: keyof typeof COVERAGE_WAFFLE = 'neolotex';

  const svgNode = svgEl('svg', {
    style: 'width:100%;max-width:240px;height:auto;display:block;overflow:visible;',
    role: 'group',
    'aria-labelledby': 'waffleTitle waffleDesc',
  });
  svgNode.appendChild(svgEl('title', { id: 'waffleTitle', text: '10 by 10 automated testing and CI/CD grid' }));
  svgNode.appendChild(svgEl('desc', { id: 'waffleDesc', text: 'Displays NeoloteX 80+ tests & CI/CD, Hybrowlabs 80%+ test coverage, or Nirix 85 automated tests.' }));

  const cellsG = svgEl('g');
  svgNode.appendChild(cellsG);
  const legendDiv = el('div', { class: 'hm-ramp' });
  host.innerHTML = '';
  host.appendChild(svgNode);
  host.appendChild(legendDiv);

  const cellSize = 19;
  const gap = 4;
  const step = cellSize + gap;
  const gridSize = 10 * step - gap;
  svgNode.setAttribute('viewBox', `0 0 ${gridSize} ${gridSize}`);

  const cells: SVGRectElement[] = [];
  for (let c = 0; c < 10; c++) {
    for (let r = 0; r < 10; r++) {
      const yRow = 9 - r;
      const rect = svgEl('rect', {
        x: c * step,
        y: yRow * step,
        width: cellSize,
        height: cellSize,
        fill: 'var(--paper)',
        stroke: 'var(--ink-3)',
        'stroke-width': 1,
        style: 'transition:fill 120ms linear, stroke 120ms linear;',
      });
      cellsG.appendChild(rect);
      cells.push(rect);
    }
  }

  let statEl: HTMLElement | null = null;
  function update(): void {
    const d = COVERAGE_WAFFLE[key];
    if (!statEl) {
      statEl = el('span', { class: 'rot-num-text is-active', text: d.headline });
      const anchor = el('div', { class: 'rot-num-anchor' }, statEl);
      statHost.innerHTML = '';
      statHost.appendChild(anchor);
    } else {
      statEl.textContent = d.headline;
    }
    descEl.textContent = d.desc;

    cells.forEach((rect, idx) => {
      const active = idx < d.primary;
      rect.setAttribute('fill', active ? 'var(--violet)' : 'var(--paper)');
      rect.setAttribute('stroke', active ? 'var(--violet)' : 'var(--ink-3)');
    });

    legendDiv.innerHTML = '';
    legendDiv.appendChild(
      el('span', { class: 'hm-ramp-item' }, [
        el('span', { class: 'hm-ramp-box', style: 'background:var(--violet);border:1px solid var(--violet);width:12px;height:12px;' }),
        document.createTextNode(d.primaryLabel),
      ])
    );
    legendDiv.appendChild(
      el('span', { class: 'hm-ramp-item' }, [
        el('span', { class: 'hm-ramp-box', style: 'background:var(--paper);border:1px solid var(--ink-3);width:12px;height:12px;' }),
        document.createTextNode(d.secondaryLabel),
      ])
    );
  }

  document.querySelectorAll<HTMLButtonElement>('[data-waffle-seg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-waffle-seg') as keyof typeof COVERAGE_WAFFLE;
      if (!next || !COVERAGE_WAFFLE[next]) return;
      key = next;
      document
        .querySelectorAll('[data-waffle-seg]')
        .forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      update();
    });
  });

  update();
}

/* SECTION 09: Searchable Project & Product Catalog + CSV Export */
function renderCatalogTable(): void {
  const host = document.getElementById('chart09') as HTMLElement;
  const searchInput = document.getElementById('marketSearch') as HTMLInputElement;
  const countEl = document.getElementById('marketCount') as HTMLElement;
  const csvBtn = document.getElementById('downloadCsvBtn') as HTMLButtonElement;

  let searchQuery = '';
  let categoryFilter = 'All';
  let sortCol: CatalogSortKey = 'name';
  let sortDir: 'asc' | 'desc' = 'asc';
  let debounceTimer = 0;

  const cols: { key: CatalogSortKey; label: string; num?: boolean }[] = [
    { key: 'name', label: 'Project / Product' },
    { key: 'org', label: 'Organisation' },
    { key: 'category', label: 'Category' },
    { key: 'period', label: 'Period' },
    { key: 'numericMetric', label: 'Scale / Metric', num: true },
  ];

  function getRows() {
    return filterAndSortCatalog(PORTFOLIO_CATALOG, {
      query: searchQuery,
      category: categoryFilter,
      sortCol,
      sortDir,
    });
  }

  function draw(): void {
    const rows = getRows();
    const scopeLabel = categoryFilter === 'All' ? 'Company & personal entries' : categoryFilter;
    countEl.textContent = `Showing ${rows.length} of ${PORTFOLIO_CATALOG.length} · ${scopeLabel}`;

    if (rows.length === 0) {
      const empty = el('div', { class: 'empty-state' }, [
        el('span', { text: `No projects match "${searchQuery.trim() || categoryFilter}".` }),
        el('button', { type: 'button', class: 'fig-table-btn', text: 'Clear filters' }),
      ]);
      empty.querySelector('button')?.addEventListener('click', () => {
        searchQuery = '';
        searchInput.value = '';
        categoryFilter = 'All';
        document
          .querySelectorAll('[data-mregion]')
          .forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-mregion') === 'All')));
        draw();
      });
      host.innerHTML = '';
      host.appendChild(empty);
      return;
    }

    const scrollRegion = el('div', {
      class: 'market-table-scroll',
      tabindex: 0,
      role: 'region',
      'aria-label': 'Complete project and product catalog',
    });

    const thead = el(
      'thead',
      {},
      el('tr', {}, [
        ...cols.map((c) => {
          const sorted = sortCol === c.key;
          const btn = el('button', {
            type: 'button',
            class: 'sort-btn',
            html: `${c.label} <span aria-hidden="true">${sorted ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}</span>`,
          });
          btn.addEventListener('click', () => {
            if (sortCol === c.key) sortDir = sortDir === 'desc' ? 'asc' : 'desc';
            else {
              sortCol = c.key;
              sortDir = c.key === 'numericMetric' ? 'desc' : 'asc';
            }
            draw();
          });
          return el(
            'th',
            { class: c.num ? 'is-num' : '', scope: 'col', 'aria-sort': sorted ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none' },
            btn
          );
        }),
        el('th', { scope: 'col', text: 'Outcome & Stack' }),
        el('th', { scope: 'col', text: 'Link' }),
      ])
    );

    const tbody = el(
      'tbody',
      {},
      rows.map((item) =>
        el('tr', {}, [
          el('td', { style: 'font-weight:500;', text: item.name }),
          el('td', { style: 'color:var(--ink-2);', text: item.org }),
          el('td', { style: 'color:var(--ink-2);' }, [
            el('div', { style: 'color:var(--ink);font-weight:500;', text: item.category }),
            el('div', { class: 'mono-meta', text: item.status }),
          ]),
          el('td', { class: 'num', style: 'color:var(--ink-2);white-space:nowrap;', text: item.period }),
          el('td', { class: 'is-num', style: 'color:var(--violet-ink);font-weight:500;', text: `${fmt(item.numericMetric)} ${item.metricUnit}` }),
          el('td', { style: 'min-width:240px;color:var(--ink-2);' }, [
            el('div', { style: 'color:var(--ink);font-weight:500;margin-bottom:2px;', text: item.impact }),
            el('div', { class: 'mono-meta', text: item.stack }),
          ]),
          el('td', { style: 'white-space:nowrap;' }, [
            item.url
              ? el('a', {
                  href: item.url,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  class: 'table-ext-link',
                  text: item.linkLabel || 'Open ↗',
                })
              : el('span', { class: 'mono-meta', text: 'Internal / Client' }),
          ]),
        ])
      )
    );

    scrollRegion.appendChild(el('table', { class: 'data-table' }, [thead, tbody]));
    host.innerHTML = '';
    host.appendChild(scrollRegion);
  }

  searchInput.addEventListener('input', () => {
    window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => {
      searchQuery = searchInput.value;
      draw();
    }, 100);
  });

  document.querySelectorAll<HTMLButtonElement>('[data-mregion]').forEach((btn) => {
    btn.addEventListener('click', () => {
      categoryFilter = btn.getAttribute('data-mregion') || 'All';
      document
        .querySelectorAll('[data-mregion]')
        .forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      draw();
    });
  });

  csvBtn.addEventListener('click', () => {
    const csv = buildCatalogCsv(getRows());
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mohit-goyal-portfolio-index.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  draw();
}

/* SECTION 10: Contact copy helper */
function initContactCopy(): void {
  const btn = document.getElementById('copyEmailBtn') as HTMLButtonElement | null;
  const status = document.getElementById('copyEmailStatus') as HTMLElement | null;
  if (!btn) return;

  btn.addEventListener('click', async () => {
    const email = PROFILE.email;
    let copied = false;
    try {
      await navigator.clipboard.writeText(email);
      copied = true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = email;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
      ta.remove();
    }
    btn.textContent = copied ? 'Copied ✓' : 'Select email above';
    if (status) status.textContent = copied ? `Copied ${email} to clipboard` : `Unable to copy automatically. Email is ${email}`;
    window.setTimeout(() => {
      btn.textContent = 'Copy email';
    }, 2200);
  });
}

/* Reveal & Scroll Loop */
function initReveal(callbacks: Record<string, () => void>): void {
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
  const countEls = Array.from(document.querySelectorAll<HTMLElement>('[data-countup]'));

  if (REDUCED_MOTION) {
    revealEls.forEach((sec) => sec.classList.add('is-in'));
    Object.values(callbacks).forEach((fn) => fn());
    countEls.forEach(countUp);
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const sec = entry.target as HTMLElement;
        sec.classList.add('is-in');
        io.unobserve(sec);
        if (callbacks[sec.id]) callbacks[sec.id]();
        sec.querySelectorAll<HTMLElement>('[data-countup]').forEach(countUp);
      });
    },
    { threshold: 0.16, rootMargin: '0px 0px -8% 0px' }
  );

  revealEls.forEach((s) => io.observe(s));
}

function initScrollLoop(onRegScroll: (secEl: HTMLElement) => void): void {
  const progressBar = document.getElementById('scrollProgress') as HTMLElement;
  const sec05 = document.getElementById('s05') as HTMLElement;
  let ticking = false;

  function frame(): void {
    ticking = false;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    progressBar.style.transform = `scaleX(${p.toFixed(4)})`;
    if (sec05) onRegScroll(sec05);
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(frame);
      }
    },
    { passive: true }
  );
  frame();
}

/* Theme Control Panel (preserves all 7 WCAG 2.2 AA themes) */
const THEMES = [
  { id: 'lavender-press', name: 'Lavender Press', desc: 'The house edition: violet masthead, lilac stock, vermilion signal.' },
  { id: 'newsprint', name: 'Newsprint', desc: 'Warm uncoated stock, black masthead, cobalt and brick inks.' },
  { id: 'night-edition', name: 'Night Edition', desc: 'Charcoal pages and an amber masthead for after-hours reading.' },
  { id: 'gazette-mono', name: 'Gazette Mono', desc: 'Black on white; greys carry the data, labels carry the meaning.' },
  { id: 'swiss-poster', name: 'Swiss Poster', desc: 'International Style red and black with one cobalt counterpoint.' },
  { id: 'forest-ochre', name: 'Forest & Ochre', desc: 'Field-guide greens, ochre and rust on oat-coloured paper.' },
  { id: 'riso-pastel', name: 'Riso Pastel', desc: 'Two-drum risograph: fluoro pink and medium blue on cream.' },
];

interface ThemePanelApi {
  isOpen: () => boolean;
}

function initThemePanel(pager: PagerApi): ThemePanelApi {
  const STORAGE_KEY = 'folio.theme.v1';
  const DEFAULT_THEME = 'lavender-press';
  const panel = document.getElementById('themePanel') as HTMLDialogElement;
  const inner = document.getElementById('themePanelInner') as HTMLElement;
  const btn = document.getElementById('themePanelBtn') as HTMLButtonElement;
  const closeBtn = document.getElementById('themePanelClose') as HTMLButtonElement;
  const list = document.getElementById('themeList') as HTMLFieldSetElement;
  const resetBtn = document.getElementById('themeReset') as HTMLButtonElement;
  const statusEl = document.getElementById('themeStatus') as HTMLElement;
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  let storageOk = true;
  try {
    localStorage.setItem('folio.theme.test', '1');
    localStorage.removeItem('folio.theme.test');
  } catch {
    storageOk = false;
  }

  THEMES.forEach((t) => {
    const radio = el('input', { type: 'radio', name: 'theme', value: t.id, class: 'theme-radio' });
    const swatch = el('span', { class: 'theme-swatch', 'data-swatch': t.id, 'aria-hidden': 'true' }, [
      el('span', { class: 'sw-band' }),
      el('span', { class: 'sw-mid' }, [
        el('span', { class: 'sw-line' }),
        el('span', { class: 'sw-bars' }, [el('i'), el('i'), el('i')]),
      ]),
      el('span', { class: 'sw-ramp' }, [el('i'), el('i'), el('i'), el('i'), el('i'), el('i')]),
    ]);
    const body = el('span', { class: 'theme-opt-body' }, [
      swatch,
      el('span', { class: 'theme-opt-text' }, [
        el('span', { class: 'theme-opt-name', text: t.name }),
        el('span', { class: 'theme-opt-desc', text: t.desc }),
      ]),
      el('span', { class: 'theme-opt-mark', 'aria-hidden': 'true' }),
    ]);
    list.appendChild(el('label', { class: 'theme-opt' }, [radio, body]));
  });

  const radios = Array.from(list.querySelectorAll<HTMLInputElement>('.theme-radio'));
  let lastFocus: HTMLElement | null = null;
  let closing = false;

  function applyTheme(id: string, opts: { persist?: boolean; remove?: boolean; announce?: boolean } = {}): void {
    const found = THEMES.find((t) => t.id === id) || THEMES[0];
    document.documentElement.dataset.theme = found.id;
    radios.forEach((r) => { r.checked = r.value === found.id; });
    const isDefault = found.id === DEFAULT_THEME;
    resetBtn.disabled = isDefault;
    if (themeMeta) {
      const bandColor = getComputedStyle(document.documentElement).getPropertyValue('--band').trim();
      if (bandColor) themeMeta.setAttribute('content', bandColor);
    }
    if (opts.announce !== false) statusEl.textContent = `Theme: ${found.name}`;
    if (opts.persist !== false && storageOk) {
      try {
        if (opts.remove) localStorage.removeItem(STORAGE_KEY);
        else localStorage.setItem(STORAGE_KEY, found.id);
      } catch {
        storageOk = false;
      }
    }
  }

  function switchTheme(id: string, opts: { persist?: boolean; remove?: boolean; announce?: boolean } = {}): void {
    const doc = document as Document & { startViewTransition?: (cb: () => void) => void };
    if (!REDUCED_MOTION && typeof doc.startViewTransition === 'function') {
      try {
        doc.startViewTransition(() => applyTheme(id, opts));
        return;
      } catch {
        // Fallback below
      }
    }
    applyTheme(id, opts);
  }

  radios.forEach((r) => {
    r.addEventListener('change', () => {
      if (r.checked) switchTheme(r.value, { persist: true, announce: true });
    });
  });

  resetBtn.addEventListener('click', () => {
    switchTheme(DEFAULT_THEME, { persist: true, remove: true, announce: true });
  });

  function openPanel(): void {
    if (panel.open) return;
    closing = false;
    if (pager.isDropdownOpen()) pager.closeDropdown(false);
    tooltipController.hide();
    lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : btn;
    document.documentElement.classList.add('panel-open');
    panel.showModal();
    btn.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => {
      panel.classList.add('is-open');
      const checked = panel.querySelector<HTMLInputElement>('.theme-radio:checked') || radios[0];
      if (checked) checked.focus({ preventScroll: true });
    });
  }

  function closePanel(): void {
    if (!panel.open || closing) return;
    closing = true;
    panel.classList.remove('is-open');
    window.setTimeout(() => {
      panel.close();
      btn.setAttribute('aria-expanded', 'false');
      document.documentElement.classList.remove('panel-open');
      closing = false;
      if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
      else btn.focus();
    }, REDUCED_MOTION ? 60 : 240);
  }

  btn.addEventListener('click', () => (panel.open ? closePanel() : openPanel()));
  closeBtn.addEventListener('click', closePanel);
  panel.addEventListener('cancel', (e) => {
    e.preventDefault();
    closePanel();
  });
  panel.addEventListener('click', (e) => {
    if (e.target !== panel) return;
    const rect = inner.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
      closePanel();
    }
  });

  const initial = document.documentElement.getAttribute('data-theme') || DEFAULT_THEME;
  applyTheme(initial, { persist: false, announce: false });

  return { isOpen: () => panel.open };
}

function initShortcuts(pager: PagerApi, themePanel: ThemePanelApi): void {
  const gridOverlay = document.getElementById('gridOverlay') as HTMLElement;
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      tooltipController.hide();
      if (pager.isDropdownOpen()) pager.closeDropdown(true);
      return;
    }
    if (themePanel.isOpen()) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    const key = e.key.toLowerCase();
    if (key === 'j') {
      e.preventDefault();
      pager.jumpTo(Math.min(SECTIONS.length - 1, pager.getActive() + 1));
    } else if (key === 'k') {
      e.preventDefault();
      pager.jumpTo(Math.max(0, pager.getActive() - 1));
    } else if (key === 'g') {
      e.preventDefault();
      gridOverlay.classList.toggle('is-on');
    } else if (/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      const idx = e.key === '0' ? 9 : parseInt(e.key, 10) - 1;
      pager.jumpTo(idx);
    }
  });
}

/* Boot */
tooltipController = initTooltip();
const pager = initPager();
const themePanel = initThemePanel(pager);
const matrixApi = renderSkillsMatrix();
renderFeaturedProjects();
const stackApi = renderCareerStackBar();
renderExperienceTable();
const dumbbellApi = renderImpactDumbbell();
const impactBarsApi = initImpactBars();
const timelineApi = renderCareerTimeline();
const columnsApi = renderSystemsColumns();
renderDeliveryStream();
renderStackMatrix();
renderExperienceDetails();
renderCoverageWaffle();
renderCatalogTable();
initContactCopy();

initReveal({
  s01: () => matrixApi.reveal(),
  s02: () => stackApi.reveal(),
  s03: () => dumbbellApi.reveal(),
  s04: () => impactBarsApi.reveal(),
  s06: () => columnsApi.reveal(),
});

initScrollLoop(timelineApi.onScroll);
initShortcuts(pager, themePanel);
