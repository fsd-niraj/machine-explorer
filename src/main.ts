import './style.css';
import { MACHINES, type Machine } from './app/library';
import { MachineRenderer } from './render/renderer';

const root = document.querySelector<HTMLDivElement>('#app');
if (!root) throw new Error('App root not found');
let renderer: MachineRenderer | null = null;
let isRunning = false;

const icon = (name: string) =>
  name === 'gearbox'
    ? '⚙'
    : name === 'electric-motor'
      ? 'ϟ'
      : name === 'computer'
        ? '▤'
        : name === 'television'
          ? '▣'
          : name === 'steam-engine'
            ? '♨'
            : '⌁';
function navigate(id?: string): void {
  location.hash = id ? `/${id}` : '/';
}
function currentMachine(): Machine | null {
  const id = location.hash.replace(/^#\/?/, '');
  return MACHINES.find((m) => m.id === id) || null;
}
function header(): string {
  return `<header class="topbar"><a class="brand" href="#/"><span class="brand-mark">M</span><span>MACHINE<span class="brand-light"> / EXPLORER</span></span></a><div class="top-meta"><span class="live-dot"></span> INTERACTIVE FIELD GUIDE <span class="meta-divider"></span> VOL. 01</div><button class="menu-button" aria-label="Open menu">☰</button></header>`;
}
function renderShelf(): void {
  renderer?.destroy();
  renderer = null;
  root!.innerHTML = `${header()}<main class="shelf"><section class="hero"><div class="eyebrow"><span class="eyebrow-line"></span> A FIELD GUIDE TO THE EVERYDAY</div><h1>Understand what<br><em>moves.</em></h1><div class="hero-bottom"><p>Open the machines around you.<br>Explore the parts. Follow the motion.</p><div class="hero-index"><span>01 — 06</span><span class="index-rule"></span><span>THE COLLECTION</span></div></div></section><section class="collection-head"><div><div class="section-kicker">THE COLLECTION</div><h2>Six machines. <span>Infinite details.</span></h2></div><div class="collection-count">06 <span>OBJECTS</span></div></section><section class="machine-grid">${MACHINES.map((m, i) => `<button class="machine-card" data-machine="${m.id}" style="--accent:${m.accent}"><div class="card-top"><span>${String(i + 1).padStart(2, '0')} / ${m.category}</span><span class="card-arrow">↗</span></div><div class="card-art art-${m.id}"><div class="art-orbit orbit-one"></div><div class="art-orbit orbit-two"></div><div class="art-core">${icon(m.id)}</div><span class="art-coordinate">${['40°42′N', '51°30′W', '35°41′N', '48°51′N', '37°46′N', '35°40′N'][i]}</span></div><div class="card-info"><div><h3>${m.name}</h3><p>${m.status}</p></div><div class="card-parts"><strong>${m.parts}</strong><span>PARTS</span></div></div><div class="card-footer"><span>EXPLORE MACHINE</span><span>→</span></div></button>`).join('')}</section><footer class="shelf-footer"><span>DESIGNED TO BE TAKEN APART.</span><span>MACHINE EXPLORER <b>© 2026</b></span><span>BUILT FOR THE CURIOUS <span class="footer-star">✳</span></span></footer></main>`;
  root!
    .querySelectorAll<HTMLButtonElement>('[data-machine]')
    .forEach((el) =>
      el.addEventListener('click', () => navigate(el.dataset.machine)),
    );
}
function renderMachine(machine: Machine): void {
  renderer?.destroy();
  renderer = null;
  isRunning = false;
  root!.innerHTML = `${header()}<main class="detail"><div class="breadcrumb"><button id="back">← ALL MACHINES</button><span>/</span><span>${machine.category}</span><span>/</span><b>${machine.name.toUpperCase()}</b></div><section class="detail-heading"><div><div class="eyebrow"><span class="eyebrow-line"></span> MACHINE 0${MACHINES.indexOf(machine) + 1} <span class="heading-sep">/</span> ${machine.status}</div><h1>${machine.name}<span class="title-period">.</span></h1><p>${machine.description}</p></div><div class="part-total"><strong>${machine.parts}</strong><span>INDIVIDUAL PARTS</span></div></section><section class="viewer-layout"><div class="viewer-panel"><div class="viewer-top"><span><i class="live-dot"></i> LIVE MODEL</span><span>WEBGL / 3D VIEWPORT <b>·</b> DRAG TO ORBIT</span></div><canvas id="machine-canvas" aria-label="Interactive 3D model of ${machine.name}"></canvas><div class="viewer-overlay"><span>FIG. 0${MACHINES.indexOf(machine) + 1}</span><span>SCHEMATIC VIEW <b>·</b> NOT TO SCALE</span></div><div class="viewer-controls"><button id="reset-view" title="Reset view">⌖ <span>RESET VIEW</span></button><div class="control-divider"></div><button id="zoom-out" title="Zoom out">−</button><button id="zoom-in" title="Zoom in">+</button></div></div><aside class="machine-aside"><div class="aside-block"><div class="section-kicker">01 / PRINCIPLE</div><h3>${machine.principle}</h3><p>This simplified model highlights the main assemblies and the way they relate. Select play to see the rotating components in motion.</p></div><div class="aside-block specs"><div class="section-kicker">02 / AT A GLANCE</div><div class="spec-row"><span>PART COUNT</span><strong>${machine.parts}</strong></div><div class="spec-row"><span>OPERATING STATE</span><strong id="state-label">OFF</strong></div><div class="spec-row"><span>ROTATION</span><strong>${machine.rpm ? machine.rpm.toLocaleString() + ' RPM' : 'N / A'}</strong></div><div class="spec-row"><span>MODEL</span><strong>GENERIC / TEACHING</strong></div></div><div class="aside-note"><span class="note-mark">✳</span><p>Real machines are made of relationships. Start with one moving part, then follow what it touches.</p></div></aside></section><section class="timeline"><div class="timeline-title"><span>03 / EXPLORE MOTION</span><span id="motion-state">PAUSED</span></div><div class="timeline-row"><button class="play-button" id="play">▶ <span>RUN MACHINE</span></button><div class="timeline-track"><div class="track-line"><span class="track-progress" id="track-progress"></span><span class="track-knob" id="track-knob"></span></div><div class="track-labels"><span>0.0 SEC</span><span>LIVE SIMULATION</span><span>∞</span></div></div><div class="time-readout"><strong id="time-readout">00:00</strong><span>ELAPSED</span></div></div></section><div class="prototype-note"><span>PROTOTYPE / 01</span><span>INTERACTIVE MODEL · CORE MECHANICS ONLY</span></div></main>`;
  root!.querySelector('#back')?.addEventListener('click', () => navigate());
  const canvas = root!.querySelector<HTMLCanvasElement>('#machine-canvas')!;
  try {
    renderer = new MachineRenderer(canvas, machine.id, machine.accent);
  } catch (e) {
    canvas.insertAdjacentHTML(
      'afterend',
      `<div class="webgl-error">${e instanceof Error ? e.message : 'Unable to start WebGL2'}</div>`,
    );
  }
  const play = root!.querySelector<HTMLButtonElement>('#play')!;
  play.addEventListener('click', () => {
    isRunning = !isRunning;
    renderer?.setRunning(isRunning);
    play.innerHTML = isRunning
      ? 'Ⅱ <span>PAUSE MACHINE</span>'
      : '▶ <span>RUN MACHINE</span>';
    root!.querySelector('#state-label')!.textContent = isRunning
      ? 'RUNNING'
      : 'OFF';
    root!.querySelector('#motion-state')!.textContent = isRunning
      ? 'RUNNING'
      : 'PAUSED';
  });
  root!
    .querySelector('#reset-view')
    ?.addEventListener('click', () => renderer?.resetView());
  root!
    .querySelector('#zoom-in')
    ?.addEventListener('click', () =>
      canvas.dispatchEvent(new WheelEvent('wheel', { deltaY: -100 })),
    );
  root!
    .querySelector('#zoom-out')
    ?.addEventListener('click', () =>
      canvas.dispatchEvent(new WheelEvent('wheel', { deltaY: 100 })),
    );
}
function render(): void {
  const machine = currentMachine();
  if (machine) renderMachine(machine);
  else renderShelf();
}
window.addEventListener('hashchange', render);
render();
