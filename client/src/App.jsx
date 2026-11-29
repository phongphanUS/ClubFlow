import { startTransition } from 'react';
import { Link, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router';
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
import { Arrow, PageState, usePageTitle } from './ui.jsx';
import { useResource } from './useResource.js';
import { executiveCampaignPath } from './workflow.js';

const roleLabels = {
  executive: 'Executive',
  applicant: 'Applicant',
  interviewer: 'Interviewer',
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
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand" to="/" aria-label="ClubFlow campaign">
            <span className="brand-mark" aria-hidden="true">C</span>ClubFlow
          </Link>
          <nav className="site-nav" aria-label="Main navigation">
            {user && !checking ? (
              <>
                <Link className="text-link" to={roleHomes[user.role]}>Workspace</Link>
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
  return <Outlet />;
}

function Workspace({ role }) {
  const title = roleLabels[role] + ' workspace';
  const { user, verificationError, retryVerification } = useAuth();
  const { state } = useLocation();
  usePageTitle(title);

  return (
    <section className="workspace" aria-labelledby="workspace-heading">
      <div className="workspace-intro">
        <h1 id="workspace-heading">{title}</h1>
        <p>Signed in as <strong>{user.name}</strong>.</p>
        <Link className="button" to="/">View public campaign <Arrow /></Link>
      </div>
      {state?.restrictedRoute && <p className="notice" role="status">
        This page is restricted to another role. You are back in your workspace.
      </p>}
      <section className="account-details" aria-labelledby="account-heading">
        <h2 id="account-heading">Your account</h2>
        <dl>
          <div><dt>Email</dt><dd>{user.email}</dd></div>
          <div><dt>Role</dt><dd>{roleLabels[role]}</dd></div>
        </dl>
      </section>
      <WorkspaceLinks role={role} />
      {verificationError && (
        <div className="session-error">
          <p role="alert">We could not verify your session. {verificationError}</p>
          <button className="button button-secondary" type="button" onClick={retryVerification}>Try again</button>
        </div>
      )}
    </section>
  );
}

function ExecutiveLinks() {
  const { authorizedRequest } = useAuth();
  const { data, loading, error, retry } = useResource('/api/campaigns', authorizedRequest);
  if (loading) return <p role="status">Loading your campaign…</p>;
  if (error) return <div className="session-error">
    <p role="alert">{error.message}</p>
    <button type="button" className="button button-secondary" onClick={retry}>Retry campaign list</button>
  </div>;
  const campaign = data.items[0];
  if (!campaign) return <div className="stack"><p>No campaign is listed.</p>
    <Link className="button" to="/executive/campaigns/new">New campaign</Link></div>;
  const route = executiveCampaignPath(campaign.id);
  return <section className="form-section">
    <h2>{campaign.name || 'Campaign draft'}</h2>
    <nav className="actions" aria-label="Manage campaign">
      <Link className="button" to={route}>Campaign editor</Link>
      <Link className="button button-secondary" to={route + '/interview-setup'}>Interview setup</Link>
      <Link className="button button-secondary" to={route + '/applications'}>Application review</Link>
      <Link className="button button-secondary" to={route + '/schedule'}>Interview scheduling</Link>
      <Link className="button button-secondary" to={route + '/results'}>Recruitment results</Link>
    </nav>
  </section>;
}

function WorkspaceLinks({ role }) {
  if (role === 'executive') return <ExecutiveLinks />;
  if (role === 'applicant') return <nav className="actions" aria-label="Applicant tasks">
    <Link className="button button-secondary" to="/applicant/applications">My applications</Link>
    <Link className="button button-secondary" to="/applicant/notifications">Notifications</Link>
  </nav>;
  return <Link className="button button-secondary" to="/interviewer/interviews">My interviews</Link>;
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
