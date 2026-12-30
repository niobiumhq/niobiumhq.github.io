import { type Ref, useEffect, useImperativeHandle, useRef } from "react";
import { useReducedMotionConfig } from "motion/react";
import { bands, tint } from "../lib/film";
import { type Plate as Metal, plate } from "../lib/plate";
import "./Plate.css";

/** Layers on niobium for the project's nine steps so far. Every step makes the film thicker, and that alone makes the colour. */
export const PROJECT = [20, 29, 36, 42, 50, 60, 104, 118, 130];
/** The next ones, for what the visitor does. */
export const NEXT = [142, 156, 176];

const BARE = tint(0);

/** A plate of niobium with a band for each layer. 0 is bare metal. Without WebGL the bands stay plain colours. */
export function Plate({ layers, still, handle, className = "" }: { layers: number[]; still?: boolean; handle?: Ref<Pick<Metal, "set">>; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const metal = useRef<Metal | null>(null);
  const calm = useReducedMotionConfig();
  const first = useRef(layers);
  first.current = layers;
  useEffect(() => {
    const m = (metal.current = plate(canvas.current!, !!calm));
    canvas.current!.parentElement!.dataset.drawn = String(!!m);
    m?.set(first.current);
    return () => m?.free();
  }, [calm]);
  const key = layers.join();
  useEffect(() => {
    metal.current?.set(key.split(",").map(Number), still || undefined);
  }, [key, still]);
  useImperativeHandle(handle, () => ({ set: (l, s) => metal.current?.set(l, s) }), []);
  return (
    <div className={`plate ${className}`} style={{ "--bands": bands(layers), "--bare": BARE } as React.CSSProperties} aria-hidden>
      <canvas ref={canvas} />
    </div>
  );
}
