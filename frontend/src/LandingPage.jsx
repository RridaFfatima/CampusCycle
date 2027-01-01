
import { useEffect, useRef } from "react";
import "./LandingPage.css";

export default function LandingPage({ onEnter, theme, setTheme }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    let width = 0;
    let height = 0;
    let animationFrame;
    let particles = [];
    let stars = [];
    let time = 0;

    const mouse = { x: -1000, y: -1000, active: false };

    const addLine = (points, a, b, count = 30) => {
      for (let i = 0; i <= count; i++) {
        const t = i / count;

        points.push({
          x: a.x + (b.x - a.x) * t,
          y: a.y + (b.y - a.y) * t,
          z: (a.z || 0) + ((b.z || 0) - (a.z || 0)) * t
        });
      }
    };

    const addCircle = (points, cx, cy, radius, count = 200, z = 0) => {
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;

        points.push({
          x: cx + Math.cos(angle) * radius,
          y: cy + Math.sin(angle) * radius,
          z
        });
      }
    };

    const addArc = (points, cx, cy, radius, start, end, count = 100) => {
      for (let i = 0; i <= count; i++) {
        const angle = start + (end - start) * (i / count);

        points.push({
          x: cx + Math.cos(angle) * radius,
          y: cy + Math.sin(angle) * radius,
          z: 0
        });
      }
    };

    const createBicycle = () => {
      const points = [];

      const rear = { x: -220, y: 75, z: 0 };
      const front = { x: 220, y: 75, z: 0 };
      const crank = { x: -25, y: 75, z: 0 };
      const seat = { x: -100, y: -105, z: 0 };
      const head = { x: 105, y: -95, z: 0 };

      const radius = 126;

      // Wheels, rims and spokes
      [rear, front].forEach((wheel) => {
        addCircle(points, wheel.x, wheel.y, radius, 360);
        addCircle(points, wheel.x, wheel.y, radius - 5, 300);
        addCircle(points, wheel.x, wheel.y, radius - 10, 260);

        for (let i = 0; i < 40; i++) {
          const angle = (i / 40) * Math.PI * 2;

          addLine(
            points,
            wheel,
            {
              x: wheel.x + Math.cos(angle) * (radius - 8),
              y: wheel.y + Math.sin(angle) * (radius - 8),
              z: 0
            },
            12
          );
        }

        addCircle(points, wheel.x, wheel.y, 13, 45);
        addCircle(points, wheel.x, wheel.y, 8, 35);
        addCircle(points, wheel.x, wheel.y, 4, 24);
      });

      // Bicycle frame
      addLine(points, rear, seat, 90);
      addLine(points, seat, crank, 75);
      addLine(points, crank, rear, 75);
      addLine(points, seat, head, 100);
      addLine(points, head, crank, 90);
      addLine(points, head, front, 90);

      // Frame highlight
      addLine(
        points,
        { x: -96, y: -101, z: 2 },
        { x: 101, y: -91, z: 2 },
        85
      );

      // Seat post and saddle
      addLine(points, seat, { x: -112, y: -145, z: 0 }, 25);

      addLine(
        points,
        { x: -145, y: -149, z: 0 },
        { x: -76, y: -149, z: 0 },
        40
      );

      addLine(
        points,
        { x: -145, y: -149, z: 0 },
        { x: -135, y: -140, z: 0 },
        10
      );

      // Handlebars
      addLine(points, head, { x: 115, y: -145, z: 0 }, 25);

      addLine(
        points,
        { x: 77, y: -145, z: 0 },
        { x: 158, y: -145, z: 0 },
        35
      );

      addLine(
        points,
        { x: 77, y: -145, z: 0 },
        { x: 70, y: -133, z: 0 },
        12
      );

      addLine(
        points,
        { x: 158, y: -145, z: 0 },
        { x: 165, y: -133, z: 0 },
        12
      );

      // Front fork
      addLine(points, head, front, 70);

      addLine(
        points,
        { x: 105, y: -95, z: 3 },
        { x: 215, y: 75, z: 3 },
        70
      );

      // Chain
      addLine(
        points,
        { x: -220, y: 75, z: -3 },
        { x: -25, y: 75, z: -3 },
        70
      );

      // Crank and gears
      addCircle(points, crank.x, crank.y, 31, 100);
      addCircle(points, crank.x, crank.y, 26, 80);

      addLine(points, crank, { x: 12, y: 105, z: 0 }, 20);

      addLine(
        points,
        { x: -3, y: 105, z: 0 },
        { x: 30, y: 105, z: 0 },
        20
      );

      addLine(points, crank, { x: -52, y: 47, z: 0 }, 20);

      addLine(
        points,
        { x: -67, y: 47, z: 0 },
        { x: -38, y: 47, z: 0 },
        20
      );

      // Mudguards
      addArc(points, rear.x, rear.y, 140, Math.PI, Math.PI * 2, 150);
      addArc(points, front.x, front.y, 140, Math.PI, Math.PI * 2, 150);

      // Mudguard supports
      addLine(
        points,
        { x: -345, y: 75, z: 0 },
        { x: -325, y: 0, z: 0 },
        18
      );

      addLine(
        points,
        { x: 345, y: 75, z: 0 },
        { x: 325, y: 0, z: 0 },
        18
      );

      // Front basket
      const basket = [
        { x: 145, y: -160, z: 0 },
        { x: 225, y: -160, z: 0 },
        { x: 245, y: -92, z: 0 },
        { x: 155, y: -92, z: 0 }
      ];

      for (let i = 0; i < basket.length; i++) {
        addLine(
          points,
          basket[i],
          basket[(i + 1) % basket.length],
          25
        );
      }

      // Basket weave
      for (let i = 1; i < 7; i++) {
        const x = 145 + i * 13;

        addLine(
          points,
          { x, y: -158, z: 0 },
          { x: x + 15, y: -95, z: 0 },
          15
        );
      }

      for (let i = 1; i < 4; i++) {
        const y = -160 + i * 17;

        addLine(
          points,
          { x: 145, y, z: 0 },
          { x: 235, y: y + 5, z: 0 },
          20
        );
      }

      // Bicycle light
      addCircle(points, 165, -174, 6, 35);

      addLine(
        points,
        { x: 155, y: -174, z: 0 },
        { x: 175, y: -174, z: 0 },
        10
      );

      // Delicate particles around the bicycle
      const original = [...points];

      original.forEach((p) => {
        if (Math.random() > 0.48) {
          points.push({
            x: p.x + (Math.random() - 0.5) * 5,
            y: p.y + (Math.random() - 0.5) * 5,
            z: (p.z || 0) + (Math.random() - 0.5) * 8
          });
        }
      });

      return points;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      width = rect.width;
      height = rect.height;

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targets = createBicycle();

      particles = targets.map((p) => {
        const angle = Math.random() * Math.PI * 2;

        const distance =
          100 +
          Math.pow(Math.random(), 0.7) *
          Math.max(width, height) * 0.65;

        const centerX = width / 2;
        const centerY = height * 0.54;

        return {
          tx: p.x,
          ty: p.y,
          tz: p.z || 0,

          x: centerX + Math.cos(angle) * distance,
          y: centerY + Math.sin(angle) * distance,

          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,

          size: Math.random() * 1.5 + 0.35,
          phase: Math.random() * Math.PI * 2,
          sparkle: Math.random(),
          delay: Math.random() * 1.5
        };
      });

      stars = Array.from({ length: 120 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 1.1 + 0.2,
        phase: Math.random() * Math.PI * 2
      }));
    };

    const pointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();

      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    };

    const pointerLeave = () => {
      mouse.active = false;
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Read the theme color from the actual landing page
      const accent =
        getComputedStyle(canvas.closest(".landing-page"))
          .getPropertyValue("--accent")
          .trim() || "#a9bbdd";

      const scale = Math.min(width / 780, height / 480, 1.05);

      const centerX = width / 2;
      const centerY = height * 0.54;

      // Atmospheric background glow
      const halo = ctx.createRadialGradient(
        centerX,
        centerY,
        10,
        centerX,
        centerY,
        Math.min(width, height) * 0.48
      );

      halo.addColorStop(0, accent);
      halo.addColorStop(0.6, accent);
      halo.addColorStop(1, "rgba(0,0,0,0)");

      ctx.fillStyle = halo;
      ctx.globalAlpha = 0.075;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;

      // Distant stars
      stars.forEach((s) => {
        const twinkle =
          0.15 + (Math.sin(time * 0.025 + s.phase) + 1) * 0.2;

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.globalAlpha = twinkle;
        ctx.fill();
      });

      ctx.globalAlpha = 1;

      const rotation = Math.sin(time * 0.004) * 0.055;
      const projected = [];

      particles.forEach((p) => {
        const rotatedX =
          p.tx * Math.cos(rotation) -
          p.tz * Math.sin(rotation);

        const rotatedZ =
          p.tx * Math.sin(rotation) +
          p.tz * Math.cos(rotation);

        const perspective = 850 / (850 + rotatedZ);

        const targetX = centerX + rotatedX * scale * perspective;
        const targetY = centerY + p.ty * scale * perspective;

        let ax = (targetX - p.x) * 0.009;
        let ay = (targetY - p.y) * 0.009;

        // Cursor scattering
        if (mouse.active) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;

          const distance = Math.sqrt(dx * dx + dy * dy);
          const radius = 190;

          if (distance < radius && distance > 0) {
            const falloff = 1 - distance / radius;
            const variation = 0.75 + p.sparkle * 0.8;

            const force =
              Math.pow(falloff, 2) * 2.8 * variation;

            ax += (dx / distance) * force;
            ay += (dy / distance) * force;

            const swirl = falloff * 0.65;

            ax += (-dy / distance) * swirl;
            ay += (dx / distance) * swirl;

            ax += Math.sin(p.phase + time * 0.08) *
              falloff * 0.35;

            ay += Math.cos(p.phase + time * 0.08) *
              falloff * 0.35;
          }
        }

        // Gentle ambient motion
        ax += Math.sin(time * 0.012 + p.phase) * 0.004;
        ay += Math.cos(time * 0.012 + p.phase) * 0.004;

        // Velocity and damping
        p.vx = (p.vx + ax) * 0.94;
        p.vy = (p.vy + ay) * 0.94;

        p.x += p.vx;
        p.y += p.vy;

        projected.push({
          x: p.x,
          y: p.y,
          p,
          depth: rotatedZ
        });
      });

      // Draw particles in depth order
      projected.sort((a, b) => a.depth - b.depth);

      projected.forEach(({ x, y, p }) => {
        const twinkle =
          0.55 + (Math.sin(time * 0.04 + p.phase) + 1) * 0.22;

        const size = p.size * twinkle;

        // Subtle particle aura
        ctx.beginPath();
        ctx.arc(x, y, size * 3, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.075 * twinkle;
        ctx.fill();

        // Main particle
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);

        ctx.fillStyle =
          p.sparkle > 0.82 ? "#ffffff" : accent;

        ctx.globalAlpha = 0.35 + twinkle * 0.42;
        ctx.fill();

        // Occasional tiny sparkle
        if (p.sparkle > 0.985 && twinkle > 0.85) {
          ctx.beginPath();
          ctx.arc(x, y, size * 3.5, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.globalAlpha = 0.24;
          ctx.fill();
        }
      });

      ctx.globalAlpha = 1;

      time++;
      animationFrame = requestAnimationFrame(draw);
    };

    resize();
    draw();

    canvas.addEventListener("pointermove", pointerMove);
    canvas.addEventListener("pointerleave", pointerLeave);
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animationFrame);

      canvas.removeEventListener("pointermove", pointerMove);
      canvas.removeEventListener("pointerleave", pointerLeave);
      window.removeEventListener("resize", resize);
    };
  }, [theme]);

  const themes = [
    { id: "lunar-blue", label: "Lunar" },
    { id: "midnight-burgundy", label: "Burgundy" },
    { id: "forest-green", label: "Forest" },
    { id: "chocolate-brown", label: "Earth" }
  ];

  return (
    <main className={`landing-page theme-${theme || "lunar-blue"}`}>
      <div className="landing-grain" />

      <header className="landing-header">
        <div className="landing-brand">
          C<span>C</span>
        </div>

        <div className="landing-themes">
          {themes.map((item) => (
            <button
              key={item.id}
              className={theme === item.id ? "active" : ""}
              onClick={() => setTheme(item.id)}
              aria-label={`Use ${item.label} theme`}
              title={item.label}
            />
          ))}
        </div>

        <span className="landing-edition">
          MOBILITY INTELLIGENCE / 2027
        </span>
      </header>

      <section className="landing-hero">
        <div className="landing-overline">
          <span /> A NEW PERSPECTIVE ON URBAN MOBILITY
        </div>

        <h1>
          CAMPUS<span>CYCLE</span>
        </h1>

        <p className="landing-tagline">
          Understand the rhythm of urban mobility.
        </p>

        <div className="bicycle-stage">
          <canvas ref={canvasRef} />
        </div>

        <button className="landing-cta" onClick={onEnter}>
          Enter CampusCycle <span className="cta-arrow">↗</span>
        </button>

        <p className="landing-footnote">
          DATA-DRIVEN INSIGHTS · BICYCLE SHARING · DEMAND INTELLIGENCE
        </p>
      </section>

      <footer className="landing-footer">
        <span>01 — OBSERVE</span>
        <span>02 — UNDERSTAND</span>
        <span>03 — PREDICT</span>
      </footer>
    </main>
  );
}
