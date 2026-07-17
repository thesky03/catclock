// Wrestling Seat Finder — curated dataset
// Snapshot: 2026-04-30. Schedules and venues change; verify with ticket vendor.
// Sources: WWE.com, cbssports.com, sportbusy.com, f4wonline.com, tnawrestling.com,
//   postwrestling.com (April 2026 announcements).

const SNAPSHOT_DATE = '2026-04-30';

const promotions = {
  wwe: {
    id: 'wwe',
    name: 'WWE',
    fullName: 'World Wrestling Entertainment',
    tagline: 'Then, now, forever. Together.',
    palette: 'Red / Gold / Black',
  },
  aew: {
    id: 'aew',
    name: 'AEW',
    fullName: 'All Elite Wrestling',
    tagline: 'Where the best wrestle.',
    palette: 'Gold / Electric Blue / Black',
  },
  tna: {
    id: 'tna',
    name: 'TNA',
    fullName: 'TNA Wrestling',
    tagline: 'The home of professional wrestling.',
    palette: 'Silver / Navy / Red',
  },
};

// Venue templates: reusable arena layouts. Section fields:
//   id, label, tier (1 cheapest .. 5 ringside), rd (ring distance 0..1),
//   hc (hard-cam side), cs (camera side), ev (entrance visible),
//   sv (screen visible), ob (obstructed), x/y (SVG coords on 800x620 canvas)
const venueTemplates = {
  small_arena: {
    capacity: '~10,000',
    description: 'Compact arena; every seat is close to the action.',
    ring: { cx: 400, cy: 310, r: 55 },
    stage: { x: 280, y: 45, w: 240, h: 100 },
    sections: [
      { id: 'FLA', label: 'Floor Hard-Cam Right', tier: 5, rd: 0.05, hc: true,  cs: true,  ev: false, sv: true,  ob: false, x: 490, y: 400 },
      { id: 'FLB', label: 'Floor Hard-Cam Left',  tier: 5, rd: 0.05, hc: true,  cs: false, ev: false, sv: true,  ob: false, x: 310, y: 400 },
      { id: 'FLC', label: 'Floor Ramp Right',     tier: 5, rd: 0.05, hc: false, cs: false, ev: true,  sv: false, ob: false, x: 490, y: 240 },
      { id: 'FLD', label: 'Floor Ramp Left',      tier: 5, rd: 0.05, hc: false, cs: false, ev: true,  sv: false, ob: false, x: 310, y: 240 },
      { id: 'L101', label: '101 Lower Hard-Cam Center', tier: 4, rd: 0.30, hc: true,  cs: true,  ev: false, sv: true,  ob: false, x: 400, y: 470 },
      { id: 'L105', label: '105 Lower Hard-Cam Right',  tier: 3, rd: 0.35, hc: true,  cs: false, ev: false, sv: true,  ob: false, x: 555, y: 440 },
      { id: 'L110', label: '110 Lower Side Right',      tier: 3, rd: 0.35, hc: false, cs: false, ev: false, sv: true,  ob: false, x: 610, y: 310 },
      { id: 'L115', label: '115 Lower Ramp Right',      tier: 4, rd: 0.35, hc: false, cs: false, ev: true,  sv: false, ob: true,  x: 555, y: 180 },
      { id: 'L120', label: '120 Lower Ramp Left',       tier: 4, rd: 0.35, hc: false, cs: false, ev: true,  sv: false, ob: true,  x: 245, y: 180 },
      { id: 'L125', label: '125 Lower Side Left',       tier: 3, rd: 0.35, hc: false, cs: false, ev: false, sv: true,  ob: false, x: 190, y: 310 },
      { id: 'L130', label: '130 Lower Hard-Cam Left',   tier: 3, rd: 0.35, hc: true,  cs: false, ev: false, sv: true,  ob: false, x: 245, y: 440 },
      { id: 'U201', label: '201 Upper Hard-Cam',        tier: 2, rd: 0.70, hc: true,  cs: false, ev: false, sv: true,  ob: false, x: 400, y: 555 },
      { id: 'U210', label: '210 Upper Side Right',      tier: 1, rd: 0.80, hc: false, cs: false, ev: false, sv: true,  ob: false, x: 680, y: 310 },
      { id: 'U220', label: '220 Upper Behind Stage',    tier: 2, rd: 0.70, hc: false, cs: false, ev: true,  sv: true,  ob: false, x: 400, y: 25  },
      { id: 'U230', label: '230 Upper Side Left',       tier: 1, rd: 0.80, hc: false, cs: false, ev: false, sv: true,  ob: false, x: 120, y: 310 },
    ],
  },

  mid_arena: {
    capacity: '~17,000',
    description: 'Standard NBA/NHL-scale arena with lower, club, and upper decks.',
    ring: { cx: 400, cy: 310, r: 55 },
    stage: { x: 280, y: 45, w: 240, h: 100 },
    sections: [
      { id: 'FLA', label: 'Floor Hard-Cam Right', tier: 5, rd: 0.05, hc: true,  cs: true,  ev: false, sv: true,  ob: false, x: 490, y: 400 },
      { id: 'FLB', label: 'Floor Hard-Cam Left',  tier: 5, rd: 0.05, hc: true,  cs: false, ev: false, sv: true,  ob: false, x: 310, y: 400 },
      { id: 'FLC', label: 'Floor Ramp Right',     tier: 5, rd: 0.05, hc: false, cs: false, ev: true,  sv: false, ob: false, x: 490, y: 240 },
      { id: 'FLD', label: 'Floor Ramp Left',      tier: 5, rd: 0.05, hc: false, cs: false, ev: true,  sv: false, ob: false, x: 310, y: 240 },
      { id: 'L101', label: '101 Lower Hard-Cam Center', tier: 4, rd: 0.35, hc: true,  cs: true,  ev: false, sv: true,  ob: false, x: 400, y: 470 },
      { id: 'L105', label: '105 Lower Hard-Cam Right',  tier: 3, rd: 0.40, hc: true,  cs: false, ev: false, sv: true,  ob: false, x: 555, y: 440 },
      { id: 'L110', label: '110 Lower Side Right',      tier: 3, rd: 0.40, hc: false, cs: false, ev: false, sv: true,  ob: false, x: 610, y: 310 },
      { id: 'L115', label: '115 Lower Ramp Right',      tier: 4, rd: 0.40, hc: false, cs: false, ev: true,  sv: false, ob: true,  x: 555, y: 180 },
      { id: 'L120', label: '120 Lower Ramp Left',       tier: 4, rd: 0.40, hc: false, cs: false, ev: true,  sv: false, ob: true,  x: 245, y: 180 },
      { id: 'L125', label: '125 Lower Side Left',       tier: 3, rd: 0.40, hc: false, cs: false, ev: false, sv: true,  ob: false, x: 190, y: 310 },
      { id: 'L130', label: '130 Lower Hard-Cam Left',   tier: 3, rd: 0.40, hc: true,  cs: false, ev: false, sv: true,  ob: false, x: 245, y: 440 },
      { id: 'C201', label: 'Club 201 Hard-Cam',         tier: 3, rd: 0.55, hc: true,  cs: false, ev: false, sv: true,  ob: false, x: 400, y: 508 },
      { id: 'U301', label: '301 Upper Hard-Cam',        tier: 2, rd: 0.75, hc: true,  cs: false, ev: false, sv: true,  ob: false, x: 400, y: 570 },
      { id: 'U310', label: '310 Upper Side Right',      tier: 1, rd: 0.85, hc: false, cs: false, ev: false, sv: true,  ob: false, x: 690, y: 310 },
      { id: 'U320', label: '320 Upper Behind Stage',    tier: 2, rd: 0.75, hc: false, cs: false, ev: true,  sv: true,  ob: false, x: 400, y: 25  },
      { id: 'U330', label: '330 Upper Side Left',       tier: 1, rd: 0.85, hc: false, cs: false, ev: false, sv: true,  ob: false, x: 110, y: 310 },
    ],
  },

  stadium: {
    capacity: '~60,000+',
    description: 'Stadium show; floor and lower bowl close, upper deck far but on-camera.',
    ring: { cx: 400, cy: 350, r: 45 },
    stage: { x: 270, y: 45, w: 260, h: 100 },
    sections: [
      { id: 'RS1', label: 'Ringside Hard-Cam Right',   tier: 5, rd: 0.02, hc: true,  cs: true,  ev: false, sv: true,  ob: false, x: 470, y: 400 },
      { id: 'RS2', label: 'Ringside Hard-Cam Left',    tier: 5, rd: 0.02, hc: true,  cs: false, ev: false, sv: true,  ob: false, x: 330, y: 400 },
      { id: 'FL1', label: 'Floor Camera Right',        tier: 4, rd: 0.15, hc: true,  cs: true,  ev: false, sv: true,  ob: false, x: 510, y: 450 },
      { id: 'FL2', label: 'Floor Camera Left',         tier: 4, rd: 0.15, hc: true,  cs: false, ev: false, sv: true,  ob: false, x: 290, y: 450 },
      { id: 'FR1', label: 'Floor Ramp Right',          tier: 4, rd: 0.15, hc: false, cs: false, ev: true,  sv: false, ob: false, x: 490, y: 260 },
      { id: 'FR2', label: 'Floor Ramp Left',           tier: 4, rd: 0.15, hc: false, cs: false, ev: true,  sv: false, ob: false, x: 310, y: 260 },
      { id: 'L101', label: '101 Lower Hard-Cam',       tier: 3, rd: 0.45, hc: true,  cs: false, ev: false, sv: true,  ob: false, x: 400, y: 500 },
      { id: 'L120', label: '120 Lower Corner Right',   tier: 3, rd: 0.50, hc: false, cs: false, ev: false, sv: true,  ob: false, x: 615, y: 460 },
      { id: 'L140', label: '140 Lower Ramp',           tier: 4, rd: 0.50, hc: false, cs: false, ev: true,  sv: false, ob: true,  x: 400, y: 175 },
      { id: 'L160', label: '160 Lower Corner Left',    tier: 3, rd: 0.50, hc: false, cs: false, ev: false, sv: true,  ob: false, x: 185, y: 460 },
      { id: 'M201', label: '201 Mezz Hard-Cam',        tier: 2, rd: 0.65, hc: true,  cs: false, ev: false, sv: true,  ob: false, x: 400, y: 545 },
      { id: 'M220', label: '220 Mezz Side Right',      tier: 2, rd: 0.70, hc: false, cs: false, ev: false, sv: true,  ob: false, x: 695, y: 400 },
      { id: 'M240', label: '240 Mezz Behind Stage',    tier: 2, rd: 0.70, hc: false, cs: false, ev: true,  sv: true,  ob: false, x: 400, y: 25  },
      { id: 'U301', label: '301 Upper Hard-Cam',       tier: 1, rd: 0.90, hc: true,  cs: false, ev: false, sv: true,  ob: false, x: 400, y: 590 },
      { id: 'U320', label: '320 Upper Side Right',     tier: 1, rd: 0.95, hc: false, cs: false, ev: false, sv: true,  ob: false, x: 740, y: 400 },
      { id: 'U360', label: '360 Upper Side Left',      tier: 1, rd: 0.95, hc: false, cs: false, ev: false, sv: true,  ob: false, x: 60,  y: 400 },
    ],
  },
};

const venues = {
  usbank:        { id: 'usbank',        name: 'U.S. Bank Stadium',        city: 'Minneapolis, MN',      template: 'stadium' },
  gainbridge:    { id: 'gainbridge',    name: 'Gainbridge Fieldhouse',    city: 'Indianapolis, IN',     template: 'mid_arena' },
  smoothieking:  { id: 'smoothieking',  name: 'Smoothie King Center',     city: 'New Orleans, LA',      template: 'mid_arena' },
  statefarm:     { id: 'statefarm',     name: 'State Farm Arena',         city: 'Atlanta, GA',          template: 'mid_arena' },
  kingdom:       { id: 'kingdom',       name: 'Kingdom Arena',            city: 'Riyadh, Saudi Arabia', template: 'mid_arena' },
  allegiant:     { id: 'allegiant',     name: 'Allegiant Stadium',        city: 'Las Vegas, NV',        template: 'stadium' },
  unipol:        { id: 'unipol',        name: 'Unipol Arena',             city: 'Bologna, Italy',       template: 'mid_arena' },
  wembley:       { id: 'wembley',       name: 'Wembley Stadium',          city: 'London, England',      template: 'stadium' },
  agganis:       { id: 'agganis',       name: 'Agganis Arena',            city: 'Boston, MA',           template: 'small_arena' },
  wintrust:      { id: 'wintrust',      name: 'Wintrust Arena',           city: 'Chicago, IL',          template: 'small_arena' },
  yuengling:     { id: 'yuengling',     name: 'Yuengling Center',         city: 'Tampa, FL',            template: 'small_arena' },
  rogersplace:   { id: 'rogersplace',   name: 'Rogers Place',             city: 'Edmonton, AB',         template: 'mid_arena' },
  unitedcenter:  { id: 'unitedcenter',  name: 'United Center',            city: 'Chicago, IL',          template: 'mid_arena' },
  barclays:      { id: 'barclays',      name: 'Barclays Center',          city: 'Brooklyn, NY',         template: 'mid_arena' },
  aac:           { id: 'aac',           name: 'American Airlines Center', city: 'Dallas, TX',           template: 'mid_arena' },
  kiaforum:      { id: 'kiaforum',      name: 'Kia Forum',                city: 'Inglewood, CA',        template: 'mid_arena' },
  climatepledge: { id: 'climatepledge', name: 'Climate Pledge Arena',     city: 'Seattle, WA',          template: 'mid_arena' },
  dailysplace:   { id: 'dailysplace',   name: "Daily's Place",            city: 'Jacksonville, FL',     template: 'small_arena' },
  vibrant:       { id: 'vibrant',       name: 'Vibrant Arena at the MARK',city: 'Moline, IL',           template: 'small_arena' },
  gassouth:      { id: 'gassouth',      name: 'Gas South Arena',          city: 'Duluth, GA',           template: 'small_arena' },
  frostbank:     { id: 'frostbank',     name: 'Frost Bank Center',        city: 'San Antonio, TX',      template: 'mid_arena' },
  kiacenter:     { id: 'kiacenter',     name: 'Kia Center',               city: 'Orlando, FL',          template: 'mid_arena' },
};

// Events May–Dec 2026. type: PLE (WWE), PPV (AEW/TNA), TV (weekly taping).
// tentative: date/venue not yet officially confirmed by promotion as of snapshot.
const events = [
  // --------- WWE ---------
  { id: 'wwe-raw-0518',       promotion: 'wwe', name: 'Monday Night Raw',        type: 'TV',  date: '2026-05-18', venueId: 'barclays' },
  { id: 'wwe-sd-0522',        promotion: 'wwe', name: 'Friday Night SmackDown',  type: 'TV',  date: '2026-05-22', venueId: 'aac' },
  { id: 'wwe-nxt-0526',       promotion: 'wwe', name: 'NXT',                     type: 'TV',  date: '2026-05-26', venueId: 'kiacenter' },
  { id: 'wwe-raw-0608',       promotion: 'wwe', name: 'Monday Night Raw',        type: 'TV',  date: '2026-06-08', venueId: 'kiaforum' },
  { id: 'wwe-sd-0703',        promotion: 'wwe', name: 'Friday Night SmackDown',  type: 'TV',  date: '2026-07-03', venueId: 'climatepledge' },
  { id: 'wwe-summerslam-n1',  promotion: 'wwe', name: 'SummerSlam (Night 1)',    type: 'PLE', date: '2026-08-01', venueId: 'usbank' },
  { id: 'wwe-summerslam-n2',  promotion: 'wwe', name: 'SummerSlam (Night 2)',    type: 'PLE', date: '2026-08-02', venueId: 'usbank' },
  { id: 'wwe-italy',          promotion: 'wwe', name: 'Clash in Italy',          type: 'PLE', date: '2026-08-15', venueId: 'unipol', tentative: true },
  { id: 'wwe-mitb',           promotion: 'wwe', name: 'Money in the Bank',       type: 'PLE', date: '2026-09-13', venueId: 'smoothieking' },
  { id: 'wwe-wrestlepalooza', promotion: 'wwe', name: 'Wrestlepalooza',          type: 'PLE', date: '2026-09-20', venueId: 'gainbridge' },
  { id: 'wwe-bad-blood',      promotion: 'wwe', name: 'Bad Blood',               type: 'PLE', date: '2026-10-05', venueId: 'statefarm' },
  { id: 'wwe-crown-jewel',    promotion: 'wwe', name: 'Crown Jewel',             type: 'PLE', date: '2026-10-31', venueId: 'kingdom', tentative: true },
  { id: 'wwe-svs',            promotion: 'wwe', name: 'Survivor Series: WarGames', type: 'PLE', date: '2026-11-28', venueId: 'allegiant' },
  { id: 'wwe-raw-1214',       promotion: 'wwe', name: 'Monday Night Raw',        type: 'TV',  date: '2026-12-14', venueId: 'unitedcenter' },

  // --------- AEW ---------
  { id: 'aew-dyn-0520',       promotion: 'aew', name: 'Dynamite',                type: 'TV',  date: '2026-05-20', venueId: 'dailysplace' },
  { id: 'aew-col-0530',       promotion: 'aew', name: 'Collision',               type: 'TV',  date: '2026-05-30', venueId: 'vibrant' },
  { id: 'aew-forbidden',      promotion: 'aew', name: 'Forbidden Door',          type: 'PPV', date: '2026-06-14', venueId: 'kiaforum' },
  { id: 'aew-dyn-0617',       promotion: 'aew', name: 'Dynamite',                type: 'TV',  date: '2026-06-17', venueId: 'climatepledge' },
  { id: 'aew-all-in-london',  promotion: 'aew', name: 'All In: London',          type: 'PPV', date: '2026-08-30', venueId: 'wembley' },
  { id: 'aew-all-out',        promotion: 'aew', name: 'All Out',                 type: 'PPV', date: '2026-09-06', venueId: 'unitedcenter', tentative: true },
  { id: 'aew-wrestledream',   promotion: 'aew', name: 'WrestleDream',            type: 'PPV', date: '2026-10-18', venueId: 'climatepledge', tentative: true },
  { id: 'aew-full-gear',      promotion: 'aew', name: 'Full Gear',               type: 'PPV', date: '2026-11-21', venueId: 'barclays', tentative: true },
  { id: 'aew-dyn-1209',       promotion: 'aew', name: 'Dynamite',                type: 'TV',  date: '2026-12-09', venueId: 'kiacenter' },
  { id: 'aew-worlds-end',     promotion: 'aew', name: 'Worlds End',              type: 'PPV', date: '2026-12-27', venueId: 'aac', tentative: true },

  // --------- TNA ---------
  { id: 'tna-impact-0507',    promotion: 'tna', name: 'iMPACT!',                 type: 'TV',  date: '2026-05-07', venueId: 'frostbank' },
  { id: 'tna-impact-0521',    promotion: 'tna', name: 'iMPACT!',                 type: 'TV',  date: '2026-05-21', venueId: 'gassouth' },
  { id: 'tna-slammiversary',  promotion: 'tna', name: 'Slammiversary',           type: 'PPV', date: '2026-06-28', venueId: 'agganis' },
  { id: 'tna-impact-0723',    promotion: 'tna', name: 'iMPACT!',                 type: 'TV',  date: '2026-07-23', venueId: 'kiacenter' },
  { id: 'tna-chicago-ppv',    promotion: 'tna', name: 'TNA PPV: Chicago',        type: 'PPV', date: '2026-08-23', venueId: 'wintrust' },
  { id: 'tna-bfg',            promotion: 'tna', name: 'Bound for Glory',         type: 'PPV', date: '2026-10-11', venueId: 'yuengling' },
  { id: 'tna-edmonton-ppv',   promotion: 'tna', name: 'TNA PPV: Edmonton',       type: 'PPV', date: '2026-11-15', venueId: 'rogersplace' },
  { id: 'tna-impact-1210',    promotion: 'tna', name: 'iMPACT!',                 type: 'TV',  date: '2026-12-10', venueId: 'gassouth' },
];

window.WSF = { SNAPSHOT_DATE, promotions, venueTemplates, venues, events };
