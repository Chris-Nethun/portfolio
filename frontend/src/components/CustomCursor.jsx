import React, { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], label, summary, .cursor-pointer, input[type="submit"], input[type="button"], input[type="checkbox"], input[type="range"]';
const TEXT_INPUT_SELECTOR =
  'input[type="text"], input[type="email"], input[type="password"], input[type="url"], input[type="search"], input[type="number"], textarea, select, [contenteditable="true"]';

const CustomCursor = () => {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || prefersReducedMotion) return;

    setEnabled(true);
    document.body.classList.add('custom-cursor-enabled');

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;
    let hovered = false;
    let pressed = false;
    let onTextInput = false;
    let rafId;

    const applyStates = () => {
      const dot = dotRef.current;
      const ring = ringRef.current;
      if (!dot || !ring) return;

      const opacity = visible && !onTextInput ? '1' : '0';
      dot.style.opacity = opacity;
      ring.style.opacity = opacity;

      dot.dataset.hover = hovered ? 'true' : 'false';
      dot.dataset.pressed = pressed ? 'true' : 'false';
      ring.dataset.hover = hovered ? 'true' : 'false';
      ring.dataset.pressed = pressed ? 'true' : 'false';
    };

    const handleMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!visible) {
        ringX = mouseX;
        ringY = mouseY;
        visible = true;
      }

      const target = e.target;
      if (target && target.closest) {
        onTextInput = Boolean(target.closest(TEXT_INPUT_SELECTOR));
        hovered = !onTextInput && Boolean(target.closest(INTERACTIVE_SELECTOR));
      } else {
        onTextInput = false;
        hovered = false;
      }

      applyStates();
    };

    const handleMouseDown = () => {
      pressed = true;
      applyStates();
    };

    const handleMouseUp = () => {
      pressed = false;
      applyStates();
    };

    const handleMouseLeave = () => {
      visible = false;
      applyStates();
    };

    const animate = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      if (dotRef.current) {
        const dotScale = pressed ? 0.65 : hovered ? 1.45 : 1;
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${dotScale})`;
      }

      if (ringRef.current) {
        const ringScale = pressed ? 0.78 : hovered ? 1.55 : 1;
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${ringScale})`;
      }

      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    window.addEventListener('mouseup', handleMouseUp, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      document.body.classList.remove('custom-cursor-enabled');
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div ref={ringRef} className="custom-cursor-ring" aria-hidden="true">
        <span className="custom-cursor-crosshair" />
      </div>
      <div ref={dotRef} className="custom-cursor-dot" aria-hidden="true" />
    </>
  );
};

export default CustomCursor;
