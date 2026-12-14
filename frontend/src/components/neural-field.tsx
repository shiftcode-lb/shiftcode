"use client";

import { useEffect, useRef } from "react";

/**
 * Live layer of the hero: a slowly rotating "intelligence core" (a neural
 * network wrapped on a sphere) with signals travelling along its connections.
 *
 * - Plain 2D canvas, no animation library.
 * - Pauses when offscreen or when the tab is hidden.
 * - prefers-reduced-motion and coarse-pointer/small screens get a single still frame.
 * - Decorative: aria-hidden, pointer-events none.
 */

const GREEN = [34, 197, 94] as const; // #22C55E
const CORAL = [243, 126, 126] as const; // #F37E7E

type P3 = { x: number; y: number; z: number };

function fibonacciSphere(n: number): P3[] {
  const pts: P3[] = [];
  const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const t = g * i;
    pts.push({ x: Math.cos(t) * rad, y, z: Math.sin(t) * rad });
  }
  return pts;
}

function buildEdges(pts: P3[], k: number) {
  const edges: [number, number][] = [];
  const seen = new Set<string>();
  pts.forEach((p, i) => {
    // k nearest neighbours by insertion into a tiny sorted list (no full sort per point).
    const near: { j: number; d: number }[] = [];
    for (let j = 0; j < pts.length; j++) {
      if (j === i) continue;
      const q = pts[j];
      const d = (p.x - q.x) ** 2 + (p.y - q.y) ** 2 + (p.z - q.z) ** 2;
      if (near.length < k || d < near[near.length - 1].d) {
        let at = near.length;
        while (at > 0 && near[at - 1].d > d) at--;
        near.splice(at, 0, { j, d });
        if (near.length > k) near.pop();
      }
    }
    for (const { j } of near) {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!seen.has(key)) {
        seen.add(key);
        edges.push([i, j]);
      }
    }
  });
  return edges;
}

export function NeuralField({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 767px)").matches;
    const still = reduced || small;

    const pts = fibonacciSphere(small ? 180 : 300);
    const edges = buildEdges(pts, 3);
    const coralNode = Math.floor(pts.length * 0.37);

    // Scatter: as the hero scrolls away, every node flies out along its own
    // path (mostly outward, some toward the camera) and the network dissolves.
    // Precomputed once; the scroll position decides how far along each node is.
    const scatter = pts.map((p) => {
      let dx = p.x + (Math.random() - 0.5) * 0.9;
      let dy = p.y + (Math.random() - 0.5) * 0.9 + 0.45; // fall toward the next section
      let dz = p.z + Math.random() * 0.7; // bias toward the viewer for depth
      const len = Math.hypot(dx, dy, dz) || 1;
      dx /= len;
      dy /= len;
      dz /= len;
      const dist = 0.6 + Math.random() * 3.4; // in sphere radii: a wide burst across the screen
      return { x: dx * dist, y: dy * dist, z: dz * dist };
    });
    let explode = 0; // 0 = whole sphere, 1 = fully scattered
    let heroTop = 0;
    let heroH = 1;
    const measureHero = () => {
      const sec = canvas.closest("section");
      if (!sec) return;
      heroTop = sec.getBoundingClientRect().top + window.scrollY;
      heroH = sec.offsetHeight || 1;
    };
    // The burst plays out across the hero and finishes inside the next section.
    const readExplode = () => {
      if (reduced) return 0;
      const p = Math.min(1, Math.max(0, (window.scrollY - heroTop) / (heroH * (small ? 0.8 : 1.05))));
      return p * p * (3 - 2 * p); // smoothstep: cracks open gently, bursts mid-way, eases out
    };

    // Signals travelling along random edges.
    const signals = Array.from({ length: small ? 0 : 14 }, () => ({
      e: Math.floor(Math.random() * edges.length),
      t: Math.random(),
      speed: 0.25 + Math.random() * 0.45,
    }));

    let w = 0;
    let h = 0;
    let dpr = 1;
    // The canvas may cover only the right part of the hero (so it never sits
    // under the text-column blur). Composition is computed in hero coordinates.
    let heroW = 0;
    let offX = 0;
    let heroLeft = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const host = (canvas.parentElement ?? canvas).getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = rect.width;
      h = rect.height;
      heroW = host.width;
      offX = rect.left - host.left;
      heroLeft = host.left;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      measureHero();
    };
    // Full-screen layer for the burst: lets particles leave the hero and fly over
    // the next section. Fixed, transparent, never interactive, under the header.
    const overlay = document.createElement("canvas");
    overlay.setAttribute("aria-hidden", "true");
    Object.assign(overlay.style, {
      position: "fixed", left: "0", top: "0", width: "100vw", height: "100vh",
      pointerEvents: "none", zIndex: "40", display: "none",
    });
    document.body.appendChild(overlay);
    const octx = overlay.getContext("2d")!;
    let ow = 0;
    let oh = 0;
    let overlayOn = false;
    let heroCanvasDirty = true;
    const sizeOverlay = () => {
      ow = window.innerWidth;
      oh = window.innerHeight;
      overlay.width = Math.round(ow * dpr);
      overlay.height = Math.round(oh * dpr);
      octx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    sizeOverlay();
    explode = readExplode();

    // Pointer parallax (desktop only), eased.
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    let rotY = 0.6;
    const tiltX = -0.32;
    const n = pts.length;
    // Preallocated projection buffers (no per-frame allocations).
    const px = new Float32Array(n);
    const py = new Float32Array(n);
    const pz = new Float32Array(n);
    const ps = new Float32Array(n);

    // Depth buckets: draw all edges/nodes of similar depth in a single path,
    // so a frame costs ~a dozen canvas calls instead of ~900.
    const NB = 8;
    const edgeStyle = Array.from({ length: NB }, (_, b) => {
      const depth = -1 + ((b + 0.5) / NB) * 2;
      const alpha = 0.04 + Math.max(0, depth + 0.4) * 0.26;
      return `rgba(${GREEN[0]},${GREEN[1]},${GREEN[2]},${alpha.toFixed(3)})`;
    });
    const nodeStyle = Array.from({ length: NB }, (_, b) => {
      const front = (b + 0.5) / NB;
      const rgb = front > 0.55 ? "220,250,232" : `${GREEN[0]},${GREEN[1]},${GREEN[2]}`;
      return `rgba(${rgb},${(0.15 + front * 0.75).toFixed(3)})`;
    });
    const bucketOf = (z: number) => Math.min(NB - 1, Math.max(0, Math.floor(((z + 1) / 2) * NB)));
    const edgeBucket = new Uint8Array(edges.length);
    const nodeBucket = new Uint8Array(n);

    // Signal glow, rendered once.
    const glowSprite = document.createElement("canvas");
    glowSprite.width = glowSprite.height = 28;
    {
      const g = glowSprite.getContext("2d")!;
      const grad = g.createRadialGradient(14, 14, 0, 14, 14, 14);
      grad.addColorStop(0, "rgba(190,255,215,0.95)");
      grad.addColorStop(1, "rgba(34,197,94,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 28, 28);
    }
    const menuEl = document.getElementById("site-menu") as (HTMLElement & { inert: boolean }) | null;

    const draw = (dt: number) => {
      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;
      const E = explode;

      // Composition: focal point weighted right on desktop, top-right on mobile.
      // Tablet widths shift the core further right so it clears the text column.
      const fx = small ? 0.74 : heroW < 1000 ? 0.77 : 0.71;
      const R = small ? Math.min(heroW, h) * 0.34 : Math.min(h * 0.33, heroW * (heroW < 1000 ? 0.19 : 0.2));
      const persp = 3.2;
      const baseY = small ? h * 0.24 : h * 0.5 + pointer.y * 10;
      const px0 = small ? 0 : pointer.x * 14;

      // At rest the sphere lives in the hero canvas. Once it starts to break apart
      // it moves to the full-screen layer (same position, so the hand-off is seamless).
      let c: CanvasRenderingContext2D;
      let cx: number;
      let cy: number;
      if (E >= 0.999) {
        // Fully dissolved: nothing left to draw, so take both layers out of play.
        if (heroCanvasDirty) {
          ctx.clearRect(0, 0, w, h);
          heroCanvasDirty = false;
        }
        if (overlayOn) {
          octx.clearRect(0, 0, ow, oh);
          overlay.style.display = "none";
          overlayOn = false;
        }
        return;
      }
      if (E > 0.004) {
        if (heroCanvasDirty) {
          ctx.clearRect(0, 0, w, h);
          heroCanvasDirty = false;
        }
        if (!overlayOn) {
          overlay.style.display = "block";
          overlayOn = true;
        }
        octx.clearRect(0, 0, ow, oh);
        c = octx;
        const scrolled = Math.max(0, window.scrollY - heroTop);
        cx = heroLeft + heroW * fx + px0;
        // The debris cloud lags behind the page, so it drifts into the next section.
        cy = heroTop - window.scrollY + baseY + scrolled * 0.55 * E;
      } else {
        if (overlayOn) {
          octx.clearRect(0, 0, ow, oh);
          overlay.style.display = "none";
          overlayOn = false;
        }
        ctx.clearRect(0, 0, w, h);
        heroCanvasDirty = true;
        c = ctx;
        cx = heroW * fx - offX + px0;
        cy = baseY;
      }
      // Spin picks up as the network breaks apart.
      rotY += dt * (0.06 + E * 0.45);
      const ry = rotY + pointer.x * 0.12;
      const rx = tiltX + pointer.y * 0.08;
      const cY = Math.cos(ry), sY = Math.sin(ry), cX = Math.cos(rx), sX = Math.sin(rx);

      for (let i = 0; i < n; i++) {
        const p = pts[i];
        const d = scatter[i];
        const qx = p.x + d.x * E;
        const qy = p.y + d.y * E;
        const qz = p.z + d.z * E;
        const x1 = qx * cY + qz * sY;
        const z1 = -qx * sY + qz * cY;
        const y2 = qy * cX - z1 * sX;
        // Clamp depth so nodes flying at the camera grow large without blowing up.
        const z2 = Math.min(qy * sX + z1 * cX, persp - 1.5);
        const s = persp / (persp - z2);
        px[i] = cx + x1 * R * s;
        py[i] = cy + y2 * R * s;
        pz[i] = z2;
        ps[i] = s;
        nodeBucket[i] = bucketOf(z2);
      }

      // Connections: brighter at the front, fading towards the back; they
      // stretch and dissolve as the network scatters.
      for (let e = 0; e < edges.length; e++) edgeBucket[e] = bucketOf((pz[edges[e][0]] + pz[edges[e][1]]) / 2);
      c.lineWidth = 1;
      // Connections stretch visibly before they dissolve. On phones the debris falls
      // over the headline, so it is drawn lighter there.
      const soft = small ? 0.6 : 1;
      c.globalAlpha = (1 - E) ** 1.2 * (E > 0 ? soft : 1);
      if (c.globalAlpha > 0.01) for (let b = 0; b < NB; b++) {
        c.beginPath();
        for (let e = 0; e < edges.length; e++) {
          if (edgeBucket[e] !== b) continue;
          const [a, z] = edges[e];
          c.moveTo(px[a], py[a]);
          c.lineTo(px[z], py[z]);
        }
        c.strokeStyle = edgeStyle[b];
        c.stroke();
      }

      // Shock wave: two green rings race outward while the core flashes once.
      if (E > 0 && E < 0.75) {
        const k = Math.sin(Math.min(1, E / 0.7) * Math.PI); // rises then falls
        c.globalAlpha = 1;
        for (const [scale, width, alpha] of [[1, 1.5, 0.55], [0.72, 6, 0.12]] as const) {
          c.beginPath();
          c.arc(cx, cy, R * (1 + E * 7 * scale), 0, Math.PI * 2);
          c.lineWidth = width;
          c.strokeStyle = `rgba(${GREEN[0]},${GREEN[1]},${GREEN[2]},${(alpha * k).toFixed(3)})`;
          c.stroke();
        }
        c.lineWidth = 1;
        const flash = Math.max(0, 1 - E / 0.3);
        if (flash > 0) {
          c.globalAlpha = flash * 0.5;
          c.drawImage(glowSprite, cx - R * 0.9, cy - R * 0.9, R * 1.8, R * 1.8);
        }
      }

      // Nodes: swell as they fly, then fade out at the very end.
      // Debris is softer than the intact sphere so it never competes with the content it drifts over.
      c.globalAlpha = (1 - Math.max(0, E - 0.6) / 0.4) * (1 - E * 0.4) * (E > 0 ? soft : 1);
      const grow = 1 + E * 1.6;
      for (let b = 0; b < NB; b++) {
        c.beginPath();
        for (let i = 0; i < n; i++) {
          if (nodeBucket[i] !== b || i === coralNode) continue;
          const r = Math.min(small ? 4.5 : 6.5, (0.6 + ((Math.max(-1, Math.min(1, pz[i])) + 1) / 2) * 1.7) * ps[i] * grow);
          c.moveTo(px[i] + r, py[i]);
          c.arc(px[i], py[i], r, 0, Math.PI * 2);
        }
        c.fillStyle = nodeStyle[b];
        c.fill();
      }

      // One coral node: the anomaly the system has spotted (tiny, by design).
      // As the network breaks apart, its alert ring swells — the one tiny coral moment.
      {
        const i = coralNode;
        const front = Math.min(1, (pz[i] + 1) / 2);
        c.fillStyle = `rgba(${CORAL[0]},${CORAL[1]},${CORAL[2]},${(0.35 + front * 0.65).toFixed(2)})`;
        c.beginPath();
        c.arc(px[i], py[i], 2.6 * ps[i] * grow, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = `rgba(${CORAL[0]},${CORAL[1]},${CORAL[2]},${((0.15 + front * 0.35) * (1 - E * 0.5)).toFixed(2)})`;
        c.beginPath();
        c.arc(px[i], py[i], 8 * ps[i] * (1 + E * 3), 0, Math.PI * 2);
        c.stroke();
      }

      // Signals stop travelling once the connections are gone.
      c.globalAlpha = Math.max(0, 1 - E * 4);
      if (c.globalAlpha > 0.01) for (const sig of signals) {
        sig.t += dt * sig.speed;
        if (sig.t > 1) {
          sig.t = 0;
          sig.e = Math.floor(Math.random() * edges.length);
        }
        const [a, b] = edges[sig.e];
        const z = pz[a] + (pz[b] - pz[a]) * sig.t;
        if (z < -0.2) continue;
        const x = px[a] + (px[b] - px[a]) * sig.t;
        const y = py[a] + (py[b] - py[a]) * sig.t;
        c.drawImage(glowSprite, x - 7, y - 7, 14, 14);
      }
      c.globalAlpha = 1;
    };

    // The rotation is slow, so ~30 fps is visually identical and halves the cost.
    const FRAME_MS = 1000 / 30;
    let raf = 0;
    let last = performance.now();
    let running = false;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < FRAME_MS - 1) return;
      // Skip work entirely while the full-screen menu covers the hero.
      if (menuEl && !menuEl.inert) {
        last = now;
        return;
      }
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      explode = readExplode();
      draw(dt);
    };
    const start = () => {
      if (running || still) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    draw(0);
    canvas.style.opacity = "1";

    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    io.observe(canvas);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    const onResize = () => {
      resize();
      sizeOverlay();
      explode = readExplode();
      if (!running) draw(0);
    };
    window.addEventListener("resize", onResize);
    if (!still) window.addEventListener("pointermove", onPointer, { passive: true });

    // Whenever the animation loop is not running (phones, or desktop once the hero
    // has scrolled out of view), scrolling drives the burst frame by frame.
    let scrollRaf = 0;
    const onScroll = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        if (running) return; // the loop is already drawing every frame
        const next = readExplode();
        if (Math.abs(next - explode) < 0.002) return;
        explode = next;
        draw(0);
      });
    };
    if (!reduced) window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      overlay.remove();
      stop();
      io.disconnect();
      cancelAnimationFrame(scrollRaf);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none opacity-0 transition-opacity duration-[1200ms] ${className}`}
    />
  );
}
