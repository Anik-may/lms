import React, {createContext, useContext} from 'react';
import {Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/google-fonts/RedHatDisplay';
import {loadFont as loadHand} from '@remotion/google-fonts/Caveat';

export const sans = loadFont('normal', {weights: ['400', '500', '600'], subsets: ['latin']}).fontFamily;
export const hand = loadHand('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
// The product's own palette (lms-master/app/globals.css).
export const c = {primary: '#2d2d2d', accent: '#e6fb2d', soft: '#e3ef7a', ink: '#29303d', surface: '#ecebe8', dark: '#434343', white: '#ffffff'};
export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const ease = (t: number, a: number, b: number, from = 0, to = 1, easing = out) =>
  interpolate(t, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});

const Start = createContext(0);
/** Seconds on the film's own clock, so every timing lines up with cues.json and the music. */
export const useT = () => useContext(Start) + useCurrentFrame() / useVideoConfig().fps;

export const Scene: React.FC<{name: string; from: number; to: number; children: React.ReactNode}> = ({name, from, to, children}) => {
  const {fps} = useVideoConfig();
  return (
    <Sequence name={name} from={Math.round(from * fps)} durationInFrames={Math.round((to - from) * fps)}>
      <Start.Provider value={from}>{children}</Start.Provider>
    </Sequence>
  );
};

export const Star: React.FC<{size: number; color?: string}> = ({size, color = c.accent}) => (
  <svg viewBox="0 0 32 32" width={size} height={size} fill={color} style={{display: 'block'}}>
    <path d="M16 0C17 10 22 15 32 16 22 17 17 22 16 32 15 22 10 17 0 16 10 15 15 10 16 0Z" />
  </svg>
);

/** Words slide up from behind a mask; `mark` gets the product's hand-drawn loop. */
export const Title: React.FC<{text: string; at: number; size?: number; color?: string; mark?: string; align?: 'left' | 'center'; leave?: number}> = ({text, at, size = 84, color = c.ink, mark, align = 'left', leave}) => {
  const t = useT();
  return (
    <div style={{fontFamily: sans, fontWeight: 500, fontSize: size, lineHeight: 1.12, letterSpacing: '-0.025em', color, textAlign: align, textWrap: 'balance', opacity: leave ? ease(t, leave, leave + 0.25, 1, 0) : 1, translate: leave ? `0 ${ease(t, leave, leave + 0.3, 0, -30, Easing.in(Easing.cubic))}px` : undefined}}>
      {text.split(' ').map((w, i) => {
        const y = ease(t, at + i * 0.06, at + i * 0.06 + 0.6, 115, 0);
        return (
          <React.Fragment key={i}>
            <span style={{position: 'relative', display: 'inline-block'}}>
              {w === mark && (
                <svg viewBox="0 0 200 80" preserveAspectRatio="none" fill="none" style={{position: 'absolute', left: '-0.22em', top: '-0.06em', width: 'calc(100% + 0.44em)', height: 'calc(100% + 0.16em)', overflow: 'visible'}}>
                  <path pathLength={1} d="M152 9C112 1 42 4 15 24-6 41 22 72 96 75c70 3 104-17 98-41C188 12 132 5 66 13" stroke={color === c.white ? c.accent : '#c9dc2a'} strokeWidth={5} strokeLinecap="round" vectorEffect="non-scaling-stroke" strokeDasharray={1} strokeDashoffset={ease(t, at + 0.55, at + 1.25, 1, 0, inOut)} opacity={t > at + 0.55 ? 1 : 0} />
                </svg>
              )}
              <span style={{display: 'inline-block', overflow: 'hidden', padding: '0 0.04em 0.16em', margin: '0 -0.04em -0.16em', position: 'relative'}}>
                <span style={{display: 'inline-block', translate: `0 ${y}%`}}>{w}</span>
              </span>
            </span>{' '}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const Sub: React.FC<{children: React.ReactNode; at: number; color?: string; leave?: number; size?: number}> = ({children, at, color = '#4a4945', leave, size = 34}) => {
  const t = useT();
  return <div style={{fontFamily: sans, fontWeight: 500, fontSize: size, lineHeight: 1.35, color, textWrap: 'balance', opacity: ease(t, at, at + 0.5) * (leave ? ease(t, leave, leave + 0.25, 1, 0) : 1), translate: `0 ${ease(t, at, at + 0.6, 24, 0)}px`}}>{children}</div>;
};

export type Shot = {src: string; at: number; cut?: boolean};
/** Camera: [time it arrives, centre x, centre y, zoom] in page pixels (the pages were captured at 1440x900). */
export type Cam = [number, number, number, number];
export type Point = [number, number, number];

const path = (t: number, keys: number[][], i: number, dur: number) => {
  let v = keys[0][i];
  for (let k = 1; k < keys.length; k++) v += (keys[k][i] - keys[k - 1][i]) * ease(t, keys[k][0] - dur, keys[k][0], 0, 1, inOut);
  return v;
};

const Cursor: React.FC<{pts: Point[]; clicks: number[]; zoom: number}> = ({pts, clicks, zoom}) => {
  const t = useT();
  const x = path(t, pts, 1, 0.6);
  const y = path(t, pts, 2, 0.6) - Math.sin(Math.PI * Math.max(0, ...pts.slice(1).map((p) => { const f = ease(t, p[0] - 0.6, p[0], 0, 1, inOut); return f > 0 && f < 1 ? f : 0; }))) * 14;
  const press = Math.max(0, ...clicks.map((k) => (t > k - 0.1 && t < k + 0.18 ? 1 - Math.abs(t - k) / 0.18 : 0)));
  return (
    <div style={{position: 'absolute', left: x, top: y, scale: 1 / zoom}}>
      {clicks.map((k) => t >= k && t < k + 0.5 && (
        <div key={k} style={{position: 'absolute', width: 90, height: 90, left: -45, top: -45, borderRadius: 99, border: `5px solid ${c.accent}`, boxShadow: '0 0 0 1.5px rgba(45,45,45,.35)', scale: ease(t, k, k + 0.5, 0.2, 1), opacity: ease(t, k + 0.1, k + 0.5, 1, 0)}} />
      ))}
      <svg width={46} height={46} viewBox="0 0 24 24" style={{position: 'absolute', left: -6, top: -4, scale: 1 - press * 0.16, transformOrigin: '6px 4px', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,.28))'}}>
        <path d="M4 2.5 20 12l-7.2 1.7L9 20.5Z" fill="#1f1f1f" stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

export const WIN = {w: 1200, h: 830};
export const Window: React.FC<{shots: Shot[]; cam: Cam[]; pts?: Point[]; clicks?: number[]; enter: number; exit: number; side?: 'left' | 'right'}> = ({shots, cam, pts, clicks = [], enter, exit, side = 'right'}) => {
  const t = useT();
  const last = Math.max(0, shots.findLastIndex((s) => s.at <= t));
  const zoom = path(t, cam, 3, 0.95) * (1 + 0.004 * (t - enter));
  const hx = WIN.w / 2 / zoom, hy = WIN.h / 2 / zoom;
  const cx = Math.min(1440 - hx, Math.max(hx, path(t, cam, 1, 0.95)));
  const cy = Math.min(900 - hy, Math.max(hy, path(t, cam, 2, 0.95)));
  const inn = ease(t, enter, enter + 0.8), gone = ease(t, exit - 0.4, exit, 0, 1, Easing.in(Easing.cubic));
  const dir = side === 'right' ? 1 : -1;
  return (
    <div style={{position: 'absolute', top: 125, [side]: 60, width: WIN.w, height: WIN.h, perspective: 2200}}>
      <div style={{width: '100%', height: '100%', borderRadius: 30, overflow: 'hidden', background: c.white, boxShadow: '0 50px 90px rgba(0,0,0,.16), 0 0 0 1px rgba(0,0,0,.05)', transform: `translateY(${(1 - inn) * 1050 - gone * 1050}px) rotateX(${(1 - inn) * 14 + gone * 8}deg) rotateY(${dir * (1 - inn) * -8}deg)`}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1440, height: 900, transformOrigin: '0 0', transform: `translate(${WIN.w / 2 - cx * zoom}px, ${WIN.h / 2 - cy * zoom}px) scale(${zoom})`}}>
          {shots.map((s, i) => (i === last || i === last - 1) && (
            <Img key={s.src} src={staticFile(`shots/${s.src}.png`)} style={{position: 'absolute', width: 1440, height: 900, opacity: i === 0 || s.cut ? 1 : ease(t, s.at, s.at + 0.22, 0, 1, Easing.linear)}} />
          ))}
          {pts && <Cursor pts={pts} clicks={clicks} zoom={zoom} />}
        </div>
      </div>
    </div>
  );
};

/** A colour that floods the frame from a point. */
export const Flood: React.FC<{color: string; at: number; x?: number; y?: number; dur?: number; children?: React.ReactNode}> = ({color, at, x = 960, y = 540, dur = 0.7, children}) => {
  const t = useT();
  return <div style={{position: 'absolute', inset: 0, background: color, clipPath: `circle(${ease(t, at, at + dur, 0, 2250, inOut)}px at ${x}px ${y}px)`}}>{children}</div>;
};
