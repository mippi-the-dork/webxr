/* Semi-circle arc carousel for Wreckoning main menu screens.
 * Reuses DOM nodes so CSS transform/opacity/filter transitions smoothly glide along the arc.
 */

export function renderArc(container, items, activeIdx, onSelect, accentColor = '#e8a849') {
  if (!container || !items || items.length === 0) return;

  const total = items.length;
  const clamped = ((activeIdx % total) + total) % total;
  const visibleRange = Math.min(4, Math.floor((total - 1) / 2));
  const compact = window.innerHeight < 640 || window.innerWidth < 720;
  const radius = compact ? 165 : 230;
  const angleStepDeg = compact ? 16 : 14.5;

  const existing = new Map();
  for (const el of Array.from(container.children)) {
    if (el.dataset.arcKey !== undefined) {
      existing.set(el.dataset.arcKey, el);
    }
  }

  const kept = new Set();

  for (let offset = -visibleRange; offset <= visibleRange; offset++) {
    const idx = (clamped + offset + total) % total;
    const item = items[idx];
    const key = String(item.id ?? idx) + ':' + idx;
    const abs = Math.abs(offset);
    const angleRad = (offset * angleStepDeg * Math.PI) / 180;
    const tx = Math.cos(angleRad) * radius - radius + (compact ? 14 : 24);
    const ty = Math.sin(angleRad) * radius;
    const scale = Math.max(0.66, 1 - abs * 0.12);
    const opacity = Math.max(0.36, 1 - abs * 0.2);
    const blur = abs === 0 ? 0 : abs * 0.35;
    const isActive = offset === 0;
    const color = item.accent || accentColor;

    let btn = existing.get(key);
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.arcKey = key;
      btn.dataset.arcIndex = String(idx);
      btn.className = 'arc-item';

      const marker = document.createElement('span');
      marker.className = 'arc-marker';
      const label = document.createElement('span');
      label.className = 'arc-label';
      label.textContent = item.label || item.name;
      btn.append(marker, label);

      if (item.badge) {
        const badge = document.createElement('span');
        badge.className = 'arc-badge';
        badge.textContent = item.badge;
        btn.append(badge);
      } else if (item.dot) {
        const dot = document.createElement('span');
        dot.className = 'arc-notify-dot';
        btn.append(dot);
      }

      btn.addEventListener('click', () => {
        const currentIdx = Number(btn.dataset.arcIndex);
        btn._onArcSelect?.(currentIdx, item);
      });

      // Start slightly offset for smooth enter
      btn.style.opacity = '0';
      btn.style.transform = `translate(${(tx - 10).toFixed(1)}px, calc(-50% + ${(ty + Math.sign(offset || 1) * 18).toFixed(1)}px)) scale(${(scale * 0.92).toFixed(3)})`;
      container.append(btn);
      // Force layout before transitioning to target position
      void btn.offsetWidth;
    }

    btn._onArcSelect = onSelect;
    kept.add(key);

    btn.classList.toggle('is-active', isActive);
    btn.classList.toggle('is-disabled', Boolean(item.disabled));
    btn.setAttribute('aria-current', isActive ? 'true' : 'false');
    btn.style.transform = `translate(${tx.toFixed(1)}px, calc(-50% + ${ty.toFixed(1)}px)) scale(${scale.toFixed(3)})`;
    btn.style.opacity = String(opacity.toFixed(2));
    btn.style.filter = blur > 0 ? `blur(${blur.toFixed(2)}px)` : 'none';
    btn.style.zIndex = String(20 - abs);

    const marker = btn.querySelector('.arc-marker');
    const label = btn.querySelector('.arc-label');
    if (marker) {
      marker.classList.toggle('is-active', isActive);
      marker.style.background = isActive ? color : '';
      marker.style.boxShadow = isActive ? `0 0 12px ${color}` : '';
    }
    if (label) {
      label.classList.toggle('is-active', isActive);
      label.style.textShadow = isActive
        ? `0 2px 18px rgba(0, 0, 0, 0.92), 0 0 16px ${color}66`
        : '';
    }
  }

  for (const [key, el] of existing) {
    if (!kept.has(key)) {
      el.remove();
    }
  }
}

export function createArcZone({
  id,
  items,
  activeIdx,
  onChange,
  onConfirm,
  accentColor = '#e8a849',
  showControls = true,
}) {
  const zone = document.createElement('div');
  zone.className = 'menu-arc-zone';
  if (id) zone.id = id;

  const list = document.createElement('div');
  list.className = 'menu-arc-list';

  let current = items.length ? ((activeIdx % items.length) + items.length) % items.length : 0;

  const step = (dir) => {
    if (!items.length) return;
    current = (current + dir + items.length) % items.length;
    draw();
    onChange?.(current, items[current]);
  };

  const draw = () => {
    renderArc(
      list,
      items,
      current,
      (idx, item) => {
        if (idx === current && onConfirm) {
          onConfirm(idx, item);
        } else {
          current = idx;
          draw();
          onChange?.(current, item);
        }
      },
      accentColor,
    );
  };

  if (showControls && items.length > 1) {
    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'arc-nav-btn arc-prev dossier-panel chamfer-sm';
    prevBtn.title = 'Previous (Up / W)';
    prevBtn.innerHTML = '<span>▲</span><span class="arc-nav-text">PREV [W]</span>';
    prevBtn.addEventListener('click', () => step(-1));

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'arc-nav-btn arc-next dossier-panel chamfer-sm';
    nextBtn.title = 'Next (Down / S)';
    nextBtn.innerHTML = '<span>▼</span><span class="arc-nav-text">NEXT [S]</span>';
    nextBtn.addEventListener('click', () => step(1));

    zone.append(prevBtn, list, nextBtn);
  } else {
    zone.append(list);
  }

  let wheelLock = 0;
  zone.addEventListener(
    'wheel',
    (e) => {
      if (items.length <= 1) return;
      const now = performance.now();
      if (now - wheelLock < 65) {
        e.preventDefault();
        return;
      }
      if (Math.abs(e.deltaY) < 4) return;
      e.preventDefault();
      wheelLock = now;
      step(e.deltaY > 0 ? 1 : -1);
    },
    { passive: false },
  );

  draw();
  return { element: zone, list, step, setIndex: (idx) => { current = idx; draw(); } };
}
