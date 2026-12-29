import { memo, useMemo, type CSSProperties, type ReactNode } from 'react';
import type { Content } from '@/content/types';
import { SLOT } from '@/dots/data';
import { scaled, u } from '@/lib/scaled';
import { at, SCREENS } from '@/lib/screens';
import { Choice } from './Choice';
import { Scene } from './Scene';
import { wideScenes } from './scenes-wide';
import type { DemoProps } from './state';

/** The picture on large screens: 864 units wide, everything at a fixed place inside it. */
export function WidePicture({
  t,
  demo,
  change,
  screen,
  openList,
}: DemoProps & { screen: number; openList: () => void }) {
  const scenes = useMemo(() => wideScenes(t), [t]);
  const layer = (name: (typeof SCREENS)[number], children: ReactNode, style?: CSSProperties) => (
    <Layer screen={at(name)} now={screen} style={style}>
      {children}
    </Layer>
  );
  return (
    <div className="wide-picture wide-only">
      <Plan t={t} demo={demo} change={change} screen={screen} />
      {layer('start', <p className="pile">{t.pile}</p>)}
      {layer('complaint', <Talk t={t} />)}
      {layer('problem', <p className="found">{t.plan.found}</p>)}
      {layer('decide', <Wishes t={t} />)}
      {layer('ai', <Reading t={t} />)}
      {layer('your-turn', <Turn t={t} demo={demo} change={change} />)}
      {layer('break-it', <BreakIt t={t} demo={demo} change={change} />)}
      {Object.entries(scenes).map(([key, scene]) => (
        <Layer key={key} screen={Number(key)} now={screen} fade>
          <Scene {...scene} />
          {Number(key) === at('education') && <Proofs t={t} openList={openList} />}
        </Layer>
      ))}
    </div>
  );
}

/** One screen's part of the picture. Only the current one is visible, but all of them can be read aloud. */
function Layer(p: {
  screen: number;
  now: number;
  fade?: boolean;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const place = p.screen === p.now ? 'now' : p.screen < p.now ? 'before' : 'after';
  return (
    <div
      className={p.fade ? 'layer fade' : 'layer'}
      data-place={place}
      data-screen={p.screen}
      style={p.style}
    >
      {p.children}
    </div>
  );
}

/** The twelve teams. The same twelve boxes move from a grid into the planning screen. */
function Plan({ t, demo, change, screen }: DemoProps & { screen: number }) {
  const { plan } = t;
  const grid = screen === at('problem');
  const rough = screen === at('draw');
  const all = screen === at('ship');
  const live = screen === at('build') || all;
  const rows = all ? 3 : 4;
  return (
    <>
      <div
        className="move"
        style={{
          ...scaled({ left: 0, top: 0, width: 864, height: 604, borderRadius: 18 }),
          border: `1.5px solid ${rough ? 'transparent' : 'var(--line)'}`,
          background: rough ? 'transparent' : 'var(--card)',
          opacity: rough || live ? 1 : 0,
        }}
      >
        <div className="move" style={{ ...scaled({ left: 28, top: 24, right: 28 }), opacity: live ? 1 : 0 }}>
          <div className="spread">
            <span style={{ ...scaled({ fontSize: 24 }), fontWeight: 600 }}>{plan.title}</span>
            <span style={{ ...scaled({ fontSize: 17 }), fontWeight: 600 }}>{all ? plan.all : plan.some}</span>
          </div>
          <div style={{ display: 'flex', ...scaled({ marginTop: 8, gap: 6 }) }}>
            {plan.teams.map((x, k) => (
              <span
                key={x.name}
                style={{
                  flex: 1,
                  boxSizing: 'border-box',
                  ...scaled({ height: 48, borderRadius: 7 }),
                  border: `1.5px solid ${all || k < 9 ? 'transparent' : 'var(--hot)'}`,
                }}
              />
            ))}
          </div>
          <p style={{ margin: 0, ...scaled({ paddingTop: 10, fontSize: 16 }), color: 'var(--sub)' }}>
            {all ? plan.allText : plan.someText}
          </p>
        </div>
        <span
          className="move"
          style={{
            ...scaled({ right: 28, top: 24, fontSize: 17 }),
            fontWeight: 600,
            color: 'var(--hottext)',
            opacity: rough ? 1 : 0,
          }}
        >
          {plan.howMany}
        </span>
      </div>

      {plan.teams.map((team, k) => {
        const late = k < 3;
        const row = (rough || live) && k < rows;
        const [x, y, w, h] = row
          ? [24, 184 + k * 100, 816, 86]
          : [(SLOT[k] % 4) * 221, 84 + Math.floor(SLOT[k] / 4) * 176, 200, 152];
        const done = !!demo.reminded[k];
        const line = rough ? 'transparent' : grid && late ? 'var(--hot)' : 'var(--line)';
        return (
          <div
            key={team.name}
            className="move team"
            data-screen={at('build')}
            style={{
              ...scaled({ left: x, top: y, width: w, height: h }),
              borderColor: line,
              background: rough ? 'transparent' : row ? 'var(--bg)' : 'var(--card)',
              opacity: grid || row ? 1 : 0,
              pointerEvents: row && live ? 'auto' : 'none',
            }}
          >
            <span className="move" style={{ left: u(16), top: u(row ? 28 : 14), opacity: rough ? 0 : 1 }}>
              <b>{team.name}</b>
            </span>
            <span
              className="move"
              style={{
                ...scaled({ left: 16, bottom: 14, fontSize: 16 }),
                color: late ? 'var(--hottext)' : 'var(--sub)',
                opacity: grid ? 1 : 0,
              }}
            >
              {late ? plan.noAnswer : plan.ready}
            </span>
            {plan.ideas[k] && (
              <span
                className="move"
                style={{ ...scaled({ left: 210, top: 28 }), color: 'var(--hottext)', opacity: rough ? 1 : 0 }}
              >
                <b>{plan.ideas[k]}</b>
              </span>
            )}
            {k < 4 && (
              <>
                <span
                  className="move"
                  style={{ ...scaled({ left: 210, top: 28 }), opacity: live && row ? 1 : 0 }}
                >
                  {late && !all ? plan.noNumber : team.value}
                </span>
                <span
                  className="move"
                  style={{
                    ...scaled({ left: 390, top: 28 }),
                    color: late && !all ? 'var(--hottext)' : 'var(--sub)',
                    opacity: live && row ? 1 : 0,
                  }}
                >
                  {all || !team.late ? plan.answered : team.late}
                </span>
              </>
            )}
            {late && (
              <button
                type="button"
                className={done ? 'remind done' : 'remind'}
                aria-pressed={done}
                aria-label={`${done ? plan.reminded : plan.remind}: ${team.name}`}
                onClick={() => change({ reminded: { ...demo.reminded, [k]: !done } })}
                style={{
                  ...scaled({ right: 16, top: 18, width: 128, height: 46, fontSize: 16, borderRadius: 9 }),
                  opacity: screen === at('build') ? 1 : 0,
                  pointerEvents: screen === at('build') ? 'auto' : 'none',
                }}
              >
                {done ? plan.reminded : plan.remind}
              </button>
            )}
          </div>
        );
      })}
      <Layer screen={at('ship')} now={screen}>
        <div style={{ position: 'absolute', ...scaled({ right: 24, top: 486 }) }}>
          <span className="who" style={scaled({ fontSize: 15 })}>
            {t.talk.customer}
          </span>
          <div className="say hot" style={{ ...scaled({ fontSize: 20 }), padding: u(12, 20) }}>
            {t.talk.again}
          </div>
        </div>
      </Layer>
    </>
  );
}

const Talk = memo(function Talk({ t }: { t: Content }) {
  const { talk } = t;
  const line = (who: string, text: string, mine: boolean) => (
    <div className={mine ? 'line mine' : 'line'} style={scaled({ maxWidth: 460 })}>
      <span className="who" style={scaled({ fontSize: 15 })}>
        {who}
      </span>
      <div className={mine ? 'say me' : 'say'} style={{ ...scaled({ fontSize: 21 }), padding: u(16, 22) }}>
        {text}
      </div>
    </div>
  );
  return (
    <div className="talk" style={scaled({ top: 66, width: 560, gap: 18 })}>
      {line(talk.customer, talk.ask, false)}
      {line(talk.me, talk.question, true)}
      {line(talk.customer, talk.answer, false)}
    </div>
  );
});

const Wishes = memo(function Wishes({ t }: { t: Content }) {
  const { yes, no, list } = t.wishes;
  return (
    <ul className="wishes" style={scaled({ left: 92, top: 16, width: 680, gap: 14 })}>
      {list.map((text, k) => {
        const on = k === 2;
        return (
          <li
            key={text}
            className={on ? 'on' : undefined}
            style={{
              ...scaled({ height: on ? 128 : 84, fontSize: on ? 26 : 20, borderRadius: 14, gap: 20 }),
              margin: on ? u(24, 0) : 0,
              padding: u(0, 26),
            }}
          >
            <span>{text}</span>
            <b style={scaled({ fontSize: 16 })}>{on ? yes : no}</b>
          </li>
        );
      })}
    </ul>
  );
});

const Reading = memo(function Reading({ t }: { t: Content }) {
  const r = t.reading;
  return (
    <>
      <div className="paper" style={scaled({ width: 400, height: 344, fontSize: 19 })}>
        <p className="from" style={{ ...scaled({ fontSize: 16, paddingBottom: 16 }), marginBottom: u(18) }}>
          {r.from}
        </p>
        <p>{r.hello}</p>
        <p>
          {r.need} <mark>{r.about}</mark>
          {r.comma === ',' ? '' : ' '}
          {r.comma} <mark>{r.laptops}</mark>.
        </p>
        <p>{r.ask}</p>
        <p>
          {r.best}
          <br />
          Elif
        </p>
      </div>
      <svg
        aria-hidden="true"
        viewBox="0 0 64 24"
        fill="none"
        stroke="var(--hot)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ position: 'absolute', ...scaled({ left: 400, top: 160, width: 64, height: 24 }) }}
      >
        <path d="M10 12h42M44 5l8 7-8 7" />
      </svg>
      <div
        className="facts"
        style={{ ...scaled({ left: 464, width: 400, height: 344 }), padding: u(24, 30) }}
      >
        {r.facts.map((f, k) => (
          <div key={f.label}>
            <span style={{ ...scaled({ fontSize: 16 }), color: 'var(--sub)' }}>{f.label}</span>
            <span style={{ ...scaled({ fontSize: 25 }), fontWeight: 600, lineHeight: 1.3 }}>{f.value}</span>
            <span style={{ ...scaled({ fontSize: 16 }), color: k === 2 ? 'var(--hottext)' : 'var(--sub)' }}>
              {f.note}
            </span>
          </div>
        ))}
      </div>
      <div className="limits" style={scaled({ top: 474, width: 864, gap: 28 })}>
        {r.limits.map((l) => (
          <div key={l.title}>
            <b style={scaled({ fontSize: 19 })}>{l.title}</b>
            <span style={{ ...scaled({ fontSize: 16, marginTop: 2 }), lineHeight: 1.4, color: 'var(--sub)' }}>
              {l.text}
            </span>
          </div>
        ))}
      </div>
    </>
  );
});

const Turn = memo(function Turn({ t, demo, change }: DemoProps) {
  const { turn } = t;
  const answer = demo.said === 'ask' ? turn.asked : demo.said === 'send' ? turn.sent : null;
  const two = { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', ...scaled({ gap: 20 }) };
  return (
    <>
      <p style={{ ...scaled({ paddingTop: 14, fontSize: 30 }), fontWeight: 600, lineHeight: 1.25 }}>
        {turn.task}
      </p>
      <p style={{ ...scaled({ paddingTop: 4, fontSize: 19 }), color: 'var(--sub)' }}>{turn.two}</p>
      <div style={{ ...two, marginTop: u(18) }}>
        {turn.teams.map((team) => (
          <div
            key={team}
            className="card"
            style={{ ...scaled({ height: 196, borderRadius: 16 }), padding: u(0, 26, 0, 196) }}
          >
            <span>
              <b style={{ ...scaled({ fontSize: 26 }), display: 'block', lineHeight: 1.3 }}>Marco</b>
              <span style={{ ...scaled({ fontSize: 17 }), color: 'var(--sub)' }}>{team}</span>
            </span>
          </div>
        ))}
      </div>
      <p style={{ ...scaled({ paddingTop: 24, paddingBottom: 10, fontSize: 19 }), fontWeight: 600 }}>
        {turn.should}
      </p>
      <div style={two}>
        {(['ask', 'send'] as const).map((x) => (
          <Choice
            key={x}
            on={demo.said === x}
            waiting={!demo.said}
            pick={() => change({ said: x })}
            style={scaled({ height: 72, fontSize: 20, borderRadius: 14 })}
          >
            {turn[x]}
          </Choice>
        ))}
      </div>
      <div aria-live="polite" style={scaled({ paddingTop: 20 })}>
        {answer && (
          <>
            <p style={{ ...scaled({ fontSize: 24 }), fontWeight: 600, lineHeight: 1.35 }}>{answer.title}</p>
            <p style={{ ...scaled({ paddingTop: 6, fontSize: 18 }), lineHeight: 1.45, color: 'var(--sub)' }}>
              {answer.text}
            </p>
          </>
        )}
      </div>
    </>
  );
});

const BreakIt = memo(function BreakIt({ t, demo, change }: DemoProps) {
  const b = t.breakIt;
  const trap = demo.trap === null ? null : b.traps[demo.trap];
  return (
    <>
      <div className="paper tight" style={scaled({ width: 420, height: 272, fontSize: 19 })}>
        <p className="from" style={{ ...scaled({ fontSize: 16, paddingBottom: 12 }), marginBottom: u(14) }}>
          {b.from}
        </p>
        <p>{b.hello}</p>
        <p>{b.line}</p>
        <p className={trap ? 'trap on' : 'trap'}>{trap ? trap.line : b.ready}</p>
        <p>{b.best}</p>
      </div>
      <div className="stack" style={scaled({ top: 296, width: 420, gap: 12 })}>
        {b.traps.map((x, k) => (
          <Choice
            key={x.label}
            on={demo.trap === k}
            waiting={demo.trap === null}
            pick={() => change({ trap: k })}
            style={scaled({ height: 62, fontSize: 19, borderRadius: 14 })}
          >
            {x.label}
          </Choice>
        ))}
      </div>
      <div
        aria-live="polite"
        style={{ position: 'absolute', ...scaled({ left: 474, top: 424, width: 390 }) }}
      >
        {trap && (
          <>
            <p style={{ ...scaled({ fontSize: 26 }), fontWeight: 600, lineHeight: 1.3 }}>{trap.title}</p>
            <p style={{ ...scaled({ paddingTop: 6, fontSize: 18 }), lineHeight: 1.45, color: 'var(--sub)' }}>
              {trap.text}
            </p>
          </>
        )}
      </div>
      <span
        className="tag"
        style={{
          ...scaled({ top: 596, width: 864 }),
          left: 0,
          textAlign: 'center',
          fontWeight: 400,
          color: 'var(--sub)',
        }}
      >
        {b.note}
      </span>
    </>
  );
});

const Proofs = memo(function Proofs({ t, openList }: { t: Content; openList: () => void }) {
  return (
    <>
      {t.education.programs.map((p, k) => (
        <a
          key={p.name}
          className="button outline at"
          href={p.url}
          target="_blank"
          rel="noopener"
          aria-label={`${t.ui.verifyOn}: ${p.name}`}
          style={{
            ...scaled({ left: k * 293 + 26, top: 522, height: 46, fontSize: 16, borderRadius: 11 }),
            padding: u(0, 20),
          }}
        >
          {t.ui.verify}
        </a>
      ))}
      <button
        type="button"
        className="button dark at"
        onClick={openList}
        style={{
          ...scaled({ right: 10, top: 619, height: 46, fontSize: 16, borderRadius: 11 }),
          padding: u(0, 20),
        }}
      >
        {t.ui.seeAll}
      </button>
    </>
  );
});
