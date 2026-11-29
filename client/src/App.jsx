import { startTransition, useId, useState } from 'react';
import { Link, matchPath, NavLink, Navigate, Outlet, Route, Routes, useLocation, useMatch, useNavigate, useOutletContext } from 'react-router';
import { roleHomes, useAuth } from './auth.jsx';
import { PublicCampaign } from './Campaign.jsx';
import { CampaignEditor, NewCampaign } from './CampaignEditor.jsx';
import { InterviewSetup } from './InterviewSetup.jsx';
import { ApplicationEntry, MyApplication, MyApplications } from './Applicant.jsx';
import { ApplicationReview } from './Review.jsx';
import { Schedule } from './Schedule.jsx';
import { Interviews } from './Interviews.jsx';
import { Notifications, Results } from './Results.jsx';
import { SignIn } from './SignIn.jsx';
import { Arrow, PageHeading, PageState } from './ui.jsx';
import { useResource } from './useResource.js';
import { campaignPhases, executiveCampaignPath } from './workflow.js';

const roleLabels = {
  executive: 'Executive',
  applicant: 'Applicant',
  interviewer: 'Interviewer',
};

const campaignSteps = [
  { path: '', menu: 'Campaign settings', label: 'Campaign editor', description: 'Set the application dates, positions and quotas, then publish the campaign.' },
  { path: '/interview-setup', menu: 'Slots and interviewers', label: 'Interview setup', description: 'Set the interview slots, eligible interviewers and rooms.' },
  { path: '/applications', menu: 'Screening', label: 'Application review', description: 'Read CVs, record notes and shortlist candidates.' },
  { path: '/schedule', menu: 'Schedule', label: 'Interview scheduling', description: 'Assign shortlisted candidates and confirm the schedule after applications close.' },
  { path: '/results', menu: 'Results', label: 'Recruitment results', description: 'Review interview assessments and publish applicant decisions.' },
];

const roleTasks = {
  applicant: [
    { path: '/applicant/applications', menu: 'Applications', label: 'My applications', description: 'Track each application, interview details and your result.' },
    { path: '/applicant/notifications', menu: 'Updates', label: 'Notifications', description: 'Read updates about interview schedules and published results.' },
  ],
  interviewer: [
    { path: '/interviewer/interviews', menu: 'Assigned interviews', label: 'My interviews', description: 'Open your confirmed interviews, download CVs and record assessments.' },
  ],
};

function Layout() {
  const { user, checking, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  function leave() {
    startTransition(() => {
      signOut();
      navigate('/', { replace: true });
    });
  }
  function skipWorkspaceMenu(event) {
    const content = document.getElementById('workspace-content');
    if (!content) return;
    event.preventDefault();
    content.focus();
  }
  return (
    <>
      <a className="skip-link" href="#main-content" onClick={skipWorkspaceMenu}>Skip to content</a>
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand" to="/" aria-label="ClubFlow campaign">
            <span className="brand-mark" aria-hidden="true">C</span>ClubFlow
          </Link>
          <nav className="site-nav" aria-label="Site navigation">
            {user && !checking ? (
              <>
                <NavLink className="header-link" to={roleHomes[user.role]} end>Workspace</NavLink>
                <button type="button" className="button button-secondary" onClick={leave}>Sign out</button>
              </>
            ) : !checking && pathname !== '/sign-in' && <Link className="button button-secondary" to="/sign-in">Sign in</Link>}
          </nav>
        </div>
      </header>
      <main className="container main-content" id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
    </>
  );
}

function RequireRole({ role }) {
  const location = useLocation();
  const { user, checking } = useAuth();
  if (checking) return <PageState title="Checking session" kind="loading" />;
  if (!user) {
    const search = new URLSearchParams({ next: location.pathname + location.search + location.hash });
    return <Navigate to={'/sign-in?' + search} replace />;
  }
  if (user.role !== role) {
    return <Navigate to={roleHomes[user.role]} replace state={{ restrictedRoute: true }} />;
  }
  return <WorkspaceShell role={role} />;
}

function WorkspaceMenu({ user, campaignRoot, isNew }) {
  const [expanded, setExpanded] = useState(false);
  const role = user.role;
  const steps = role === 'executive' ? (campaignRoot ? campaignSteps : []) : roleTasks[role];

  function followLink(event) {
    if (!expanded || !event.target.closest('a') || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setExpanded(false);
    window.requestAnimationFrame(() => {
      const content = document.getElementById('workspace-content') ?? document.getElementById('main-content');
      content?.focus();
    });
  }

  return (
    <div className="workspace-menu">
      <div className="workspace-identity">
        <strong>{roleLabels[role]}</strong>
        <span>{user.name}</span>
        <span className="workspace-email">{user.email}</span>
      </div>
      <button type="button" className="workspace-menu-toggle"
        aria-controls="workspace-navigation" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        Workspace menu <span aria-hidden="true" />
      </button>
      <nav className={'workspace-navigation' + (expanded ? ' is-expanded' : '')}
        id="workspace-navigation" aria-label={roleLabels[role] + ' workspace navigation'} onClick={followLink}>
        <NavLink end to={roleHomes[role]}>Overview</NavLink>
        {steps.length > 0 && <ul className="workspace-menu-list">
          {steps.map(({ path, menu }) => (
            <li key={path}>
              <NavLink to={(campaignRoot ?? '') + path} end={!path}>
                {menu}
              </NavLink>
            </li>
          ))}
        </ul>}
        {isNew && <NavLink to="/executive/campaigns/new" end>Create campaign</NavLink>}
        <NavLink className="workspace-public" to="/" end>Public campaign <Arrow /></NavLink>
      </nav>
    </div>
  );
}

function WorkspaceShell({ role }) {
  const { user, authorizedRequest } = useAuth();
  const { pathname } = useLocation();
  const campaignMatch = useMatch('/executive/campaigns/:campaignId/*');
  const home = Boolean(matchPath(roleHomes[role], pathname));
  const campaigns = useResource(role === 'executive' && home ? '/api/campaigns' : null, authorizedRequest);
  const draft = Boolean(matchPath('/executive/campaigns/new', pathname));
  const campaignId = home ? campaigns.data?.items[0]?.id
    : role === 'executive' && !draft ? campaignMatch?.params.campaignId
    : null;
  const campaignRoot = campaignId ? executiveCampaignPath(campaignId) : null;

  return (
    <div className="workspace-shell">
      <WorkspaceMenu key={pathname} user={user} campaignRoot={campaignRoot}
        isNew={draft || (role === 'executive' && home && campaigns.data?.items.length === 0)} />
      <div className="workspace-content" id="workspace-content" tabIndex={-1}>
        <Outlet context={campaigns} />
      </div>
    </div>
  );
}

function Workspace({ role }) {
  const { verificationError, retryVerification } = useAuth();
  const { state } = useLocation();
  const title = roleLabels[role] + ' workspace';

  return (
    <div className="workflow workspace-overview">
      <PageHeading title={title} actions={role !== 'applicant' &&
        <Link className="button button-secondary" to="/">View public campaign <Arrow /></Link>}>
        {role === 'executive' ? 'Manage recruitment from the campaign draft to published results.'
          : role === 'applicant' ? 'Find a position or check the progress of an application.'
          : 'See confirmed interviews and complete candidate assessments.'}
      </PageHeading>
      {state?.restrictedRoute && <p className="notice" role="status">
        This page is restricted to another role. You are back in your workspace.
      </p>}
      {verificationError && (
        <div className="session-error">
          <p role="alert">We could not verify your session. {verificationError}</p>
          <button className="button button-secondary" type="button" onClick={retryVerification}>Try again</button>
        </div>
      )}
      {role === 'executive' ? <ExecutiveOverview /> : <PersonalOverview role={role} />}
    </div>
  );
}

function ExecutiveOverview() {
  const { data, loading, error, retry } = useOutletContext();
  if (loading) return <p role="status">Loading your campaign…</p>;
  if (error) return <div className="session-error">
    <p role="alert">{error.message}</p>
    <button type="button" className="button button-secondary" onClick={retry}>Retry campaign list</button>
  </div>;
  const campaign = data.items[0];
  if (!campaign) return <section className="form-section workspace-empty">
    <h2>No campaign is listed.</h2>
    <p>Set the application dates and add positions to your first draft.</p>
    <div><Link className="button" to="/executive/campaigns/new">New campaign <Arrow /></Link></div>
  </section>;
  const route = executiveCampaignPath(campaign.id);
  return <section className="campaign-workflow has-steps" aria-labelledby="campaign-workflow-title">
    <div className="campaign-workflow-heading">
      <h2 id="campaign-workflow-title">{campaign.name || 'Campaign draft'}</h2>
      <p className="status-chip">
        {campaign.locked ? 'Schedule confirmed' : campaign.status === 'draft' ? 'Draft campaign' : campaignPhases[campaign.applicationState]}
      </p>
    </div>
    <ol className="task-list numbered">
      {campaignSteps.map(({ path, label, description }) => (
        <TaskRow key={path} to={route + path} label={label} description={description} />
      ))}
    </ol>
  </section>;
}

function TaskRow({ to, label, description }) {
  const descriptionId = useId();
  return <li>
    <Link to={to} aria-label={label} aria-describedby={descriptionId}>
      <span><strong>{label}</strong><span className="task-description" id={descriptionId}>{description}</span></span>
      <Arrow />
    </Link>
  </li>;
}

function PersonalOverview({ role }) {
  return <section className="campaign-workflow" aria-labelledby="personal-tasks">
    <div className="campaign-workflow-heading"><h2 id="personal-tasks">Your next steps</h2></div>
    <ul className="task-list">
      {roleTasks[role].map(({ path, label, description }) => (
        <TaskRow key={path} to={path} label={label} description={description} />
      ))}
      {role === 'applicant' && <TaskRow to="/" label="View public campaign" description="Browse the open positions and start an application." />}
    </ul>
  </section>;
}

function ApplicationDetailsRoute() {
  const { state } = useLocation();
  return <MyApplication notice={state?.notice} />;
}

function NotFound() {
  return (
    <PageState title="Page not found">
      <p>This link does not point to a ClubFlow page.</p>
      <Link className="button" to="/">Back to campaign <Arrow /></Link>
    </PageState>
  );
}

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<PublicCampaign />} />
        <Route path="sign-in" element={<SignIn />} />
        <Route element={<RequireRole role="executive" />}>
          <Route path="executive" element={<Workspace role="executive" />} />
          <Route path="executive/campaigns/new" element={<NewCampaign />} />
          <Route path="executive/campaigns/:campaignId" element={<CampaignEditor />} />
          <Route path="executive/campaigns/:campaignId/interview-setup" element={<InterviewSetup />} />
          <Route path="executive/campaigns/:campaignId/applications/:applicationId?" element={<ApplicationReview />} />
          <Route path="executive/campaigns/:campaignId/schedule" element={<Schedule key="draft" />} />
          <Route path="executive/campaigns/:campaignId/schedule/confirm" element={<Schedule key="confirm" confirmation />} />
          <Route path="executive/campaigns/:campaignId/results/:applicationId?" element={<Results />} />
        </Route>
        <Route element={<RequireRole role="applicant" />}>
          <Route path="applicant" element={<Workspace role="applicant" />} />
          <Route path="applicant/apply/:campaignId/:positionId" element={<ApplicationEntry />} />
          <Route path="applicant/applications" element={<MyApplications />} />
          <Route path="applicant/applications/:applicationId" element={<ApplicationDetailsRoute />} />
          <Route path="applicant/notifications" element={<Notifications />} />
        </Route>
        <Route element={<RequireRole role="interviewer" />}>
          <Route path="interviewer" element={<Workspace role="interviewer" />} />
          <Route path="interviewer/interviews/:interviewId?" element={<Interviews />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
