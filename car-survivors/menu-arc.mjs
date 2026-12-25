/* Semi-circle arc carousel for Wreckoning main menu screens. */

export function renderArc(container, items, activeIdx, onSelect, accentColor = '#e8a849') {
  if (!container || !items || items.length === 0) return;
  container.replaceChildren();

  const total = items.length;
  const clamped = ((activeIdx % total) + total) % total;
  const visibleRange = Math.min(4, Math.floor((total - 1) / 2));
  const compact = window.innerHeight < 640 || window.innerWidth < 720;
  const radius = compact ? 165 : 230;
  const angleStepDeg = compact ? 16 : 14.5;

  for (let offset = -visibleRange; offset <= visibleRange; offset++) {
    const idx = (clamped + offset + total) % total;
    const item = items[idx];
    const abs = Math.abs(offset);
    const angleRad = (offset * angleStepDeg * Math.PI) / 180;
    const tx = Math.cos(angleRad) * radius - radius + (compact ? 14 : 24);
    const ty = Math.sin(angleRad) * radius;
    const scale = Math.max(0.62, 1 - abs * 0.13);
    const opacity = Math.max(0.22, 1 - abs * 0.24);
    const blur = abs === 0 ? 0 : abs * 0.65;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'arc-item' + (offset === 0 ? ' is-active' : '');
    btn.dataset.arcIndex = String(idx);
    btn.setAttribute('aria-current', offset === 0 ? 'true' : 'false');
    btn.style.transform = `translate(${tx.toFixed(1)}px, calc(-50% + ${ty.toFixed(1)}px)) scale(${scale.toFixed(3)})`;
    btn.style.opacity = String(opacity.toFixed(2));
    btn.style.filter = blur > 0 ? `blur(${blur.toFixed(2)}px)` : 'none';
    btn.style.zIndex = String(20 - abs);

    const color = item.accent || accentColor;
    if (offset === 0) {
      btn.style.setProperty('--arc-accent', color);
    }

    const marker = document.createElement('span');
    marker.className = offset === 0 ? 'arc-marker is-active' : 'arc-marker';
    if (offset === 0) {
      marker.style.background = color;
      marker.style.boxShadow = `0 0 12px ${color}`;
    }

    const label = document.createElement('span');
    label.className = offset === 0 ? 'arc-label is-active' : 'arc-label';
    label.textContent = item.label || item.name;
    if (offset === 0) {
      label.style.textShadow = `0 2px 18px rgba(0, 0, 0, 0.92), 0 0 16px ${color}66`;
    }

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

    if (item.disabled) {
      btn.classList.add('is-disabled');
    }

    btn.addEventListener('click', () => onSelect(idx, item));
    container.append(btn);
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
      if (now - wheelLock < 70) {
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
