import { forwardRef } from 'react';
import type { Content } from '@/content/types';

/** The list of all 35 certificates. The browser's own dialog handles Escape and keeps the focus inside. */
export const Certificates = forwardRef<HTMLDialogElement, { t: Content }>(function Certificates({ t }, ref) {
  const { programs, others } = t.education;
  return (
    <dialog ref={ref} className="certificates" aria-labelledby="certificates-title">
      <form method="dialog" className="bar">
        <h2 id="certificates-title">{t.ui.allCertificates}</h2>
        <button className="button dark">{t.ui.close}</button>
      </form>
      <div className="groups">
        {programs.map((p) => (
          <section key={p.name}>
            <div className="group-head">
              <div>
                <h3>{p.name}</h3>
                <p>
                  {p.by}, {p.when.split(', ')[0]}
                </p>
              </div>
              <a
                className="button outline"
                href={p.url}
                target="_blank"
                rel="noopener"
                aria-label={`${t.ui.verifyOn}: ${p.name}`}
              >
                {t.ui.verify}
              </a>
            </div>
            <Courses list={p.courses} />
          </section>
        ))}
        {others.map((o) => (
          <section key={o.name}>
            <h3>{o.name}</h3>
            <Courses list={o.courses} />
          </section>
        ))}
      </div>
    </dialog>
  );
});

const Courses = ({ list }: { list: string[] }) => (
  <ul>
    {list.map((c) => (
      <li key={c}>{c}</li>
    ))}
  </ul>
);
