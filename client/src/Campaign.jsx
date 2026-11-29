import { Link, useParams } from 'react-router';
import { useResource } from './useResource.js';
import { Arrow, PageState, usePageTitle } from './ui.jsx';

const campaignApi = '/api/campaigns/current';

const phaseLabels = {
  open: 'Applications open',
  not_open: 'Applications not yet open',
  closed: 'Applications closed',
};

function positionPath(campaignId, positionId) {
  return '/applicant/apply/' + encodeURIComponent(campaignId) + '/' + encodeURIComponent(positionId);
}

function dateTime(value, timeZone) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(new Date(value));
}

function CampaignDetails({ campaign }) {
  usePageTitle(campaign.name);
  const { applicationState, closedAt, closesAt, departments, opensAt, timeZone } = campaign;
  const positionCount = departments.reduce((sum, department) => sum + department.positions.length, 0);
  const earlyClosure = closedAt && Date.parse(closedAt) < Date.parse(closesAt);
  const deadline = earlyClosure ? closedAt : closesAt;

  return (
    <>
      <section className="campaign-hero" aria-labelledby="campaign-heading">
        <div className="campaign-intro">
          <h1 id="campaign-heading">{campaign.name}</h1>
          <p>{campaign.description}</p>
          {positionCount > 0 && (
            <a className="button button-light" href="#positions">View positions <Arrow /></a>
          )}
        </div>
        <div className="campaign-dates">
          <p className={'phase-label phase-' + applicationState}>
            <span aria-hidden="true" />{phaseLabels[applicationState]}
          </p>
          <h2>Application dates</h2>
          <dl>
            <div>
              <dt>Opens</dt>
              <dd><time dateTime={opensAt}>{dateTime(opensAt, timeZone)}</time></dd>
            </div>
            <div>
              <dt>{earlyClosure ? 'Closed early' : 'Closes'}</dt>
              <dd><time dateTime={deadline}>{dateTime(deadline, timeZone)}</time></dd>
            </div>
          </dl>
          <p className="time-zone">Vietnam time <span>(UTC+07:00)</span></p>
        </div>
      </section>

      {campaign.instructions && (
        <section className="instructions" aria-labelledby="instructions-heading">
          <h2 id="instructions-heading">How to apply</h2>
          <p>{campaign.instructions}</p>
        </section>
      )}

      <section className="positions" id="positions" aria-labelledby="positions-heading">
        <div className="section-heading">
          <h2 id="positions-heading">Positions</h2>
          <p>{positionCount} {positionCount === 1 ? 'position' : 'positions'}</p>
        </div>
        {positionCount === 0 ? (
          <p className="empty-positions">There are no positions to display for this campaign.</p>
        ) : departments.filter(({ positions }) => positions.length > 0).map((department) => (
          <section className="department" key={department.id} aria-labelledby={'dept-' + department.id}>
            <h3 id={'dept-' + department.id}>{department.name}</h3>
            <ul className="position-list">
              {department.positions.map((position) => (
                <li className="position-row" key={position.id}>
                  <div className="position-info">
                    <h4>{position.name}</h4>
                    <p>{position.description}</p>
                    <p><strong>Requirements</strong><br />{position.requirements}</p>
                  </div>
                  <div className="position-action">
                    <p>{position.quota} {position.quota === 1 ? 'place' : 'places'}</p>
                    {applicationState === 'open' && (
                      <Link className="button" to={positionPath(campaign.id, position.id)} aria-label={'Apply for ' + position.name}>
                        Apply <Arrow />
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </section>
    </>
  );
}

export function PublicCampaign() {
  const { loading, data, error, retry } = useResource(campaignApi);
  if (loading) return <PageState title="Loading campaign" kind="loading"><p>Getting the recruitment details.</p></PageState>;
  if (error) return <PageState title="Campaign unavailable" kind="error" retry={retry}><p>{error.message}</p></PageState>;
  if (!data.campaign) return <PageState title="No published campaign"><p>Recruitment details will appear here after a campaign is published.</p></PageState>;
  return <CampaignDetails campaign={data.campaign} />;
}

export function ApplicationEntry() {
  const { campaignId, positionId } = useParams();
  const { loading, data, error, retry } = useResource(campaignApi);
  if (loading) return <PageState title="Loading position" kind="loading" />;
  if (error) return <PageState title="Position unavailable" kind="error" retry={retry}><p>{error.message}</p></PageState>;
  const campaign = data.campaign;
  const position = campaign?.id === campaignId
    ? campaign.departments.flatMap((department) => department.positions).find(({ id }) => id === positionId)
    : null;
  if (!position) return (
    <PageState title="Position unavailable">
      <p>This position is not listed in the published campaign.</p>
      <Link className="button button-secondary" to="/">Back to campaign</Link>
    </PageState>
  );
  return (
    <PageState title={'Apply for ' + position.name}>
      <p>{campaign.name}</p>
      <p>{campaign.applicationState === 'open'
        ? 'The application form is not available in this build yet.'
        : phaseLabels[campaign.applicationState] + '.'}</p>
      <Link className="button button-secondary" to="/">Back to campaign</Link>
    </PageState>
  );
}
