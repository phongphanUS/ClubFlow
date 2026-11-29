import { useEffect } from 'react';

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title === 'ClubFlow' ? title : title + ' | ClubFlow';
  }, [title]);
}

export function PageState({ title, children, retry, kind }) {
  usePageTitle(title);
  const announcement = kind === 'loading' ? 'status' : kind === 'error' ? 'alert' : undefined;
  return (
    <section className="page-state">
      <div role={announcement}>
        <h1>{title}</h1>
        {children}
      </div>
      {retry && <button className="button" type="button" onClick={retry}>Try again</button>}
    </section>
  );
}

export function Arrow() {
  return <span className="arrow" aria-hidden="true" />;
}
