"use client";

import { imageRoot } from "./assets";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";

const pieces = [
  { id: "chair", alt: "Кресло из ореха с плетёной спинкой" },
  { id: "boucle", alt: "Кресло из светлого букле" },
  { id: "chest", alt: "Комод из ореха" },
];
const sizes =
  "(max-width:560px) 62vw, (max-width:740px) 49vw, (max-width:1100px) 33vw, (max-width:1690px) 30vw, 510px";
const delay = 5500;

export default function Showcase({ blocked }: { blocked: boolean }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const [hidden, setHidden] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const origin = useRef<number | null>(null);
  const lastChange = useRef(0);
  const swiped = useRef(false);
  const running = !paused && !hovered && inView && !blocked && !hidden;

  useEffect(() => {
    const pref = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      let choice = null;
      try {
        choice = localStorage.getItem("forma.gallery");
      } catch {}
      const stop = choice === "off" || (!choice && pref.matches);
      setPaused(stop);
      document.documentElement.classList.toggle("motion-on", !stop && pref.matches);
    };
    const visibility = () => setHidden(document.hidden);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio > 0.25), {
      threshold: [0, 0.25],
    });
    observer.observe(root.current!);
    pref.addEventListener("change", update);
    document.addEventListener("visibilitychange", visibility);
    update();
    visibility();
    return () => {
      observer.disconnect();
      pref.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      setDirection(1);
      setIndex((i) => (i + 1) % pieces.length);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [running, index]);

  function toggle() {
    try {
      localStorage.setItem("forma.gallery", paused ? "on" : "off");
    } catch {}
    document.documentElement.classList.toggle(
      "motion-on",
      paused && matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    setPaused(!paused);
  }

  function select(i: number, dir: number) {
    if (i === index) return;
    lastChange.current = performance.now();
    setDirection(dir);
    setIndex(i);
  }
  function turn(dir: number) {
    select((index + pieces.length + dir) % pieces.length, dir);
  }
  function reset() {
    const style = root.current!.style;
    style.removeProperty("--offset-x");
    style.removeProperty("--offset-y");
    style.removeProperty("--lean");
    origin.current = null;
  }

  function move(e: PointerEvent<HTMLButtonElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const style = root.current!.style;
    if (drag.current) {
      const dx = e.clientX - drag.current.x;
      style.setProperty("--offset-x", Math.max(-55, Math.min(55, dx * 0.46)) + "px");
      style.setProperty("--lean", dx * 0.021 + "deg");
      return;
    }
    if (e.pointerType !== "mouse") return;
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    style.setProperty("--offset-x", x * 24 + "px");
    style.setProperty("--offset-y", y * 18 + "px");
    style.setProperty("--lean", x * 6 + "deg");
    // One deliberate horizontal pass changes the piece. Small movements only tilt it.
    if (origin.current === null) origin.current = x;
    const distance = x - origin.current;
    if (Math.abs(distance) > 0.32 && performance.now() - lastChange.current > 680) {
      turn(distance > 0 ? 1 : -1);
      origin.current = x;
    }
  }
  function release(e: PointerEvent<HTMLButtonElement>) {
    if (drag.current?.id !== e.pointerId) return;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy)) {
      swiped.current = true;
      turn(dx < 0 ? 1 : -1);
    }
    drag.current = null;
    reset();
    if (e.pointerType !== "mouse") setHovered(false);
  }

  return (
    <div
      ref={root}
      className="chair"
      role="region"
      aria-label="Витрина мебели"
      data-direction={direction}
      data-running={running}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          turn(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <button
        className="piece-stage"
        type="button"
        aria-label={pieces[index].alt + ". Показать следующий предмет"}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setHovered(true);
        }}
        onPointerMove={move}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          swiped.current = false;
          drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
          e.currentTarget.setPointerCapture(e.pointerId);
          setHovered(true);
        }}
        onPointerUp={release}
        onPointerCancel={() => {
          drag.current = null;
          setHovered(false);
          reset();
        }}
        onPointerLeave={() => {
          if (!drag.current) {
            setHovered(false);
            reset();
          }
        }}
        onLostPointerCapture={() => {
          if (drag.current) {
            drag.current = null;
            reset();
            setHovered(false);
          }
        }}
        onClick={(e) => {
          if (!swiped.current || e.detail === 0) turn(1);
          swiped.current = false;
        }}
      >
        <span className="piece-motion">
          {pieces.map(({ id, alt }, i) => (
            <img
              key={id}
              draggable="false"
              src={imageRoot + id + ".webp"}
              srcSet={imageRoot + id + "-small.webp 630w, " + imageRoot + id + ".webp 1050w"}
              sizes={sizes}
              fetchPriority={i === 0 ? "high" : "low"}
              alt={alt}
              aria-hidden={i !== index}
              className={i === index ? "piece current" : "piece"}
            />
          ))}
        </span>
      </button>
      <div className="piece-nav">
        <div
          className="samples"
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") setHovered(true);
          }}
          onPointerLeave={() => setHovered(false)}
        >
          {pieces.map(({ id, alt }, i) => (
            <button
              key={id}
              type="button"
              aria-label={alt}
              aria-pressed={i === index}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") select(i, i > index ? 1 : -1);
              }}
              onPointerUp={(e) => {
                if (e.pointerType === "touch" && e.isPrimary) select(i, i > index ? 1 : -1);
              }}
              onClick={() => select(i, i > index ? 1 : -1)}
            >
              <img src={imageRoot + id + "-thumb.webp"} width="72" height="72" alt="" draggable="false" />
            </button>
          ))}
        </div>
        <button
          type="button"
          className="cycle"
          aria-label={paused ? "Включить анимацию витрины" : "Остановить смену мебели"}
          title={paused ? "Включить анимацию витрины" : "Остановить смену мебели"}
          onClick={toggle}
        >
          {running && (
            <svg className="timer" key={index} aria-hidden="true" viewBox="0 0 40 40">
              <circle
                cx="20"
                cy="20"
                r="18"
                pathLength="100"
                style={{ animationDuration: delay + "ms" }}
              />
            </svg>
          )}
          {paused ? <Play /> : <Pause />}
        </button>
      </div>
    </div>
  );
}
