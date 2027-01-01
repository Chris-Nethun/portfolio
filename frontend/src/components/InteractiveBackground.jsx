import React, { useEffect, useRef } from 'react';

const InteractiveBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationFrameId;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const mouse = {
      x: width * 0.5,
      y: height * 0.4,
      targetX: width * 0.5,
      targetY: height * 0.4,
      active: false,
      speed: 0,
      prevX: width * 0.5,
      prevY: height * 0.4,
    };

    const ripples = [];
    let particles = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(Math.max(Math.floor((width * height) / 17000), 42), 95);
      particles = Array.from({ length: count }, (_, i) => {
        const isCyan = i % 3 !== 0;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.55,
          vy: (Math.random() - 0.5) * 0.55,
          baseRadius: Math.random() * 1.8 + 1.1,
          color: isCyan ? '100, 255, 218' : '79, 195, 247',
          pulseOffset: Math.random() * Math.PI * 2,
        };
      });
    };

    const handleMouseMove = (e) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
      mouse.active = true;
    };

    const handleMouseLeave = () => {
      mouse.active = false;
    };

    const handleMouseDown = (e) => {
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 6,
        maxRadius: 190,
        alpha: 0.55,
      });

      // Radial impulse push on nearby nodes
      for (const p of particles) {
        const dx = p.x - e.clientX;
        const dy = p.y - e.clientY;
        const dist = Math.hypot(dx, dy);
        if (dist > 1 && dist < 210) {
          const force = ((210 - dist) / 210) * 3.2;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }
      }
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('mousedown', handleMouseDown, { passive: true });

    let time = 0;

    const draw = () => {
      time += 0.015;
      ctx.clearRect(0, 0, width, height);

      // Smoothly interpolate spotlight cursor position
      mouse.x += (mouse.targetX - mouse.x) * 0.14;
      mouse.y += (mouse.targetY - mouse.y) * 0.14;

      const moveDx = mouse.x - mouse.prevX;
      const moveDy = mouse.y - mouse.prevY;
      mouse.speed = Math.min(Math.hypot(moveDx, moveDy), 35);
      mouse.prevX = mouse.x;
      mouse.prevY = mouse.y;

      // Dynamic cursor aurora glow
      if (mouse.active) {
        const glowRadius = 280 + mouse.speed * 4;
        const grad = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, glowRadius);
        grad.addColorStop(0, 'rgba(100, 255, 218, 0.13)');
        grad.addColorStop(0.45, 'rgba(79, 195, 247, 0.06)');
        grad.addColorStop(1, 'rgba(10, 25, 47, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Click ripple waves
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += 4.5;
        r.alpha *= 0.94;
        if (r.radius >= r.maxRadius || r.alpha < 0.015) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(100, 255, 218, ${r.alpha})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      const interactionRadius = 185;
      const linkDistance = 125;

      // Update and render particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!prefersReducedMotion) {
          if (mouse.active) {
            const dx = mouse.x - p.x;
            const dy = mouse.y - p.y;
            const dist = Math.hypot(dx, dy);

            if (dist > 0 && dist < interactionRadius) {
              const strength = (interactionRadius - dist) / interactionRadius;
              // Gentle orbital swirl + subtle magnetic pull when mid-range, soft repel right at core
              if (dist < 48) {
                p.vx -= (dx / dist) * strength * 0.45;
                p.vy -= (dy / dist) * strength * 0.45;
              } else {
                p.vx += (dx / dist) * strength * 0.09 - (dy / dist) * strength * 0.06;
                p.vy += (dy / dist) * strength * 0.09 + (dx / dist) * strength * 0.06;
              }
            }
          }

          // Gentle velocity damping back to ambient drift
          p.vx *= 0.985;
          p.vy *= 0.985;

          const speed = Math.hypot(p.vx, p.vy);
          if (speed < 0.22) {
            p.vx += (Math.random() - 0.5) * 0.04;
            p.vy += (Math.random() - 0.5) * 0.04;
          } else if (speed > 3.6) {
            p.vx = (p.vx / speed) * 3.6;
            p.vy = (p.vy / speed) * 3.6;
          }

          p.x += p.vx;
          p.y += p.vy;

          if (p.x < -15) p.x = width + 15;
          if (p.x > width + 15) p.x = -15;
          if (p.y < -15) p.y = height + 15;
          if (p.y > height + 15) p.y = -15;
        }

        // Distance to cursor for reactive highlight
        let cursorBoost = 0;
        if (mouse.active) {
          const distToMouse = Math.hypot(mouse.x - p.x, mouse.y - p.y);
          if (distToMouse < interactionRadius) {
            cursorBoost = 1 - distToMouse / interactionRadius;
            // Draw neural connection line from cursor to nearby nodes
            ctx.strokeStyle = `rgba(${p.color}, ${cursorBoost * 0.42})`;
            ctx.lineWidth = 0.8 + cursorBoost * 0.8;
            ctx.beginPath();
            ctx.moveTo(mouse.x, mouse.y);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
          }
        }

        // Draw particle-to-particle constellation links
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDistance) {
            const baseOpacity = (1 - dist / linkDistance) * 0.16;
            const reactiveOpacity = baseOpacity + cursorBoost * 0.22;
            ctx.strokeStyle = `rgba(100, 255, 218, ${Math.min(reactiveOpacity, 0.48)})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        // Draw node dot
        const pulse = Math.sin(time * 2 + p.pulseOffset) * 0.35;
        const radius = p.baseRadius + pulse + cursorBoost * 2.1;
        const alpha = Math.min(0.32 + cursorBoost * 0.65, 0.95);

        ctx.fillStyle = `rgba(${p.color}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(radius, 0.8), 0, Math.PI * 2);
        ctx.fill();

        if (cursorBoost > 0.35) {
          ctx.fillStyle = `rgba(${p.color}, ${cursorBoost * 0.2})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius * 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animationFrameId = window.requestAnimationFrame(draw);
    };

    animationFrameId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('mousedown', handleMouseDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    />
  );
};

export default InteractiveBackground;
