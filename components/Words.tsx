import { memo, type ReactNode } from 'react';
import type { Content } from '@/content/types';
import { site } from '@/content/site';
import { at, LAST } from '@/lib/screens';

/** The text of one screen. */
export const Words = memo(function Words({
  t,
  screen,
  answer,
  openList,
}: {
  t: Content;
  screen: number;
  /** What to say after the visitor pressed a button, on small screens. */
  answer: { title: string; text: string } | null;
  openList: () => void;
}) {
  const x = t.screens[screen];
  const first = screen === 0;
  const Title = first ? 'h1' : 'h2';
  const big = first || screen === LAST;
  return (
    <>
      <Title className={big ? (first ? 'title first' : 'title last') : 'title'}>{x.title}</Title>
      {x.lead && <p className="lead">{x.lead}</p>}
      <div className={answer ? 'wide-only' : undefined}>
        <p className="text">{x.text}</p>
        {x.more && <p className={x.moreSmall ? 'more wide-only' : 'more'}>{x.more}</p>}
        {x.moreSmall && <p className="more small-only">{x.moreSmall}</p>}
      </div>
      {(screen === at('your-turn') || screen === at('break-it')) && (
        <div className="small-only" aria-live="polite">
          {answer && (
            <>
              <p className="verdict">{answer.title}</p>
              <p className="text">{answer.text}</p>
            </>
          )}
        </div>
      )}
      {x.note && <p className="note small-only">{x.note}</p>}
      {screen === at('cv') && site.cv && (
        <a className="button dark" href={site.cv} download>
          {t.ui.download}
        </a>
      )}
      {screen === at('education') && (
        <button type="button" className="button dark small-only" onClick={openList}>
          {t.ui.seeAll}
        </button>
      )}
      {screen === LAST && (
        <div className="contact">
          <a className="button hot" href={site.linkedin}>
            LinkedIn
          </a>
          <a className="button outline" href={site.github}>
            GitHub
          </a>
          {site.cv && (
            <a className="button outline" href={site.cv} download>
              {t.ui.download}
            </a>
          )}
          <a className="mail" href={`mailto:${site.email}`}>
            {site.email}
          </a>
        </div>
      )}
    </>
  );
});

/** One internship on small screens, where each of them has its own picture. */
export function JobWords({ t, job }: { t: Content; job: number }) {
  const x = t.internships.jobs[job];
  return (
    <>
      <h2 className="title">{x.name}</h2>
      <p className="role">{x.role}</p>
      <p className="team-name">{x.team}</p>
      <ul className="lines">
        {x.lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <p className="note">{x.tools}</p>
    </>
  );
}

export function PlainWords({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <>
      <h2 className="title">{title}</h2>
      {children && <p className="text">{children}</p>}
    </>
  );
}
