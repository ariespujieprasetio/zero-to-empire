import { useEffect, useRef, type PointerEvent } from "react";

export function Joystick({
  onChange,
}: {
  onChange: (position: { x: number; y: number }) => void;
}) {
  const base = useRef<HTMLDivElement>(null);
  const pointer = useRef<number | null>(null);
  useEffect(() => {
    const reset = () => {
      pointer.current = null;
      base.current?.style.setProperty("--stick-x", "0px");
      base.current?.style.setProperty("--stick-y", "0px");
      onChange({ x: 0, y: 0 });
    };
    const hidden = () => {
      if (document.hidden) reset();
    };
    window.addEventListener("blur", reset);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      window.removeEventListener("blur", reset);
      document.removeEventListener("visibilitychange", hidden);
      reset();
    };
  }, [onChange]);
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.max(
      -1,
      Math.min(1, (event.clientX - bounds.left - bounds.width / 2) / 40),
    );
    const y = Math.max(
      -1,
      Math.min(1, (event.clientY - bounds.top - bounds.height / 2) / 40),
    );
    const length = Math.max(1, Math.hypot(x, y));
    // Keep the original input response; only constrain the visible thumb to its base.
    event.currentTarget.style.setProperty(
      "--stick-x",
      `${(x / length) * 32}px`,
    );
    event.currentTarget.style.setProperty(
      "--stick-y",
      `${(y / length) * 32}px`,
    );
    onChange({ x, y });
  };
  const release = (event: PointerEvent<HTMLDivElement>) => {
    if (pointer.current !== event.pointerId) return;
    pointer.current = null;
    event.currentTarget.style.setProperty("--stick-x", "0px");
    event.currentTarget.style.setProperty("--stick-y", "0px");
    onChange({ x: 0, y: 0 });
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
  };
  return (
    <div
      ref={base}
      className="joystick"
      aria-label="Joystick"
      onPointerDown={(event) => {
        if (pointer.current !== null) return;
        pointer.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
        move(event);
      }}
      onPointerMove={(event) => {
        if (pointer.current === event.pointerId) move(event);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
    >
      <span />
    </div>
  );
}
