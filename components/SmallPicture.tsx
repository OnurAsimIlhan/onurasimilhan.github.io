import { memo } from 'react';
import type { Content } from '@/content/types';
import { SLOT } from '@/dots/data';
import { scaled, u } from '@/lib/scaled';
import { Choice } from './Choice';
import { Scene } from './Scene';
import { smallScenes } from './scenes-small';
import type { DemoProps } from './state';

const scenes = new Map<Content, ReturnType<typeof smallScenes>>();
const scenesFor = (t: Content) => scenes.get(t) ?? scenes.set(t, smallScenes(t)).get(t)!;

/** Picture number k on phones and tablets. The numbers are the ones in dots/small.ts. */
export const SmallPicture = memo(function SmallPicture({ k, ...p }: DemoProps & { k: number }) {
  const scene = scenesFor(p.t)[k];
  if (scene) return <Scene {...scene} />;
  if (k === 1) return <Talk {...p} />;
  if (k === 2) return <Teams {...p} />;
  if (k === 3) return <Wishes {...p} />;
  if (k === 4 || k === 5 || k === 8)
    return <Plan {...p} kind={k === 4 ? 'rough' : k === 5 ? 'some' : 'all'} />;
  if (k === 6) return <Reading {...p} />;
  if (k === 7) return <Turn {...p} />;
  if (k === 12) return <BreakIt {...p} />;
  return null;
});

function Talk({ t }: DemoProps) {
  const line = (who: string, text: string, mine: boolean) => (
    <div className={mine ? 'line mine' : 'line'} style={scaled({ maxWidth: 292 })}>
      <span className="who" style={scaled({ fontSize: 14 })}>
        {who}
      </span>
      <div
        className={mine ? 'say me' : 'say'}
        style={{ ...scaled({ fontSize: 16 }), padding: u(9, 15), lineHeight: 1.35 }}
      >
        {text}
      </div>
    </div>
  );
  return (
    <div className="talk" style={scaled({ width: 350, gap: 8 })}>
      {line(t.talk.customer, t.talk.ask, false)}
      {line(t.talk.me, t.talk.question, true)}
    </div>
  );
}

function Teams({ t }: DemoProps) {
  return t.plan.teams.map((team, k) => (
    <div
      key={team.name}
      className="box"
      style={{
        ...scaled({
          left: (SLOT[k] % 3) * 119,
          top: 14 + Math.floor(SLOT[k] / 3) * 90,
          width: 112,
          height: 82,
          borderRadius: 10,
        }),
        borderColor: k < 3 ? 'var(--hot)' : undefined,
      }}
    >
      <b className="tag" style={scaled({ left: 10, top: 6, fontSize: 14 })}>
        {team.name}
      </b>
    </div>
  ));
}

function Plan({ t, demo, change, kind }: DemoProps & { kind: 'rough' | 'some' | 'all' }) {
  const { plan } = t;
  const rough = kind === 'rough';
  const all = kind === 'all';
  return (
    <>
      {!rough && (
        <>
          <div
            className="box"
            style={scaled({ left: 0, top: 0, width: 350, height: 380, borderRadius: 16 })}
          />
          <b className="tag" style={scaled({ left: 14, top: 10, fontSize: 18 })}>
            {plan.title}
          </b>
          <b className="tag" style={{ ...scaled({ left: 14, top: 38, fontSize: 15 }), color: 'var(--sub)' }}>
            {all ? plan.all : plan.some}
          </b>
          {plan.teams.map((x, k) => (
            <span
              key={x.name}
              className="box"
              style={{
                ...scaled({ left: 14.5 + k * 27.15, top: 69.5, width: 24, height: 35, borderRadius: 4 }),
                background: 'none',
                borderColor: all || k < 9 ? 'transparent' : 'var(--hot)',
              }}
            />
          ))}
        </>
      )}
      {rough && (
        <b
          className="tag"
          style={{ ...scaled({ left: 14, top: 40, fontSize: 15 }), color: 'var(--hottext)' }}
        >
          {plan.howMany}
        </b>
      )}
      {plan.teams.slice(0, all ? 3 : 4).map((team, k) => {
        const done = !!demo.reminded[k];
        const late = !all && k < 3;
        if (rough)
          return plan.ideas[k] ? (
            <b
              key={team.name}
              className="tag"
              style={{ ...scaled({ left: 22, top: 134 + k * 65, fontSize: 15 }), color: 'var(--hottext)' }}
            >
              {plan.ideas[k]}
            </b>
          ) : null;
        return (
          <div
            key={team.name}
            className="box"
            style={{
              ...scaled({ left: 8, top: 116 + k * 65, width: 334, height: 58, borderRadius: 10 }),
              background: 'var(--bg)',
            }}
          >
            <b className="tag" style={scaled({ left: 13, top: 6, fontSize: 16 })}>
              {team.name}
            </b>
            <span
              className="tag"
              style={{
                ...scaled({ left: 13, top: 29, fontSize: 15 }),
                fontWeight: 400,
                color: late ? 'var(--hottext)' : 'var(--sub)',
              }}
            >
              {late ? team.late : plan.answered}
            </span>
            {late ? (
              <button
                type="button"
                className={done ? 'remind done' : 'remind'}
                aria-pressed={done}
                aria-label={`${done ? plan.reminded : plan.remind}: ${team.name}`}
                onClick={() => change({ reminded: { ...demo.reminded, [k]: !done } })}
                style={{
                  ...scaled({ right: 8, minWidth: 94, fontSize: 15, borderRadius: 9 }),
                  height: 44,
                  top: 'calc(50% - 22px)',
                  padding: u(0, 10),
                }}
              >
                {done ? plan.reminded : plan.remind}
              </button>
            ) : (
              <b className="tag" style={scaled({ right: 14, top: 16, fontSize: 17 })}>
                {team.value}
              </b>
            )}
          </div>
        );
      })}
      {all && (
        <div
          className="say hot"
          style={{
            position: 'absolute',
            ...scaled({ right: 12, top: 325, fontSize: 16 }),
            padding: u(9, 16),
          }}
        >
          {t.talk.again}
        </div>
      )}
    </>
  );
}

function Wishes({ t }: DemoProps) {
  const { yes, no, list } = t.wishes;
  return (
    <ul className="wishes" style={scaled({ left: 8, top: 14, width: 334, gap: 8 })}>
      {list.map((text, k) => {
        const on = k === 2;
        return (
          <li
            key={text}
            className={on ? 'on' : undefined}
            style={{
              ...scaled({ height: on ? 84 : 52, fontSize: on ? 18 : 16, borderRadius: 12, gap: 12 }),
              margin: on ? u(6, 0) : 0,
              padding: u(0, 16),
            }}
          >
            <span>{text}</span>
            <b style={scaled({ fontSize: 14 })}>{on ? yes : no}</b>
          </li>
        );
      })}
    </ul>
  );
}

function Reading({ t }: DemoProps) {
  const r = t.reading;
  return (
    <>
      <div className="paper small" style={scaled({ width: 350, height: 158, fontSize: 16 })}>
        <p className="from" style={{ ...scaled({ fontSize: 14, paddingBottom: 6 }), marginBottom: u(8) }}>
          {r.from}
        </p>
        <p>
          {r.hello} {r.need} <mark>{r.about}</mark>
          {r.comma === ',' ? '' : ' '}
          {r.comma} <mark>{r.laptops}</mark>. {r.ask}
        </p>
        <p>Elif</p>
      </div>
      <div className="facts" style={{ ...scaled({ top: 236, width: 350, height: 150 }), padding: u(8, 12) }}>
        {r.facts.map((f, k) => (
          <div key={f.label} style={{ display: 'flex', lineHeight: 1.3, ...scaled({ gap: 4 }) }}>
            <span style={{ flex: 'none', ...scaled({ width: 70, fontSize: 14 }), color: 'var(--sub)' }}>
              {f.label}
            </span>
            <span>
              <b style={{ ...scaled({ fontSize: 17 }), display: 'block' }}>{f.value}</b>
              <span style={{ ...scaled({ fontSize: 14 }), color: k === 2 ? 'var(--hottext)' : 'var(--sub)' }}>
                {f.note}
              </span>
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

function Turn({ t, demo, change }: DemoProps) {
  const { turn } = t;
  return (
    <>
      <p style={{ ...scaled({ fontSize: 20 }), fontWeight: 600, lineHeight: 1.3 }}>{turn.task}</p>
      <p style={{ ...scaled({ fontSize: 16, paddingTop: 2 }), color: 'var(--sub)' }}>{turn.two}</p>
      {turn.teams.map((team, k) => (
        <div
          key={team}
          className="box"
          style={{
            ...scaled({ left: k * 182, top: 66, width: 168, height: 164, paddingTop: 110 }),
            textAlign: 'center',
            lineHeight: 1.3,
          }}
        >
          <b style={{ ...scaled({ fontSize: 18 }), display: 'block' }}>Marco</b>
          <span style={{ ...scaled({ fontSize: 15 }), color: 'var(--sub)' }}>{team}</span>
        </div>
      ))}
      <b className="tag" style={scaled({ left: 0, top: 240, fontSize: 17 })}>
        {turn.should}
      </b>
      <div className="stack" style={scaled({ top: 273, width: 350, gap: 10 })}>
        {(['ask', 'send'] as const).map((x) => (
          <Choice
            key={x}
            on={demo.said === x}
            waiting={!demo.said}
            pick={() => change({ said: x })}
            style={{ ...scaled({ height: 48, fontSize: 17, borderRadius: 12 }), minHeight: 40 }}
          >
            {turn[x]}
          </Choice>
        ))}
      </div>
    </>
  );
}

function BreakIt({ t, demo, change }: DemoProps) {
  const b = t.breakIt;
  const trap = demo.trap === null ? null : b.traps[demo.trap];
  return (
    <>
      <div
        className="paper small tight"
        style={{ ...scaled({ width: 226, height: 208, fontSize: 15.5 }), lineHeight: 1.4 }}
      >
        <p className="from" style={{ ...scaled({ fontSize: 14, paddingBottom: 6 }), marginBottom: u(8) }}>
          {b.from}
        </p>
        <p>{b.hello}</p>
        <p>{b.line}</p>
        <p className={trap ? 'trap on' : 'trap'}>{trap ? trap.line : b.ready}</p>
        <p>{b.best}</p>
      </div>
      <div className="stack" style={scaled({ top: 224, width: 350, gap: 8 })}>
        {b.traps.map((x, k) => (
          <Choice
            key={x.label}
            on={demo.trap === k}
            waiting={demo.trap === null}
            pick={() => change({ trap: k })}
            style={{ ...scaled({ height: 47, fontSize: 17, borderRadius: 12 }), minHeight: 40 }}
          >
            {x.label}
          </Choice>
        ))}
      </div>
    </>
  );
}
