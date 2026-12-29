import { memo, type CSSProperties } from 'react';
import { scaled, u } from '@/lib/scaled';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  radius?: number;
  line?: string;
  fill?: string;
  turn?: number;
}
export interface Tag {
  x: number;
  y: number;
  text: string;
  /** With a width the text can be centred, and can run over several lines when `wrap` is on. */
  w?: number;
  size?: number;
  weight?: number;
  color?: string;
  align?: CSSProperties['textAlign'];
  wrap?: boolean;
  leading?: number;
  /** Not read aloud, such as the letters under a chart. */
  quiet?: boolean;
}
export interface SceneData {
  boxes: Box[];
  tags: Tag[];
}

export const SOFT = { weight: 400, color: 'var(--sub)' };
export const HOT = { color: 'var(--hottext)' };

/** Boxes and words at fixed places. The dots are painted on top of them. */
export const Scene = memo(function Scene({ boxes, tags }: SceneData) {
  return (
    <>
      {boxes.map((b, k) => (
        <div
          key={`b${k}`}
          className="box"
          style={{
            ...scaled({ left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: b.radius ?? 14 }),
            borderColor: b.line,
            background: b.fill,
            transform: b.turn ? `rotate(${b.turn}deg)` : undefined,
          }}
        />
      ))}
      {tags.map((g, k) => (
        <span
          key={`t${k}`}
          className="tag"
          aria-hidden={g.quiet || undefined}
          style={{
            left: u(g.x),
            top: u(g.y),
            width: g.w === undefined ? undefined : u(g.w),
            fontSize: g.size ? u(g.size) : undefined,
            fontWeight: g.weight,
            color: g.color,
            textAlign: g.align,
            whiteSpace: g.wrap ? 'normal' : undefined,
            lineHeight: g.leading,
          }}
        >
          {g.text}
        </span>
      ))}
    </>
  );
});
