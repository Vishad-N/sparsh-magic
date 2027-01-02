// Creates what the website needs in Twenty: the "Website Lead" and "Campaign Plan" objects, their fields, views, the
// "Sales analytics" dashboard, the "Insights" sidebar folder and the Website role's permissions. Safe to run again:
// it only creates what is missing, then reads everything back and exits 1 if something is not there.
//   TWENTY_API_URL=https://crm.example.com TWENTY_ADMIN_KEY=... node scripts/crm-setup.mjs
// Optional: SITE_URL (website address, for the sidebar links and the Clarity frame), CLARITY_EMBED_KEY (the website's
// value; the frame is made only when both are set, and an existing frame with another address is updated),
// JOURNEY_START=YYYY-MM-DD (first plan's start date, default today), --rebuild-dashboard (destroys and recreates that
// dashboard's tabs).
import { randomUUID } from 'node:crypto';

const base = process.env.TWENTY_API_URL?.replace(/\/+$/, '');
const key = process.env.TWENTY_ADMIN_KEY;
if (!base || !key) {
  console.error('Set TWENTY_API_URL and TWENTY_ADMIN_KEY (an API key with the Admin role).');
  process.exit(1);
}
const siteUrl = process.env.SITE_URL?.replace(/\/+$/, '');
const embedKey = process.env.CLARITY_EMBED_KEY;
if (embedKey && !/^[A-Za-z0-9_-]{32,}$/.test(embedKey)) {
  console.error('CLARITY_EMBED_KEY must be at least 32 letters or digits (openssl rand -hex 32).');
  process.exit(1);
}
const rebuild = process.argv.includes('--rebuild-dashboard');
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
const journeyStart = process.env.JOURNEY_START || today;
if (!/^\d{4}-\d{2}-\d{2}$/.test(journeyStart)) {
  console.error('JOURNEY_START must be YYYY-MM-DD.');
  process.exit(1);
}

const pause = () => new Promise((done) => setTimeout(done, 3000));
// Twenty refuses schema changes while its worker is still applying the previous one.
const BUSY = 'deferred schema operation';

async function call(url, method, body) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`${base}/${url}`, {
      method,
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    });
    const text = await res.text();
    if (res.ok && !(url === 'metadata' && text.includes(BUSY))) return text ? JSON.parse(text) : null;
    // the frame's address holds the embed key, and an error may quote it back
    if (!text.includes(BUSY) || attempt === 60) throw new Error(`${method} ${url} responded ${res.status}: ${embedKey ? text.replaceAll(embedKey, '<key>') : text}`);
    await pause();
  }
}

const api = (path, body, method = body ? 'POST' : 'GET') => call(`rest/metadata/${path}`, method, body);
const rec = (method, path, body) => call(`rest/${path}`, method, body);
async function gql(query, variables) {
  const body = await call('metadata', 'POST', { query, variables });
  if (body.errors) throw new Error(body.errors.map((e) => e.message).join('; '));
  return body.data;
}

/** Response wrapping differs per endpoint: accept a bare array, data, data.x or x. */
const list = (res, name) => [res, res?.data, res?.data?.[name], res?.[name]].find(Array.isArray) ?? [];
const one = (res, name) => res?.data?.[name] ?? res?.data ?? res?.[name] ?? res;

const options = (entries) => entries.map(([value, label, color], position) => ({ value, label, color, position }));

const INDUSTRIES = [
  ['Manufacturing', 'blue'], ['Retail', 'orange'], ['Fitness', 'green'], ['Restaurants', 'red'], ['Distribution', 'purple'], ['Healthcare', 'turquoise'],
  ['Finance', 'yellow'], ['Services', 'sky'], ['Education', 'pink'], ['Hospitality', 'brown'], ['Other', 'gray'], ['Not specified', 'gray'],
];
const SALES_FORMS = ['DIAGNOSTIC', 'TRIAL', 'CONTACT', 'AURA', 'CHECKOUT', 'OTHER'];
const OPEN_STAGES = ['NEW', 'CONTACTED', 'QUALIFIED'];
const ISSUES = [
  ['NO_CONTACT', 'Not contacted in time', 'red'], ['LATE_CONTACT', 'Contacted late', 'orange'], ['LOST_UNCONTACTED', 'Lost without contact', 'red'],
  ['NOT_QUALIFIED', 'Not qualified or closed in time', 'pink'], ['LATE_QUALIFY', 'Qualified or closed late', 'yellow'], ['STALLED', 'Went quiet', 'purple'],
  ['SKIPPED_STEP', 'Skipped a step', 'sky'], ['MOVED_BACK', 'Moved backwards', 'brown'],
];

// Order here is the column order in the table. Twenty adds each field to the table and the record page by itself.
// "plan", "type" and "role" are reserved names in Twenty, hence campaignPlan, leadPlan and formType.
const FIELDS = [
  {
    name: 'stage', label: 'Stage', type: 'SELECT', icon: 'IconProgressCheck', isNullable: false, defaultValue: "'NEW'",
    options: options([['NEW', 'New', 'blue'], ['CONTACTED', 'Contacted', 'yellow'], ['QUALIFIED', 'Qualified', 'purple'], ['WON', 'Won', 'green'], ['LOST', 'Lost', 'red']]),
  },
  {
    name: 'formType', label: 'Form', type: 'SELECT', icon: 'IconForms',
    options: options([
      ['DIAGNOSTIC', 'Profit diagnostic', 'purple'], ['TRIAL', 'Trial or plan request', 'green'], ['CONTACT', 'Contact form', 'blue'], ['AURA', 'AURA Scan', 'turquoise'],
      ['CHECKOUT', 'Payment checkout', 'orange'], ['FEEDBACK', 'Trial feedback', 'yellow'], ['CAREER', 'Career application', 'pink'], ['OTHER', 'Other', 'gray'],
    ]),
  },
  {
    name: 'product', label: 'Product', type: 'SELECT', icon: 'IconPackage',
    options: options([['PBTAAS', 'TeamXpert', 'green'], ['VIRTUAL_CHRO', 'vCHROXpert', 'blue'], ['E_RECRUITER', 'TalentXpert', 'purple'], ['AHRMS', 'HROrbit', 'orange'], ['GENERAL', 'General website', 'gray']]),
  },
  { name: 'phone', label: 'Phone', type: 'TEXT', icon: 'IconPhone' },
  { name: 'email', label: 'Email', type: 'TEXT', icon: 'IconMail' },
  { name: 'business', label: 'Business', type: 'TEXT', icon: 'IconBuilding' },
  { name: 'city', label: 'City', type: 'TEXT', icon: 'IconMapPin' },
  { name: 'submittedAt', label: 'Submitted at', type: 'DATE_TIME', icon: 'IconCalendar' },
  { name: 'leadPlan', label: 'Plan', type: 'TEXT', icon: 'IconTag' },
  {
    name: 'paymentStatus', label: 'Payment status', type: 'SELECT', icon: 'IconCreditCard',
    options: options([['CREATED', 'Not completed', 'gray'], ['AUTHORIZED', 'Authorized', 'yellow'], ['PAID', 'Paid', 'green'], ['FAILED', 'Failed', 'red'], ['REFUNDED', 'Refunded', 'orange']]),
  },
  { name: 'details', label: 'Details', type: 'TEXT', icon: 'IconFileText', settings: { displayedMaxRows: 20 } },
  // sending the same submission twice updates one record instead of adding two
  { name: 'submissionId', label: 'Submission ID', type: 'TEXT', icon: 'IconKey', isUnique: true },
  {
    name: 'industry', label: 'Industry', type: 'SELECT', icon: 'IconBuildingFactory2', isNullable: false, defaultValue: "'NOT_SPECIFIED'",
    options: options(INDUSTRIES.map(([title, color]) => [title.toUpperCase().replaceAll(' ', '_'), title, color])),
  },
  { name: 'trafficSource', label: 'Traffic source', type: 'TEXT', icon: 'IconWorld' },
  { name: 'trafficMedium', label: 'Traffic medium', type: 'TEXT', icon: 'IconRoute' },
  { name: 'utmCampaign', label: 'Campaign tag', type: 'TEXT', icon: 'IconSpeakerphone' },
  { name: 'contactDueAt', label: 'Contact due', type: 'DATE_TIME', icon: 'IconClock' },
  { name: 'firstContactedAt', label: 'First contacted', type: 'DATE_TIME', icon: 'IconPhoneCall' },
  {
    name: 'firstContactSource', label: 'First contact source', type: 'SELECT', icon: 'IconHistory',
    options: options([['STAGE_MOVE', 'Card moved', 'green'], ['BY_HAND', 'Entered by hand', 'blue'], ['ESTIMATED', 'Estimated', 'gray']]),
  },
  { name: 'lastFollowUpAt', label: 'Last follow-up', type: 'DATE_TIME', icon: 'IconMessage' },
  { name: 'responseHours', label: 'Response hours', type: 'NUMBER', icon: 'IconHourglass', settings: { decimals: 1 } },
  {
    name: 'journeyStatus', label: 'Journey status', type: 'SELECT', icon: 'IconRoute',
    options: options([['IN_PROGRESS', 'In progress', 'yellow'], ['FOLLOWED', 'Followed', 'green'], ['BREACHED', 'Not followed', 'red'], ['NOT_MEASURED', 'Not measured', 'gray']]),
  },
  { name: 'journeyIssues', label: 'Journey issues', type: 'MULTI_SELECT', icon: 'IconAlertTriangle', options: options(ISSUES) },
];

const PLAN_FIELDS = [
  { name: 'isDefaultPlan', label: 'Use when a lead has no campaign', type: 'BOOLEAN', icon: 'IconStar', defaultValue: false },
  { name: 'utmKey', label: 'Campaign tag (utm_campaign)', type: 'TEXT', icon: 'IconTag' },
  {
    name: 'campaignStatus', label: 'Status', type: 'SELECT', icon: 'IconProgressCheck',
    options: options([['ACTIVE', 'Active', 'green'], ['PAUSED', 'Paused', 'yellow'], ['ENDED', 'Ended', 'gray']]),
  },
  { name: 'startsOn', label: 'Rules apply from', type: 'DATE', icon: 'IconCalendar' },
  { name: 'endsOn', label: 'Ends on', type: 'DATE', icon: 'IconCalendarOff' },
  { name: 'contactWithinHours', label: 'Contact within (working-day hours)', type: 'NUMBER', icon: 'IconClock', settings: { decimals: 2 } },
  { name: 'qualifyWithinDays', label: 'Qualify or close within (working days)', type: 'NUMBER', icon: 'IconHourglass' },
  { name: 'maxQuietDays', label: 'Longest quiet gap (working days)', type: 'NUMBER', icon: 'IconVolumeOff' },
  { name: 'repeatWithinDays', label: 'Treat as a repeat enquiry within (days)', type: 'NUMBER', icon: 'IconRepeat' },
  {
    name: 'daysOff', label: 'Days off', type: 'MULTI_SELECT', icon: 'IconBeach',
    options: options([['MON', 'Monday', 'gray'], ['TUE', 'Tuesday', 'gray'], ['WED', 'Wednesday', 'gray'], ['THU', 'Thursday', 'gray'], ['FRI', 'Friday', 'gray'], ['SAT', 'Saturday', 'blue'], ['SUN', 'Sunday', 'red']]),
  },
  { name: 'strictOrder', label: 'Skipped or backward steps count as a breach', type: 'BOOLEAN', icon: 'IconListNumbers', defaultValue: false },
  { name: 'planNotes', label: 'Notes', type: 'TEXT', icon: 'IconFileText' },
];

const DEFAULT_PLAN = {
  name: 'Default journey (assumed definition)', isDefaultPlan: true, campaignStatus: 'ACTIVE', startsOn: journeyStart,
  contactWithinHours: 24, qualifyWithinDays: 7, maxQuietDays: 3, repeatWithinDays: 7, daysOff: ['SUN'], strictOrder: false,
  planNotes: 'Assumed definition. Confirm with the client.',
};

// ---- objects and fields ----

const objects = list(await api('objects?limit=200'), 'objects');
const byName = (name) => objects.find((o) => o.nameSingular === name);
const person = byName('person');
const member = byName('workspaceMember');
if (!person || !member) throw new Error('No Person or Workspace Member object found: is this a Twenty workspace?');

async function ensureObject(definition) {
  const found = byName(definition.nameSingular);
  if (found) {
    console.log(`= ${definition.labelSingular} exists`);
    return found;
  }
  const res = await api('objects', definition);
  const made = res.data?.createOneObject ?? res;
  objects.push(made);
  console.log(`+ ${definition.labelSingular}`);
  return made;
}

const fieldsOf = async (object) => one(await api(`objects/${object.id}`), 'object').fields;

/** Creates the missing fields and returns a name → id lookup over all of the object's fields. */
async function ensureFields(object, wanted) {
  const have = new Set((await fieldsOf(object)).map((f) => f.name));
  let added = 0;
  for (const field of wanted) {
    if (have.has(field.name)) continue;
    await api('fields', { ...field, objectMetadataId: object.id });
    console.log(`+ field ${object.nameSingular}.${field.name}`);
    added++;
  }
  if (!added) console.log(`= ${object.nameSingular} fields`);
  const fields = await fieldsOf(object);
  return (name) => {
    const field = fields.find((f) => f.name === name);
    if (!field) throw new Error(`Field ${object.nameSingular}.${name} is missing`);
    return field.id;
  };
}

const viewsOf = async (object) => list(await api(`views?objectMetadataId=${object.id}&limit=200`), 'views');
const columnsOf = async (view) => list(await api(`viewFields?viewId=${view.id}&limit=200`), 'viewFields');

/** Adds columns a view has never had; a column someone hid stays hidden. */
async function addColumns(view, id, names) {
  const columns = await columnsOf(view);
  const have = new Set(columns.map((c) => c.fieldMetadataId));
  let position = Math.max(-1, ...columns.map((c) => c.position)) + 1;
  for (const name of names) {
    if (have.has(id(name))) continue;
    await api('viewFields', { viewId: view.id, fieldMetadataId: id(name), isVisible: name !== 'submissionId', size: 150, position: position++ });
    console.log(`+ column ${name} in "${view.name}"`);
  }
}

// Creating an object over REST also gives it a plain "All …" table without the new fields, and that is the one Twenty opens.
async function fillAllTables(object, id, names) {
  for (const view of (await viewsOf(object)).filter((v) => v.type === 'TABLE' && v.name.startsWith('All '))) {
    await addColumns(view, id, names);
  }
}

const campaignPlan = await ensureObject({
  nameSingular: 'campaignPlan', namePlural: 'campaignPlans', labelSingular: 'Campaign Plan', labelPlural: 'Campaign Plans',
  icon: 'IconRoute', description: 'The follow-up rules each lead is judged against',
});
const planId = await ensureFields(campaignPlan, PLAN_FIELDS);
await fillAllTables(campaignPlan, planId, PLAN_FIELDS.map((f) => f.name));

const lead = await ensureObject({
  nameSingular: 'websiteLead', namePlural: 'websiteLeads', labelSingular: 'Website Lead', labelPlural: 'Website Leads',
  icon: 'IconWorldWww', description: 'Every form submission and checkout from the website',
});
const relation = (name, label, icon, target, targetFieldLabel) => ({
  name, label, type: 'RELATION', icon,
  relationCreationPayload: { type: 'MANY_TO_ONE', targetObjectMetadataId: target.id, targetFieldLabel, targetFieldIcon: 'IconWorldWww' },
});
const RELATIONS = [
  relation('person', 'Person', 'IconUser', person, 'Website Leads'),
  relation('campaignPlan', 'Campaign plan', 'IconRoute', campaignPlan, 'Website Leads'),
  relation('owner', 'Owner', 'IconUserCircle', member, 'Owned website leads'),
];
const id = await ensureFields(lead, [...FIELDS, ...RELATIONS]);
await fillAllTables(lead, id, [...FIELDS, ...RELATIONS].map((f) => f.name));

// ---- default plan ----

const defaultPlans = async () => list((await rec('GET', 'campaignPlans?filter=isDefaultPlan[eq]:true')).data, 'campaignPlans');
if ((await defaultPlans()).length) console.log('= default campaign plan');
else {
  await rec('POST', 'campaignPlans', DEFAULT_PLAN);
  console.log(`+ default campaign plan (from ${journeyStart})`);
}

// ---- views ----

const COLUMNS = ['name', 'business', 'industry', 'product', 'stage', 'owner', 'contactDueAt', 'firstContactedAt', 'journeyStatus', 'submittedAt'];
const salesFilter = ['formType', SALES_FORMS];
const VIEWS = [
  { name: 'Leads by industry', type: 'TABLE', icon: 'IconTable', position: 2, group: 'industry', tabs: true, columns: COLUMNS },
  { name: 'Industry board', type: 'KANBAN', icon: 'IconLayoutKanban', position: 3, group: 'industry', columns: COLUMNS },
  {
    name: 'Follow-up needed', type: 'TABLE', icon: 'IconAlarm', position: 4, columns: COLUMNS,
    filters: [['journeyStatus', ['BREACHED']], ['stage', OPEN_STAGES]], sorts: [['contactDueAt', 'ASC']],
  },
  {
    name: 'Lead pipeline', type: 'KANBAN', icon: 'IconLayoutKanban', position: 1, group: 'stage',
    columns: ['name', 'formType', 'product', 'phone', 'business', 'submittedAt'], filters: [salesFilter], onlyIfUnfiltered: true,
  },
];

const filtersOf = async (view) => list(await api(`viewFilters?viewId=${view.id}`), 'viewFilters');
const sortsOf = async (view) => list(await api(`viewSorts?viewId=${view.id}`), 'viewSorts');

for (const spec of VIEWS) {
  let view = (await viewsOf(lead)).find((v) => v.name === spec.name);
  const isNew = !view;
  if (view) console.log(`= view "${spec.name}"`);
  else {
    view = one(await api('views', {
      name: spec.name, objectMetadataId: lead.id, type: spec.type, icon: spec.icon, position: spec.position,
      ...(spec.group && { mainGroupByFieldMetadataId: id(spec.group) }),
      ...(spec.tabs && { shouldDisplayGroupsAsTabs: true }),
    }), 'view');
    console.log(`+ view "${spec.name}"`);
  }
  // an existing pipeline keeps whatever columns its users chose
  if (isNew || spec.name !== 'Lead pipeline') await addColumns(view, id, spec.columns);
  const filters = await filtersOf(view);
  if (!(spec.onlyIfUnfiltered && filters.length)) {
    for (const [name, value] of spec.filters ?? []) {
      if (filters.some((f) => f.fieldMetadataId === id(name))) continue;
      await api('viewFilters', { viewId: view.id, fieldMetadataId: id(name), operand: 'IS', value });
      console.log(`+ filter ${name} in "${spec.name}"`);
    }
  }
  const sorts = await sortsOf(view);
  for (const [name, direction] of spec.sorts ?? []) {
    if (sorts.some((s) => s.fieldMetadataId === id(name))) continue;
    await api('viewSorts', { viewId: view.id, fieldMetadataId: id(name), direction });
    console.log(`+ sort ${name} in "${spec.name}"`);
  }
}

// ---- dashboard ----

const TITLE = 'Sales analytics';
const filterOf = (name, value, operand = 'IS') => ({ fieldMetadataId: id(name), operand, value: Array.isArray(value) ? JSON.stringify(value) : value });
const where = (...extra) => ({ recordFilters: [filterOf('formType', SALES_FORMS), ...extra] });
const chart = (extra) => ({ timezone: 'Asia/Kolkata', firstDayOfTheWeek: 1, filter: where(...extra) });
// Twenty's PAST_n stops before the current day or month, so "the last n, up to now" is PAST_(n-1) or THIS_1.
const recent = (amount, unit) => {
  const all = randomUUID();
  const either = randomUUID();
  return {
    timezone: 'Asia/Kolkata',
    firstDayOfTheWeek: 1,
    filter: {
      recordFilters: [
        { id: randomUUID(), ...filterOf('formType', SALES_FORMS), recordFilterGroupId: all, positionInRecordFilterGroup: 0 },
        ...[`PAST_${amount - 1}_${unit}`, `THIS_1_${unit}`].map((value, position) =>
          ({ id: randomUUID(), ...filterOf('submittedAt', value, 'IS_RELATIVE'), recordFilterGroupId: either, positionInRecordFilterGroup: position })),
      ],
      recordFilterGroups: [
        { id: all, logicalOperator: 'AND' },
        { id: either, logicalOperator: 'OR', parentRecordFilterGroupId: all, positionInRecordFilterGroup: 1 },
      ],
    },
  };
};
const graph = (title, at, configuration) => ({ title, type: 'GRAPH', objectMetadataId: lead.id, at, configuration });
const count = () => ({ aggregateFieldMetadataId: id('id'), aggregateOperation: 'COUNT' });

const kpi = (title, at, extra = [], more = {}) =>
  graph(title, at, { ...chart(extra), configurationType: 'AGGREGATE_CHART', ...count(), displayDataLabel: true, ...more });
const bar = (title, at, field, more = {}, extra = []) => graph(title, at, {
  ...chart(extra), configurationType: 'BAR_CHART', layout: 'HORIZONTAL', ...count(), primaryAxisGroupByFieldMetadataId: id(field),
  primaryAxisOrderBy: 'VALUE_DESC', displayDataLabel: true, axisNameDisplay: 'NONE', color: 'turquoise', ...more,
});
const stack = (title, at, x, y, subField) => bar(title, at, x, {
  ...(subField && { primaryAxisGroupBySubFieldName: subField }),
  secondaryAxisGroupByFieldMetadataId: id(y), secondaryAxisOrderBy: 'FIELD_POSITION_ASC', groupMode: 'STACKED', displayLegend: true, color: 'auto',
});

const NOTE = "Assumed definition, not yet confirmed. A lead is 'Not followed' when a deadline in its Campaign Plan was missed. The compliance rate is under Reports in the sidebar.";
const at = (row, column, rowSpan, columnSpan) => ({ layoutMode: 'GRID', row, column, rowSpan, columnSpan });

// Twenty's frame widget refuses a host without a dot, so a local "localhost" address is written as 127.0.0.1.
// The key opens that one page without the password, which a browser cannot ask for inside a frame. Never print this.
const frameUrl = siteUrl && embedKey && `${siteUrl.replace(/\/\/localhost(?=[:/]|$)/, '//127.0.0.1')}/admin/insights/clarity?embed=1&key=${embedKey}`;
const heatUrl = frameUrl && frameUrl.replace('/admin/insights/clarity?', '/admin/insights/heatmaps?');
if (siteUrl && !embedKey) console.log('No CLARITY_EMBED_KEY: the Clarity frame is left as it is');

const TABS = [
  {
    title: 'Overview',
    widgets: [
      kpi('Leads, last 30 days', at(0, 0, 3, 3), [], recent(30, 'DAY')),
      kpi('New, not contacted', at(0, 3, 3, 3), [filterOf('stage', ['NEW'])]),
      kpi('Won, share of all leads', at(0, 6, 3, 3), [], { ratioAggregateConfig: { fieldMetadataId: id('stage'), optionValue: 'WON' } }),
      kpi('Average response, hours', at(0, 9, 3, 3), [], { aggregateFieldMetadataId: id('responseHours'), aggregateOperation: 'AVG' }),
      graph('Leads per week', at(3, 0, 6, 8), {
        ...recent(6, 'MONTH'), configurationType: 'LINE_CHART', ...count(),
        primaryAxisGroupByFieldMetadataId: id('submittedAt'), primaryAxisDateGranularity: 'WEEK', primaryAxisOrderBy: 'FIELD_ASC', color: 'turquoise',
      }),
      bar('Stage now', at(3, 8, 6, 4), 'stage', { primaryAxisOrderBy: 'FIELD_POSITION_ASC' }),
      graph('By product', at(9, 0, 6, 4), {
        ...chart([]), configurationType: 'PIE_CHART', groupByFieldMetadataId: id('product'), ...count(),
        orderBy: 'VALUE_DESC', displayLegend: true, showCenterMetric: true,
      }),
      bar('By form', at(9, 4, 6, 4), 'formType'),
      bar('By traffic source', at(9, 8, 6, 4), 'trafficSource'),
    ],
  },
  {
    title: 'Industries',
    widgets: [
      bar('Leads by industry', at(0, 0, 10, 6), 'industry'),
      stack('Industry by stage', at(0, 6, 10, 6), 'industry', 'stage'),
      stack('Industry by product', at(10, 0, 10, 12), 'industry', 'product'),
    ],
  },
  {
    title: 'Journey compliance',
    widgets: [
      {
        title: 'Assumed-definition note', type: 'STANDALONE_RICH_TEXT', at: at(0, 0, 2, 12),
        configuration: {
          configurationType: 'STANDALONE_RICH_TEXT',
          body: {
            blocknote: JSON.stringify([{ id: randomUUID(), type: 'paragraph', props: {}, content: [{ type: 'text', text: NOTE, styles: {} }], children: [] }]),
            markdown: NOTE,
          },
        },
      },
      kpi('Not followed, still open', at(2, 0, 3, 4), [filterOf('journeyStatus', ['BREACHED']), filterOf('stage', OPEN_STAGES)]),
      kpi('In progress', at(2, 4, 3, 4), [filterOf('journeyStatus', ['IN_PROGRESS'])]),
      kpi('Followed', at(2, 8, 3, 4), [filterOf('journeyStatus', ['FOLLOWED'])]),
      stack('Status by campaign', at(5, 0, 7, 6), 'campaignPlan', 'journeyStatus', 'name'),
      bar('What went wrong', at(5, 6, 7, 6), 'journeyIssues', {}, [filterOf('journeyStatus', ['BREACHED'])]),
      stack('Status by owner', at(12, 0, 10, 6), 'owner', 'journeyStatus', 'name.firstName'),
      stack('Status by industry', at(12, 6, 10, 6), 'industry', 'journeyStatus'),
    ],
  },
  {
    title: 'Website behaviour',
    widgets: frameUrl
      ? [{ title: 'Clarity', type: 'IFRAME', at: at(0, 0, 16, 12), configuration: { configurationType: 'IFRAME', url: frameUrl } }]
      : [],
  },
  {
    title: 'Heatmaps',
    widgets: heatUrl
      ? [{ title: 'Heatmaps', type: 'IFRAME', at: at(0, 0, 16, 12), configuration: { configurationType: 'IFRAME', url: heatUrl } }]
      : [],
  },
];

const findDashboard = async () => list((await rec('GET', 'dashboards?limit=60')).data, 'dashboards').find((d) => d.title === TITLE);
const tabsOf = async (layoutId) => list(await api(`pageLayoutTabs?pageLayoutId=${layoutId}`), 'pageLayoutTabs');
const widgetsOf = async (tabId) => list(await api(`pageLayoutWidgets?pageLayoutTabId=${tabId}`), 'pageLayoutWidgets');

async function fillLayout(layoutId) {
  const tabs = await tabsOf(layoutId);
  for (const [position, spec] of TABS.entries()) {
    let tab = tabs.find((t) => t.title === spec.title);
    if (!tab) {
      tab = one(await api('pageLayoutTabs', { title: spec.title, pageLayoutId: layoutId, position, layoutMode: 'GRID' }), 'pageLayoutTab');
      console.log(`+ tab "${spec.title}"`);
    }
    const have = new Map((await widgetsOf(tab.id)).map((w) => [w.title, w]));
    for (const { at: position_, ...widget } of spec.widgets) {
      const old = have.get(widget.title);
      if (old) {
        // a new website address or key has to reach the frame that is already there
        if (widget.type === 'IFRAME' && old.configuration?.url !== widget.configuration.url) {
          await api(`pageLayoutWidgets/${old.id}`, { configuration: widget.configuration }, 'PATCH');
          console.log(`~ widget "${widget.title}" address updated`);
        }
        continue;
      }
      await api('pageLayoutWidgets', { pageLayoutTabId: tab.id, position: position_, ...widget });
      console.log(`+ widget "${widget.title}"`);
    }
  }
}

let dashboard = await findDashboard();
if (dashboard) {
  console.log(`= dashboard "${TITLE}"`);
  if (rebuild) {
    for (const tab of await tabsOf(dashboard.pageLayoutId)) await api(`pageLayoutTabs/${tab.id}`, undefined, 'DELETE');
    console.log('- dashboard tabs');
  }
  await fillLayout(dashboard.pageLayoutId);
} else {
  const layout = one(await api('pageLayouts', { name: TITLE, type: 'DASHBOARD' }), 'pageLayout');
  try {
    await fillLayout(layout.id);
    await rec('POST', 'dashboards', { title: TITLE, pageLayoutId: layout.id }); // last, so a failure leaves no broken dashboard
  } catch (error) {
    await api(`pageLayouts/${layout.id}`, undefined, 'DELETE');
    throw error;
  }
  dashboard = await findDashboard();
  console.log(`+ dashboard "${TITLE}"`);
}

// ---- sidebar ----

const navItems = async () => (await gql('{ navigationMenuItems { id name type parentId viewId targetRecordId link } }')).navigationMenuItems;
const createNavItem = async (input) =>
  (await gql('mutation($input: CreateNavigationMenuItemInput!) { createNavigationMenuItem(input: $input) { id } }', { input })).createNavigationMenuItem;

const leadViews = await viewsOf(lead);
const viewNamed = (name) => leadViews.find((v) => v.name === name).id;
const dashboardObject = byName('dashboard');
const NAV = [
  { type: 'RECORD', name: TITLE, targetRecordId: dashboard.id, targetObjectMetadataId: dashboardObject.id },
  { type: 'VIEW', name: 'Leads by industry', viewId: viewNamed('Leads by industry') },
  { type: 'VIEW', name: 'Follow-up needed', viewId: viewNamed('Follow-up needed') },
  ...(siteUrl
    ? [['Reports', 'reports'], ['Journey compliance', 'journey'], ['Website behaviour', 'clarity'], ['Heatmaps', 'heatmaps']]
        .map(([name, page]) => ({ type: 'LINK', name, link: `${siteUrl}/admin/insights/${page}` }))
    : []),
];
// Twenty may not keep the name of a record or view item, so match on what it points at too.
const sameNav = (item, spec) =>
  item.type === spec.type &&
  (item.name === spec.name || (spec.viewId && item.viewId === spec.viewId) || (spec.targetRecordId && item.targetRecordId === spec.targetRecordId));

let items = await navItems();
let folder = items.find((i) => i.type === 'FOLDER' && i.name === 'Insights');
if (folder) console.log('= sidebar folder "Insights"');
else {
  folder = await createNavItem({ type: 'FOLDER', name: 'Insights', icon: 'IconChartBar' });
  console.log('+ sidebar folder "Insights"');
}
for (const [position, spec] of NAV.entries()) {
  if (items.some((i) => i.parentId === folder.id && sameNav(i, spec))) {
    console.log(`= sidebar "${spec.name}"`);
    continue;
  }
  await createNavItem({ ...spec, parentId: folder.id, position });
  console.log(`+ sidebar "${spec.name}"`);
}

// ---- permissions for the website key ----

const PERMISSIONS = [
  [person, true], [lead, true], [campaignPlan, false], [byName('timelineActivity'), false],
].map(([object, canUpdate]) => ({
  objectMetadataId: object.id, canReadObjectRecords: true, canUpdateObjectRecords: canUpdate, canSoftDeleteObjectRecords: false, canDestroyObjectRecords: false,
}));
const FLAGS = ['canReadObjectRecords', 'canUpdateObjectRecords', 'canSoftDeleteObjectRecords', 'canDestroyObjectRecords'];
const websiteRole = async () =>
  (await gql(`{ getRoles { id label objectPermissions { objectMetadataId ${FLAGS.join(' ')} } } }`)).getRoles.find((r) => r.label === 'Website');
const granted = (role) => PERMISSIONS.every((want) => {
  const have = role.objectPermissions?.find((p) => p.objectMetadataId === want.objectMetadataId);
  return have && FLAGS.every((flag) => Boolean(have[flag]) === want[flag]);
});

const role = await websiteRole();
if (!role) console.log('Create the Website role, then run this again');
else if (granted(role)) console.log('= Website role permissions');
else {
  // The mutation deletes whatever is left out of its input, so send back what someone added by hand.
  const others = (role.objectPermissions ?? []).filter((p) => !PERMISSIONS.some((want) => want.objectMetadataId === p.objectMetadataId));
  await gql(
    'mutation($i: UpsertObjectPermissionsInput!) { upsertObjectPermissions(upsertObjectPermissionsInput: $i) { objectMetadataId } }',
    { i: { roleId: role.id, objectPermissions: [...others, ...PERMISSIONS] } },
  );
  console.log('+ Website role permissions');
}

// ---- read back and compare ----

const missing = [];
const need = (ok, what) => ok || missing.push(what);

for (const [object, wanted] of [[campaignPlan, PLAN_FIELDS], [lead, [...FIELDS, ...RELATIONS]]]) {
  const have = new Set((await fieldsOf(object)).map((f) => f.name));
  for (const field of wanted) need(have.has(field.name), `field ${object.nameSingular}.${field.name}`);
}
need((await defaultPlans()).length, 'default campaign plan');
const finalViews = await viewsOf(lead);
for (const spec of VIEWS) {
  const view = finalViews.find((v) => v.name === spec.name);
  if (!need(view, `view "${spec.name}"`)) continue;
  if (!view) continue;
  const filters = await filtersOf(view);
  const sorts = await sortsOf(view);
  if (spec.onlyIfUnfiltered) need(filters.length, `filter in "${spec.name}"`);
  else for (const [name] of spec.filters ?? []) need(filters.some((f) => f.fieldMetadataId === id(name)), `filter ${name} in "${spec.name}"`);
  for (const [name] of spec.sorts ?? []) need(sorts.some((s) => s.fieldMetadataId === id(name)), `sort ${name} in "${spec.name}"`);
}
const finalDashboard = await findDashboard();
need(finalDashboard, `dashboard "${TITLE}"`);
if (finalDashboard) {
  const tabs = await tabsOf(finalDashboard.pageLayoutId);
  for (const spec of TABS) {
    const tab = tabs.find((t) => t.title === spec.title);
    need(tab, `tab "${spec.title}"`);
    const have = tab ? await widgetsOf(tab.id) : [];
    for (const widget of spec.widgets) {
      const found = have.find((w) => w.title === widget.title);
      need(found, `widget "${widget.title}"`);
      if (found && widget.type === 'IFRAME') need(found.configuration?.url === widget.configuration.url, `address of widget "${widget.title}"`);
    }
  }
}
items = await navItems();
for (const spec of NAV) need(items.some((i) => i.parentId === folder.id && sameNav(i, spec)), `sidebar "${spec.name}"`);
const finalRole = await websiteRole();
if (finalRole) need(granted(finalRole), 'Website role permissions');

if (missing.length) {
  console.error(`Missing after setup:\n  ${missing.join('\n  ')}`);
  process.exit(1);
}
console.log('= Done. Open Website Leads or the Insights folder in Twenty.');
