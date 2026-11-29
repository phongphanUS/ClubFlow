import { useEffect } from 'react';
import { Link } from 'react-router';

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

export function PageHeading({ title, children, back, actions }) {
  usePageTitle(title);
  return (
    <header className="workflow-heading">
      {back && <Link className="text-link back-link" to={back.to}><Arrow />{back.label}</Link>}
      <div className="heading-row">
        <div><h1>{title}</h1>{children && <p>{children}</p>}</div>
        {actions && <div className="actions">{actions}</div>}
      </div>
    </header>
  );
}

export function SectionLinks({ sections }) {
  return (
    <nav className="section-links" aria-label="On this page">
      {sections.map(([id, label]) => <a key={id} href={'#' + id}>{label}</a>)}
    </nav>
  );
}

export function ResourceState({ resource, subject, missing, children }) {
  if (resource.loading) return <PageState title={'Loading ' + subject} kind="loading" />;
  if (resource.error?.status === 404 && missing) return <PageState title={missing.title}>{missing.content}</PageState>;
  if (resource.error) return (
    <PageState title={'Could not load ' + subject} kind="error" retry={resource.retry}>
      <p>{resource.error.message}</p>
    </PageState>
  );
  return children(resource.data);
}
