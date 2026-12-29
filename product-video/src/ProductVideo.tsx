import {AbsoluteFill, Easing, Img, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import cues from './cues.json';
import {Flood, Scene, Star, Sub, Title, Window, c, ease, hand, inOut, out, sans, useT} from './kit';

const TOOLS: [string, number, number, number][] = [
  ['Video host', 330, 235, -7], ['Quiz tool', 1560, 215, 6], ['Payment page', 1610, 800, -5],
  ['Spreadsheet', 300, 815, 5], ['Shared inbox', 960, 150, 3], ['Certificate template', 960, 935, -3],
];

const Problem = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: c.primary}}>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', scale: 1 + t * 0.008}}>
        <div style={{width: 1300}}><Title text="Teaching online takes too many tools." at={-0.35} size={138} color={c.white} align="center" leave={4.2} /></div>
      </AbsoluteFill>
      {TOOLS.map(([label, x, y, r], i) => {
        const at = cues.pop[i];
        const suck = ease(t, 4.3 + i * 0.035, 4.8 + i * 0.035, 0, 1, Easing.in(Easing.cubic));
        const s = ease(t, at, at + 0.45, 0, 1, Easing.bezier(0.34, 1.56, 0.64, 1)) * (1 - suck);
        const bob = Math.sin((t + i) * 1.6) * 7;
        return (
          <div key={label} style={{position: 'absolute', left: x + (960 - x) * suck, top: y + (540 - y) * suck + bob, translate: '-50% -50%', rotate: `${r + suck * 60}deg`, scale: s, background: i % 3 === 1 ? c.soft : c.surface, color: c.ink, fontFamily: sans, fontWeight: 600, fontSize: 46, padding: '24px 44px', borderRadius: 60, whiteSpace: 'nowrap'}}>{label}</div>
        );
      })}
    </AbsoluteFill>
  );
};

const Lockup = ({at, dark}: {at: number; dark?: boolean}) => {
  const t = useT();
  const open = ease(t, at + 0.3, at + 0.95, 0, 1, inOut);
  return (
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{width: 190, height: 190, borderRadius: 190, background: c.primary, display: 'grid', placeItems: 'center', scale: ease(t, at, at + 0.5, 0, 1, Easing.bezier(0.34, 1.56, 0.64, 1))}}>
        <div style={{rotate: `${ease(t, at, at + 1.1, -180, 0)}deg`}}><Star size={98} /></div>
      </div>
      <div style={{overflow: 'hidden', width: 510 * open}}>
        <div style={{fontFamily: sans, fontWeight: 600, fontSize: 190, letterSpacing: '-0.035em', lineHeight: 1.25, paddingLeft: 40, width: 510, color: dark ? c.white : c.ink, opacity: ease(t, at + 0.5, at + 0.8), translate: `${(1 - open) * 70}px 0`}}>Learn</div>
      </div>
    </div>
  );
};

const Reveal = () => {
  const t = useT();
  return (
    <Flood color={c.accent} at={4.75} dur={0.6}>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 30, translate: `0 ${ease(t, 7.3, 7.75, 0, -900, Easing.in(Easing.cubic))}px`}}>
        <Lockup at={4.95} />
        <Sub at={5.75} size={58} color={c.ink}>One place to teach, sell and learn.</Sub>
      </AbsoluteFill>
    </Flood>
  );
};

const Caption = ({text, sub, at, leave, mark, light, side = 'left'}: {text: string; sub: string; at: number; leave: number; mark?: string; light?: boolean; side?: 'left' | 'right'}) => (
  <div style={{position: 'absolute', [side]: side === 'left' ? 96 : 60, top: 0, height: 1080, width: 530, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 34}}>
    <Title text={text} at={at} leave={leave} mark={mark} size={92} color={light ? c.white : c.ink} />
    <Sub at={at + 0.4} leave={leave} color={light ? 'rgba(255,255,255,.78)' : undefined}>{sub}</Sub>
  </div>
);

const typed = (prefix: string, from: number, n: number) => cues.key.slice(from, from + n).map((at, i) => ({src: `${prefix}${i + 1}`, at, cut: true}));

const Find = () => (
  <>
    <Caption text="Find the right course." mark="right" sub="Search by topic, filter by level, compare ratings." at={7.75} leave={11.2} />
    <Caption text="Know what you get before you pay." mark="before" sub="Full outline, real reviews and free preview lessons." at={11.55} leave={14.75} />
    <Window enter={7.45} exit={15.1}
      shots={[{src: 'home0', at: 0}, ...typed('home', 0, 6), {src: 'results', at: 9.75}, {src: 'course', at: 11.2}]}
      cam={[[0, 720, 450, 0.925], [8.6, 400, 420, 1.42], [10.35, 480, 640, 1.3], [11.75, 720, 420, 0.925], [13.2, 712, 400, 1.07]]}
      pts={[[0, 900, 760], [8.3, 330, 562], [9.5, 608, 558], [10.95, 480, 740], [12.9, 1050, 580]]} clicks={[9.6, 11.1]} />
  </>
);

const Do = () => (
  <>
    <Caption text="Learn by doing." mark="doing." sub="Video, articles, quizzes and projects, with progress saved as you go." at={15.25} leave={19.75} />
    <Window enter={14.95} exit={20.1}
      shots={[{src: 'quiz0', at: 0}, {src: 'quiz1', at: 16.42, cut: true}, {src: 'quiz2', at: 17.32, cut: true}, {src: 'quiz3', at: 18.25}]}
      cam={[[0, 720, 450, 0.925], [16.3, 500, 450, 1.42], [17.2, 500, 600, 1.42], [19.1, 720, 300, 0.925]]}
      pts={[[0, 760, 800], [16.3, 200, 412], [17.2, 205, 628], [18.05, 205, 790], [19.2, 620, 760]]} clicks={[16.4, 17.3, 18.15]} />
  </>
);

const Finish = () => (
  <>
    <Caption text="Then finish it." mark="finish" sub="One last lesson, and the course is done." at={20.15} leave={22.3} />
    <Window enter={19.95} exit={23.4}
      shots={[{src: 'last', at: 0}, {src: 'done', at: 21.2}]}
      cam={[[0, 720, 450, 0.925], [21.0, 480, 430, 1.35], [22.1, 720, 300, 0.925]]}
      pts={[[0, 600, 760], [21.0, 220, 553], [22.2, 1230, 266]]} clicks={[21.1]} />
  </>
);

const Certificate = () => {
  const t = useT();
  const k = ease(t, 22.6, 23.6);
  return (
    <Flood color={c.dark} at={22.35} x={1500} y={330} dur={0.65}>
      <svg viewBox="0 0 600 300" fill="none" style={{position: 'absolute', left: 640, top: 330, width: 1600}}>
        <path pathLength={1} d="M-20 220C60 140 140 60 230 80s60 150 140 150 110-160 200-170c50-6 70 30 90 60" stroke={c.soft} strokeWidth={1.3} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={ease(t, 22.8, 24.4, 1, 0, inOut)} opacity={0.75} />
      </svg>
      <div style={{position: 'absolute', left: 110, top: 0, height: 1080, width: 640, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 30}}>
        <Title text="A certificate you can share." mark="share." at={22.85} size={104} color={c.white} />
        <Sub at={23.3} color="rgba(255,255,255,.78)">Every one has its own verification code.</Sub>
      </div>
      <div style={{position: 'absolute', right: 110, top: 250, width: 980, perspective: 1900}}>
        <Img src={staticFile('shots/certcard.png')} style={{width: 980, display: 'block', opacity: ease(t, 22.6, 22.8), transform: `translateY(${(1 - k) * 420}px) rotateY(${-46 + k * 36 + (t - 23) * 3}deg) rotateX(${22 - k * 17}deg) rotateZ(${3 - k * 4}deg)`, filter: 'drop-shadow(0 50px 50px rgba(0,0,0,.35))'}} />
        <div style={{position: 'absolute', right: 40, bottom: -120, fontFamily: hand, fontSize: 92, color: c.accent, rotate: '-5deg', opacity: ease(t, 23.7, 23.9), scale: ease(t, 23.7, 24.1, 0.8, 1)}}>Well done!</div>
      </div>
    </Flood>
  );
};

const Switch = () => {
  const t = useT();
  return (
    <Flood color={c.accent} at={24.8} x={0} y={1080}>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', scale: 1 + (t - 25) * 0.012}}>
        <div style={{width: 1500}}><Title text="And if you're the teacher?" at={25.15} size={164} align="center" color={c.ink} /></div>
      </AbsoluteFill>
    </Flood>
  );
};

const Teach = () => (
  <>
    <Flood color={c.primary} at={27.2} x={1920} y={0} />
    <Caption side="right" light text="Build a course on one page." mark="one" sub="Type a title, add the lesson, upload the video." at={27.75} leave={32.2} />
    <Window side="left" enter={27.5} exit={32.6}
      shots={[{src: 'edit0', at: 0}, ...typed('edit', 6, 16), {src: 'editdone', at: 30.45}]}
      cam={[[0, 720, 450, 0.925], [28.6, 700, 450, 1.3], [30.2, 980, 470, 1.3], [31.5, 857, 560, 1.04]]}
      pts={[[0, 900, 800], [28.35, 560, 505], [30.25, 1290, 506], [31.6, 1050, 800]]} clicks={[28.45, 30.35]} />
    <Caption side="right" light text="Answer students in one place." mark="students" sub="Every question, from every course." at={32.7} leave={34.7} />
    <Window side="left" enter={32.4} exit={35.1}
      shots={[{src: 'qa0', at: 0}, {src: 'qa1', at: 33.1}, {src: 'qa2', at: 33.55}, {src: 'qa3', at: 34.15}]}
      cam={[[0, 828, 300, 0.98], [33.9, 1040, 340, 1.4]]}
      pts={[[0, 640, 640], [32.98, 470, 275], [34.0, 1325, 510]]} clicks={[33.05, 34.1]} />
    <Caption side="right" light text="See what's working." mark="working." sub="Students, ratings and earnings at a glance." at={35.15} leave={37.3} />
    <Window side="left" enter={34.9} exit={38.6}
      shots={[{src: 'teach', at: 0}]}
      cam={[[0, 720, 450, 0.925], [36.5, 857, 390, 1.04]]} />
  </>
);

const End = () => {
  const t = useT();
  return (
    <Flood color={c.surface} at={37.2} dur={0.7}>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', scale: 1 + (t - 37.5) * 0.004}}>
        <Lockup at={37.55} />
        <div style={{marginTop: 36, width: 1500}}><Title text="Learning today. Leading tomorrow." mark="Leading" at={38.4} size={84} align="center" /></div>
        <div style={{marginTop: 70, background: c.primary, color: c.white, fontFamily: sans, fontWeight: 600, fontSize: 44, padding: '30px 60px', borderRadius: 80, opacity: ease(t, 39.3, 39.5), scale: ease(t, 39.3, 39.8, 0.85, 1, Easing.bezier(0.34, 1.56, 0.64, 1))}}>
          Start your first course <span style={{color: c.accent, display: 'inline-block', translate: `${Math.sin(Math.max(0, t - 39.8) * 4) * 6}px 0`}}>→</span>
        </div>
      </AbsoluteFill>
    </Flood>
  );
};

export const ProductVideo = () => (
  <AbsoluteFill style={{background: c.surface}}>
    <Audio src={staticFile('soundtrack.wav')} />
    <Scene name="Problem" from={0} to={5.4}><Problem /></Scene>
    <Scene name="Find a course" from={7.3} to={15.2}><Find /></Scene>
    <Scene name="Quiz" from={14.9} to={20.2}><Do /></Scene>
    <Scene name="Finish" from={19.9} to={23.1}><Finish /></Scene>
    <Scene name="Logo reveal" from={4.7} to={7.8}><Reveal /></Scene>
    <Scene name="Certificate" from={22.3} to={25.6}><Certificate /></Scene>
    <Scene name="Teacher question" from={24.8} to={28}><Switch /></Scene>
    <Scene name="Teacher tools" from={27.2} to={38}><Teach /></Scene>
    <Scene name="Call to action" from={37.2} to={42.5}><End /></Scene>
  </AbsoluteFill>
);
