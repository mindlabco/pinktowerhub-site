/* Pink Tower Hub app - plain JS, Supabase backend (Canada Central) */
(() => {
const sb = window.supabase.createClient(HUB.supabaseUrl, HUB.supabaseKey);
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const tm = s => new Date(s).toLocaleTimeString('en-CA', {hour:'numeric', minute:'2-digit'});
const dt = s => new Date(s).toLocaleDateString('en-CA', {month:'short', day:'numeric'});
const money = n => Number(n||0).toLocaleString('en-CA', {style:'currency', currency:'CAD', maximumFractionDigits:0});
const COL = ['#00a862','#3b82f6','#d97706','#9333ea','#ec4899','#0891b2','#65a30d','#dc2626'];
const colFor = id => COL[[...String(id)].reduce((a,c)=>a+c.charCodeAt(0),0) % COL.length];
const initials = s => (s.first_name?.[0]||'') + (s.last_name?.[0]||'');
const sName = s => s ? `${s.preferred_name || s.first_name} ${s.last_name}` : '';
const av = (s, n=52) => `<div class="av" style="background:${colFor(s.id)};width:${n}px;height:${n}px;font-size:${n/2.6}px">${esc(initials(s))}</div>`;

const P = {
  log:'<path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5"/>', sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  photo:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M21 17l-5-5-8 7"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', chat:'<path d="M4 5h16v11H9l-5 4z"/>',
  heart:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>', food:'<path d="M7 3v8a2 2 0 0 0 4 0V3M9 11v10M16 3c-2 2-2 7 0 8v10"/>',
  book:'<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6M20 4v14h-6"/>', award:'<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/>',
  bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/>', news:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/>',
  users:'<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0M16 4a3 3 0 0 1 0 6M21 20a6 6 0 0 0-4-5.6"/>', chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  file:'<path d="M6 2h9l5 5v15H6zM14 2v6h6"/>', shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>', money:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
  card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>', phone:'<path d="M5 3h4l2 5-3 2a11 11 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  school:'<path d="M3 10l9-6 9 6v10H3zM9 20v-6h6v6"/>', work:'<path d="M4 17l6-10 4 6 2-3 4 7z"/>', meal:'<path d="M7 3v8a2 2 0 0 0 4 0V3M9 11v10M16 3c-2 2-2 7 0 8v10"/>',
  rest:'<path d="M20 15A8 8 0 1 1 9 4a7 7 0 0 0 11 11z"/>', outdoor:'<path d="M12 3l6 9h-4l4 6H6l4-6H6zM12 18v3"/>', toilet:'<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
  mood:'<circle cx="12" cy="12" r="9"/><path d="M8 14a5 5 0 0 0 8 0M9 9h.01M15 9h.01"/>', medication:'<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-45 12 12)"/>',
  note:'<path d="M4 20l4-1 11-11-3-3L5 16z"/>', class:'<path d="M3 21V8l9-5 9 5v13M9 21v-6h6v6"/>'
};
const ic = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]||P.note}</svg>`;
const EMPTY_ART = ['tower','beads','golden','rods','stair','globe','cylinders','letter'];
const empty = t => `<div class="empty"><svg viewBox="0 0 120 120" aria-hidden="true"><use href="#sk-${EMPTY_ART[t.length % EMPTY_ART.length]}"/></svg>${esc(t)}</div>`;

const toast = m => { const t = $('toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(toast.h); toast.h = setTimeout(() => t.style.display = 'none', 2800); };
const dlg = html => { $('dlgbody').innerHTML = html; const d = $('dlg'); try { d.showModal(); } catch(e) { d.setAttribute('open',''); } };
const closeDlg = () => { const d = $('dlg'); try { d.close(); } catch(e) { d.removeAttribute('open'); } };
const fail = e => { console.error(e); toast(e?.message || 'Something went wrong'); };
async function run(p) { const { data, error } = await p; if (error) throw error; return data; }

const S = { user:null, name:'', mems:[], school:null, role:null, isAdmin:false, tab:null, students:[], classes:[], kids:[], sel:null, act:null, opt:null, range:'week', thread:null, classId:null, fy:null, subs:[] };

const AREAS = { Casa:['Practical life','Sensorial','Language','Mathematics','Culture'], other:['Language','Mathematics','Science and technology','Social studies','The arts','Health and physical education','French'] };
const LOG = { work:['Chose work','Finished work','Repeated work'], meal:['Ate all','Ate some','Ate none'], rest:['Slept','Rested, no sleep'], outdoor:['Played well','Stayed in'], toilet:['Dry','Changed','Used toilet'], mood:['Happy','Calm','Tired','Upset'], medication:['Given as per plan'], note:['Note for family'] };
const LOGL = { work:'Work', meal:'Meal', rest:'Rest', outdoor:'Outdoor', toilet:'Toilet', mood:'Mood', medication:'Medication', note:'Note' };
const AWARDS = ['Grace and Courtesy','Peacemaker','Reading Milestone','Helper of the Week','Perfect Attendance','Kindness','Curiosity'];
const ALLERGENS = ['Peanut','Tree nut','Dairy','Egg','Wheat','Soy','Fish','Shellfish','Sesame'];
const TPL = { 'Lockdown':'LOCKDOWN. Children are safe with staff. Do not come to the school or call. Wait for the next update.', 'Hold and secure':'HOLD AND SECURE: police activity nearby. Doors are locked and classes continue inside.', 'Weather closure':'The school is closing early due to weather. Please pick up your child by 1:30 pm.', 'Early closure':'The school is closing early today. Please pick up your child by 2 pm.', 'All clear':'ALL CLEAR. Normal routines have resumed. Thank you.' };
const fyNow = () => { const d = new Date(); const y = d.getMonth() >= 8 ? d.getFullYear() : d.getFullYear() - 1; return `${y}-${String(y+1).slice(2)}`; };

/* ---------------- Tabs by role ---------------- */
const TABS = {
  parent: [['today','Today','sun'],['photos','Photos & video','photo'],['inbox','Messages','mail'],['chat','Class chat','chat'],['learning','Learning','book'],['health','Health','heart'],['meals','Meals','food'],['news','News','news']],
  teacher: [['class','My class','class'],['inbox','Inbox','mail'],['chat','Class chat','chat'],['upload','Photos & video','photo'],['reports','Report cards','file'],['awards','Awards','award'],['curric','Curriculum','book'],['news','News','news'],['mycontact','My contact','phone']],
  principal: [['overview','Today','chart'],['class','Daily log','class'],['students','Students','users'],['import','Import','file'],['people','People','mail'],['alerts','Alerts','bell'],['reports','Report cards','file'],['inbox','Inbox','mail'],['chat','Class chat','chat'],['meals','Meals','food'],['news','News','news'],['budget','Budget','money'],['staff','Staff contacts','phone'],['awards','Awards','award'],['curric','Curriculum','book'],['billing','Billing','card'],['audit','Audit log','shield']],
  office: [['students','Students','users'],['import','Import','file'],['people','People','mail'],['healthreq','Health changes','heart'],['meals','Meals','food'],['alerts','Alerts','bell'],['news','News','news'],['budget','Budget','money'],['staff','Staff contacts','phone']],
  it: [['audit','Audit log','shield'],['access','Access','users']],
  mindlab: [['schools','Schools','school'],['waivers','Fee waivers','card']]
};

/* ---------------- Auth ---------------- */
function authView() {
  $('hdr').innerHTML = ''; $('who').textContent = 'Data stored in Canada'; $('alertbar').style.display = 'none';
  const signup = location.hash === '#signup';
  $('root').innerHTML = `<div class="auth fade"><div class="card"><svg viewBox="0 0 120 120" aria-hidden="true" style="width:84px;height:84px;display:block;margin:-6px auto 4px"><use href="#sk-tower"/></svg>
    <h2 style="font-size:26px;text-align:center">${signup ? 'Start your school' : 'Sign in'}</h2>
    <p class="small">${signup ? 'Enter your email. We will send you a sign-in link. After that you can set up your school with a 30-day free trial.' : 'Enter your email and we will send you a sign-in link. No password needed.'}</p>
    <form id="f1"><label for="em">Email</label><input id="em" type="email" autocomplete="email" required>
    <div class="row"><button class="pri" style="flex:1">Email me a sign-in link</button></div></form>
    <form id="f2" hidden><p><b>Check your email</b> and tap the sign-in link. You can close this page.</p><p class="small">If your email shows a code instead, enter it here.</p><label for="code">Code from your email</label><input id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="10" required>
    <div class="row"><button type="button" id="back">Back</button><button class="pri" style="flex:1">Sign in</button></div></form>
  </div><p class="small" style="text-align:center"><a href="/">About Pink Tower Hub</a></p></div>`;
  $('f1').onsubmit = async e => { e.preventDefault(); const email = $('em').value.trim();
    try { await run(sb.auth.signInWithOtp({ email, options:{ shouldCreateUser:true, emailRedirectTo: location.origin + '/app' } })); $('f1').hidden = true; $('f2').hidden = false; $('code').focus(); toast('Sign-in link sent. Check your email.'); } catch(err) { fail(err); } };
  $('back').onclick = () => { $('f2').hidden = true; $('f1').hidden = false; };
  $('f2').onsubmit = async e => { e.preventDefault();
    try { await run(sb.auth.verifyOtp({ email:$('em').value.trim(), token:$('code').value.trim(), type:'email' })); } catch(err) { fail(err); } };
}

async function boot() {
  const { data:{ session } } = await sb.auth.getSession();
  if (!session) return authView();
  S.user = session.user; S.name = S.user.user_metadata?.name || '';
  if (!S.name) return nameView();
  try { await run(sb.rpc('accept_invites', { p_display_name: S.name })); } catch(e) { console.warn(e); }
  const pa = await sb.from('platform_admins').select('user_id').eq('user_id', S.user.id);
  S.isAdmin = !!pa.data?.length;
  S.mems = await run(sb.from('memberships').select('school_id,role,schools(name,plan,status,trial_ends)').eq('user_id', S.user.id));
  if (!S.mems.length && !S.isAdmin) return createSchoolView();
  let saved = null; try { saved = JSON.parse(localStorage.getItem('hub.ctx')); } catch(e) {}
  const pick = S.mems.find(m => saved && m.school_id === saved.s && m.role === saved.r) || S.mems[0];
  if (pick) { S.school = pick.school_id; S.role = pick.role; } else { S.role = 'mindlab'; }
  await enterSchool();
}

function nameView() {
  $('root').innerHTML = `<div class="auth fade"><div class="card"><h2 style="font-size:26px">Welcome!</h2><p class="small">What should we call you? Families and staff will see this name.</p>
  <form id="nf"><label for="nm">Your name</label><input id="nm" autocomplete="name" required placeholder="e.g. Ms. Diaz or Wei Chen"><div class="row"><button class="pri" style="flex:1">Continue</button></div></form></div></div>`;
  $('nf').onsubmit = async e => { e.preventDefault(); try { await run(sb.auth.updateUser({ data:{ name:$('nm').value.trim() } })); boot(); } catch(err) { fail(err); } };
}

function createSchoolView() {
  hdr();
  $('root').innerHTML = `<div class="auth fade" style="max-width:560px"><div class="card">
  <h2 style="font-size:26px">Set up your school</h2><p class="small">You will be the principal account. Your 30-day free trial starts today. No payment needed now.</p>
  <p class="small">Joining an existing school? Ask the school office to invite <b>${esc(S.user.email)}</b>, then sign in again.</p>
  <form id="cs"><label for="sn">School name</label><input id="sn" required>
  <label for="sc">City</label><input id="sc" required value="">
  <label>Plan after the trial</label>
  <div class="opts" role="radiogroup"><button type="button" class="opt" data-plan="monthly" aria-pressed="false">Monthly · $${HUB.priceMonthly} CAD</button><button type="button" class="opt" data-plan="annual" aria-pressed="true">Yearly · $${HUB.priceAnnual} CAD (save 20%)</button></div>
  <p class="small">Can't afford it? Start the trial, then apply for a fee waiver from the Billing tab.</p>
  <div class="row"><button class="pri" style="flex:1">Create my school</button></div></form></div></div>`;
  let plan = 'annual';
  document.querySelectorAll('[data-plan]').forEach(b => b.onclick = () => { plan = b.dataset.plan; document.querySelectorAll('[data-plan]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('cs').onsubmit = async e => { e.preventDefault();
    try { const id = await run(sb.rpc('create_school', { p_name:$('sn').value.trim(), p_city:$('sc').value.trim(), p_plan:plan, p_display_name:S.name }));
      await run(sb.from('classes').insert({ school_id:id, name:'Casa 1', level:'Casa' }));
      localStorage.setItem('hub.ctx', JSON.stringify({ s:id, r:'principal' })); toast('Your school is ready.'); boot(); } catch(err) { fail(err); } };
}

function hdr() {
  const opts = S.mems.map(m => `<option value="${m.school_id}|${m.role}" ${m.school_id===S.school&&m.role===S.role?'selected':''}>${esc(m.schools?.name)} · ${m.role}</option>`).join('') + (S.isAdmin ? `<option value="|mindlab" ${S.role==='mindlab'?'selected':''}>Mindlab admin</option>` : '');
  $('hdr').innerHTML = `${(S.mems.length > 1 || S.isAdmin) ? `<select id="ctx" aria-label="Switch school or role">${opts}</select>` : ''}<button id="out">Sign out</button>`;
  $('who').textContent = S.user ? `${S.name} · ${S.role === 'mindlab' ? 'Mindlab admin' : (S.mems.find(m=>m.school_id===S.school)?.schools?.name || '')}` : '';
  $('out').onclick = async () => { await sb.auth.signOut(); localStorage.removeItem('hub.ctx'); location.reload(); };
  if ($('ctx')) $('ctx').onchange = e => { const [s, r] = e.target.value.split('|'); S.school = s || null; S.role = r; localStorage.setItem('hub.ctx', JSON.stringify({ s, r })); enterSchool(); };
}

async function enterSchool() {
  S.subs.forEach(c => sb.removeChannel(c)); S.subs = [];
  hdr();
  $('root').innerHTML = `<main><nav id="tabs" aria-label="Sections"></nav><section id="view" aria-live="polite"></section></main>`;
  S.tab = TABS[S.role][0][0]; S.sel = S.act = S.opt = null; S.fy = fyNow();
  if (S.school) {
    S.classes = await run(sb.from('classes').select('*').eq('school_id', S.school).order('name'));
    S.students = await run(sb.from('students').select('*').eq('school_id', S.school).eq('active', true).order('first_name'));
    if (S.role === 'parent') { const g = await run(sb.from('guardians').select('student_id').eq('user_id', S.user.id).eq('school_id', S.school)); S.kids = S.students.filter(s => g.some(x => x.student_id === s.id)); S.sel = S.kids[0]?.id || null; }
    S.classId = S.role === 'parent' ? (S.kids[0]?.class_id || null) : (S.classes[0]?.id || null);
    S.health = {}; (await run(sb.from('health').select('*').eq('school_id', S.school))).forEach(h => S.health[h.student_id] = h);
    const ch = sb.channel('school-' + S.school)
      .on('postgres_changes', { event:'INSERT', schema:'public', table:'alerts', filter:`school_id=eq.${S.school}` }, () => alerts())
      .on('postgres_changes', { event:'INSERT', schema:'public', table:'daily_logs', filter:`school_id=eq.${S.school}` }, () => { if (S.tab === 'today') draw(); })
      .on('postgres_changes', { event:'INSERT', schema:'public', table:'messages', filter:`school_id=eq.${S.school}` }, () => { if (S.tab === 'inbox') draw(); })
      .on('postgres_changes', { event:'INSERT', schema:'public', table:'class_posts', filter:`school_id=eq.${S.school}` }, () => { if (S.tab === 'chat') draw(); })
      .subscribe();
    S.subs.push(ch);
    alerts(); trialBanner();
  }
  drawTabs(); draw();
}

function trialBanner() {
  const m = S.mems.find(x => x.school_id === S.school); const s = m?.schools; if (!s || S.role !== 'principal') return;
  if (s.status === 'trial') { const days = Math.ceil((new Date(s.trial_ends) - new Date()) / 864e5); if (days <= 7) toast(`Free trial: ${Math.max(days,0)} days left. See Billing.`); }
}

async function alerts() {
  if (!S.school) return;
  const a = await run(sb.from('alerts').select('*').eq('school_id', S.school).eq('active', true).order('created_at', { ascending:false }).limit(1));
  const bar = $('alertbar'); if (!a.length) { bar.style.display = 'none'; return; }
  const k = await run(sb.from('alert_acks').select('alert_id').eq('alert_id', a[0].id).eq('user_id', S.user.id));
  if (k.length) { bar.style.display = 'none'; return; }
  $('alerttext').textContent = '⚠ ' + a[0].message; bar.style.display = 'block';
  $('ack').onclick = async () => { try { await run(sb.from('alert_acks').insert({ alert_id:a[0].id, school_id:S.school })); bar.style.display = 'none'; } catch(e) { fail(e); } };
}

function drawTabs() { $('tabs').innerHTML = TABS[S.role].map(([k,l,i]) => `<button data-tab="${k}" aria-current="${S.tab===k}">${ic(i)}<span>${l}</span></button>`).join(''); }
async function draw() {
  const v = $('view'); if (!v) return;
  try { const html = await V[S.tab](); v.innerHTML = `<div class="fade">${html}</div>`; if (A[S.tab]) A[S.tab](); }
  catch(e) { fail(e); v.innerHTML = empty('Could not load this page. Please try again.'); }
}
const kid = id => S.students.find(s => s.id === id);
const tags = st => { const h = S.health[st.id]; if (!h) return ''; return (h.allergies||[]).map(a => `<span class="tag t-red">${esc(a)}</span>`).join('') + (h.conditions ? `<span class="tag t-amb">Medical</span>` : '') + (h.diet ? `<span class="tag t-g">${esc(h.diet)}</span>` : ''); };
const kidPicker = () => S.kids.length > 1 ? `<div class="seg">${S.kids.map(k => `<button data-kidsel="${k.id}" aria-pressed="${S.sel===k.id}">${esc(k.preferred_name||k.first_name)}</button>`).join('')}</div>` : '';
const noKid = () => empty('No child is linked to your account yet. Ask the school office to send you an invite for your child.');

/* ---------------- Views ---------------- */
const V = {}, A = {};

V.today = async () => {
  const k = kid(S.sel); if (!k) return noKid();
  const start = new Date(); start.setHours(0,0,0,0);
  const logs = await run(sb.from('daily_logs').select('*').eq('student_id', k.id).gte('logged_at', start.toISOString()).order('logged_at'));
  const meals = logs.filter(l => l.kind === 'meal'), mood = [...logs].reverse().find(l => l.kind === 'mood'), rest = logs.filter(l => l.kind === 'rest');
  return `${kidPicker()}<div class="card" style="background:var(--mist);display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:14px">${av(k,60)}<div><h2>${esc(k.preferred_name||k.first_name)}'s day</h2><div class="small">${esc(S.classes.find(c=>c.id===k.class_id)?.name||'')}</div><div>${tags(k)}</div></div></div>
  <div class="grid" style="margin-bottom:14px"><div class="card"><div class="small">Mood</div><div class="big">${esc(mood?.choice || '—')}</div></div><div class="card"><div class="small">Meals</div><div class="big">${meals.length ? esc(meals[meals.length-1].choice) : '—'}</div></div><div class="card"><div class="small">Rest</div><div class="big">${rest.length ? esc(rest[0].choice) : '—'}</div></div></div>
  <div class="card"><h3>Timeline</h3>${logs.length ? `<ul class="tl">${logs.map(l => `<li><span class="small">${tm(l.logged_at)}</span><span class="ic">${ic(l.kind)}</span><span><b>${LOGL[l.kind]}:</b> ${esc(l.choice||'')}${l.detail ? '. ' + esc(l.detail) : ''}</span></li>`).join('')}</ul>` : empty('Nothing logged yet today. Entries appear here as soon as the teacher saves them.')}</div>`;
};

V.class = async () => {
  const studs = S.students.filter(s => !S.classId || s.class_id === S.classId);
  const start = new Date(); start.setHours(0,0,0,0);
  const logs = await run(sb.from('daily_logs').select('student_id').eq('school_id', S.school).gte('logged_at', start.toISOString()));
  const cnt = id => logs.filter(l => l.student_id === id).length;
  const k = S.sel && kid(S.sel);
  return `<h2>Daily log</h2><p class="sub">Step ${k ? (S.act ? 3 : 2) : 1} of 3 · ${k ? (S.act ? 'Pick one, then save' : 'Tap what happened') : 'Tap a child'}</p>
  ${S.classes.length > 1 ? `<div class="seg">${S.classes.map(c => `<button data-cls="${c.id}" aria-pressed="${S.classId===c.id}">${esc(c.name)}</button>`).join('')}</div>` : ''}
  ${studs.length ? `<div class="kids">${studs.map(s => `<button class="kid" data-kid="${s.id}" aria-pressed="${S.sel===s.id}">${av(s)}<b>${esc(s.preferred_name||s.first_name)}</b><span>${tags(s)}</span><span class="small">${cnt(s.id)} today</span></button>`).join('')}</div>` : empty('No students in this class yet. The office can add them under Students.')}
  ${k ? `<div class="acts">${Object.keys(LOG).map(a => `<button data-act="${a}" class="${S.act===a?'pri':''}">${ic(a)}${LOGL[a]}</button>`).join('')}</div>` : ''}
  ${S.act ? `<div class="opts">${LOG[S.act].map(o => `<button class="opt" data-opt="${esc(o)}" aria-pressed="${S.opt===o}">${esc(o)}</button>`).join('')}</div><div class="row"><input id="logdetail" placeholder="Extra detail (optional)" aria-label="Extra detail"><button class="pri" id="savelog" ${S.opt?'':'disabled'}>Save</button></div>` : ''}`;
};
A.class = () => { const b = $('savelog'); if (b) b.onclick = async () => { try { await run(sb.from('daily_logs').insert({ school_id:S.school, student_id:S.sel, kind:S.act, choice:S.opt, detail:$('logdetail').value.trim() || null })); toast(`Saved. ${kid(S.sel).first_name}'s family can see it now.`); S.sel = S.act = S.opt = null; draw(); } catch(e) { fail(e); } }; };


const rangeLabel=(r,ref=new Date())=>{const d=new Date(ref);d.setHours(12,0,0,0);const L='en-CA';
 if(r==='day')return d.toLocaleDateString(L,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
 if(r==='week'){const m=new Date(d);m.setDate(d.getDate()-((d.getDay()+6)%7));const f=new Date(m);f.setDate(m.getDate()+4);
  const sameM=m.getMonth()===f.getMonth();return 'Week of '+m.toLocaleDateString(L,{month:'long',day:'numeric'})+' to '+(sameM?f.getDate():f.toLocaleDateString(L,{month:'long',day:'numeric'}))+', '+f.getFullYear();}
 if(r==='month')return d.toLocaleDateString(L,{month:'long',year:'numeric'});
 const y=d.getMonth()>=8?d.getFullYear():d.getFullYear()-1;return 'School year '+y+'–'+String(y+1).slice(2)+' (September to June)';};
const dateBar=t=>`<div style="display:flex;gap:10px;align-items:center;background:var(--mist);border:1px solid var(--g);border-radius:14px;padding:12px 14px;margin:0 0 12px"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="color:var(--g);flex:none"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg><div><div style="font-size:13px;opacity:.75">Showing</div><b style="font-size:18px">${t}</b></div></div>`;

V.photos = async () => {
  const k = kid(S.sel); if (!k) return noKid();
  const from = new Date(); from.setHours(12,0,0,0); if (S.range==='week') from.setDate(from.getDate()-((from.getDay()+6)%7)); else if (S.range==='month') from.setDate(1); else if (S.range==='year') { const y = from.getMonth() >= 8 ? from.getFullYear() : from.getFullYear()-1; from.setFullYear(y, 8, 1); }
  const rows = await run(sb.from('photos').select('*').eq('student_id', k.id).gte('taken_on', `${from.getFullYear()}-${String(from.getMonth()+1).padStart(2,'0')}-${String(from.getDate()).padStart(2,'0')}`).order('taken_on', { ascending:false }));
  S.photoRows = rows;
  let urls = [];
  if (rows.length) { const r = await run(sb.storage.from('photos').createSignedUrls(rows.map(p => p.path), 3600)); urls = r.map(x => x.signedUrl); }
  return `${kidPicker()}<h2>Photos and videos</h2><p class="sub">Only photos and videos of ${esc(k.first_name)}. Back up a whole day, week, month or year in one tap.</p>
  <div class="seg">${['day','week','month','year'].map(r => `<button data-range="${r}" aria-pressed="${S.range===r}">${r[0].toUpperCase()+r.slice(1)}</button>`).join('')}</div>${dateBar(rangeLabel(S.range))}
  ${rows.length ? `<div class="photos">${rows.map((p,i) => `<figure style="margin:0">${p.media_type === 'video' ? `<video src="${esc(urls[i])}" controls preload="metadata" playsinline style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px;background:#000"></video>` : `<img src="${esc(urls[i])}" alt="${esc(p.caption || 'Photo from ' + dt(p.taken_on))}" loading="lazy">`}<figcaption class="small">${dt(p.taken_on)}${p.caption ? ' · ' + esc(p.caption) : ''}</figcaption></figure>`).join('')}</div><div class="row"><button class="pri" id="backup">Back up ${rows.length} file${rows.length>1?'s':''}</button></div>` : empty('No photos or videos in this period yet.')}`;
};
A.photos = () => { const b = $('backup'); if (b) b.onclick = async () => { b.disabled = true; b.textContent = 'Preparing…';
  try { const zip = new JSZip(); for (const p of S.photoRows) { const blob = await run(sb.storage.from('photos').download(p.path)); zip.file(`${p.taken_on}-${p.id.slice(0,6)}.${p.path.split('.').pop()}`, blob); }
    const out = await zip.generateAsync({ type:'blob' }); const a = document.createElement('a'); a.href = URL.createObjectURL(out); a.download = `${kid(S.sel).first_name}-${S.range}-photos.zip`; a.click(); toast('Backup downloaded'); } catch(e) { fail(e); } b.disabled = false; b.textContent = 'Back up again'; }; };

V.upload = async () => {
  const studs = S.students.filter(s => (!S.classId || s.class_id === S.classId));
  return `<h2>Add photos and videos</h2><p class="sub">Photos are made smaller before upload. Videos can be up to 50 MB each (about 1 minute from a phone). Everything is filed by child and date. Only children with photo consent can be picked.</p>
  <div class="card"><label for="pk">Child</label><select id="pk">${studs.map(s => `<option value="${s.id}" ${s.photo_consent?'':'disabled'}>${esc(sName(s))}${s.photo_consent?'':' (no consent)'}</option>`).join('')}</select>
  <label for="pf">Photos or videos</label><input id="pf" type="file" accept="image/*,video/mp4,video/quicktime,video/webm" multiple>
  <label for="pc">Caption (optional)</label><input id="pc">
  <div class="row"><button class="pri" id="up">Upload</button></div><p class="small" id="upst"></p></div>`;
};
async function shrink(file) { const img = await createImageBitmap(file); const s = Math.min(1, 1600 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width*s); c.height = Math.round(img.height*s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return new Promise(r => c.toBlob(r, 'image/jpeg', 0.8)); }
A.upload = () => { const b = $('up'); if (b) b.onclick = async () => { const st = $('pk').value, files = [...$('pf').files]; if (!st || !files.length) return toast('Pick a child and at least one photo or video');
  const big = files.find(f => f.type.startsWith('video/') && f.size > 50 * 1024 * 1024); if (big) return toast(`"${big.name}" is over 50 MB. Please trim it to about 1 minute.`);
  b.disabled = true; let n = 0;
  try { for (const f of files) { const isVid = f.type.startsWith('video/'); const d = today();
      const ext = isVid ? ({ 'video/quicktime':'mov', 'video/webm':'webm' }[f.type] || 'mp4') : 'jpg';
      const path = `${S.school}/${st}/${d.slice(0,4)}/${d.slice(5,7)}/${d.slice(8)}/${crypto.randomUUID()}.${ext}`;
      $('upst').textContent = `Uploading ${n+1} of ${files.length}${isVid ? ' (videos take a little longer)' : ''}…`;
      await run(sb.storage.from('photos').upload(path, isVid ? f : await shrink(f), { contentType: isVid ? f.type : 'image/jpeg' }));
      await run(sb.from('photos').insert({ school_id:S.school, student_id:st, path, media_type: isVid ? 'video' : 'photo', caption:$('pc').value.trim() || null })); n++; $('upst').textContent = `Uploaded ${n} of ${files.length}`; }
    toast(`${n} file${n>1?'s':''} added`); $('pf').value = ''; } catch(e) { fail(e); } b.disabled = false; }; };

/* shared: one message bubble with a "More" button (archive / delete) */
const bubble = (m, opt) => { const del = !!m.deleted_at; const arch = opt.archived.has(m.id);
  return `<div class="m ${m.mine?'me':''}" style="${arch?'opacity:.6':''}"><b>${esc(m.who||'')} · ${dt(m.at)} ${tm(m.at)}${arch?' · archived':''}</b>${del ? '<i class="small">Message deleted</i>' : esc(m.body)}${m.urgent&&!del?' <span class="tag t-red">Urgent</span>':''}
  <button class="small" data-more="${opt.kind}|${m.id}|${arch?1:0}|${(!del && opt.canDel(m))?1:0}" aria-label="More options for this message" style="min-height:32px;padding:2px 10px;margin-top:6px;display:flex">⋯ More</button></div>`; };
const archToggle = (n) => n ? `<button data-togglearch="1" class="small" style="min-height:36px">${S.showArchived ? 'Hide archived' : `Show archived (${n})`}</button>` : '';
function moreMenu(kind, id, isArch, canDel) {
  dlg(`<h3>Message options</h3><div style="display:grid;gap:10px;margin-top:12px">
    <button class="pri" id="m-arch">${isArch ? 'Unarchive' : 'Archive'}</button>
    <p class="small" style="margin:-4px 0 4px">${isArch ? 'Move it back to your messages.' : 'Hides it from your view only. Others still see it.'}</p>
    ${canDel ? `<button class="danger" id="m-del">Delete</button><p class="small" style="margin:-4px 0 4px">${kind === 'msg' ? 'Removes the text for everyone. A "Message deleted" note stays.' : 'Removes the post for everyone.'}</p>` : ''}
    <button id="m-cx">Cancel</button></div>`);
  $('m-cx').onclick = closeDlg;
  const table = kind === 'msg' ? 'message_archives' : 'post_archives', col = kind === 'msg' ? 'message_id' : 'post_id';
  $('m-arch').onclick = async () => { try { if (isArch) await run(sb.from(table).delete().eq(col, id).eq('user_id', S.user.id)); else await run(sb.from(table).insert({ [col]: id })); closeDlg(); toast(isArch ? 'Moved back' : 'Archived'); draw(); } catch(e) { fail(e); } };
  if (canDel) $('m-del').onclick = () => { dlg(`<h3 style="color:var(--red)">Delete for everyone?</h3><p>This can't be undone.</p><div class="row"><button id="d-cx">Go back</button><button class="danger" id="d-go">Delete</button></div>`);
    $('d-cx').onclick = closeDlg;
    $('d-go').onclick = async () => { try { if (kind === 'msg') await run(sb.rpc('delete_message', { p_id:id })); else await run(sb.from('class_posts').delete().eq('id', id)); closeDlg(); toast('Deleted'); draw(); } catch(e) { fail(e); } }; };
}

V.inbox = async () => {
  if (S.role === 'parent') { const k = kid(S.sel); if (!k) return noKid(); S.thread = k.id; }
  const myArch = new Set((await run(sb.from('message_archives').select('message_id').eq('user_id', S.user.id))).map(a => a.message_id));
  const all = S.role === 'parent' ? [] : await run(sb.from('messages').select('id,student_id,created_at,urgent,sender_id').eq('school_id', S.school).order('created_at', { ascending:false }).limit(500));
  const live = all.filter(m => !myArch.has(m.id));
  const threads = [...new Map((S.showArchived ? all : live).map(m => [m.student_id, m])).values()];
  const archThreads = new Set(all.map(m => m.student_id)).size - new Set(live.map(m => m.student_id)).size;
  if (S.role !== 'parent' && (!S.thread || !threads.some(t => t.student_id === S.thread)) && threads[0]) S.thread = threads[0].student_id;
  const msgs = S.thread ? await run(sb.from('messages').select('*').eq('student_id', S.thread).order('created_at')) : [];
  const shown = S.showArchived ? msgs : msgs.filter(m => !myArch.has(m.id));
  const archCount = msgs.filter(m => myArch.has(m.id)).length;
  const k = kid(S.thread);
  const canDel = m => m.sender_id === S.user.id || S.role === 'principal';
  const list = S.role === 'parent' ? '' : `<div><label for="newth">Start a conversation about</label><select id="newth"><option value="">Choose a child</option>${S.students.map(s => `<option value="${s.id}">${esc(sName(s))}</option>`).join('')}</select><div style="margin-top:10px;display:grid;gap:6px">${threads.map(t => `<button data-thread="${t.student_id}" style="justify-content:space-between;${t.student_id===S.thread?'border-color:var(--g)':''}"><span>${esc(sName(kid(t.student_id)))}</span>${t.urgent ? '<span class="tag t-red">Urgent</span>' : `<span class="small">${dt(t.created_at)}</span>`}</button>`).join('') || '<p class="small">No messages.</p>'}</div>${archThreads ? `<p class="small">${archThreads} archived conversation${archThreads>1?'s':''}</p>` : ''}</div>`;
  const thread = k ? `<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><h3 style="margin:0">About ${esc(sName(k))}</h3><div style="display:flex;gap:6px;flex-wrap:wrap">${archToggle(archCount)}${shown.some(m => !myArch.has(m.id)) ? `<button class="small" data-archthread="${k.id}" style="min-height:36px">Archive conversation</button>` : ''}</div></div>
    <div class="msgs" id="msgs">${shown.map(m => bubble({ id:m.id, mine:m.sender_id===S.user.id, who:m.sender_name, at:m.created_at, body:m.body, urgent:m.urgent, deleted_at:m.deleted_at, sender_id:m.sender_id }, { kind:'msg', archived:myArch, canDel })).join('') || `<p class="small">${archCount ? 'Everything here is archived.' : 'No messages yet. Say hello!'}</p>`}</div>
    <form class="row" id="mf"><input id="mb" aria-label="Write a message" placeholder="Write a message" required><button class="pri">Send</button></form>
    <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="urg" style="width:auto"> Urgent</label>
    <p class="small">Private: only this child's family, their teachers and the principal can see this.</p></div>` : empty('Choose a child to start a conversation.');
  return `<h2>${S.role === 'parent' ? 'Messages' : 'Inbox'}</h2><p class="sub">${S.role === 'parent' ? `Your private line to ${esc(k?.first_name || 'your child')}'s teachers.` : 'One private thread per child and family.'}</p>${kidPicker()}
  ${S.role !== 'parent' && archThreads ? `<div style="margin-bottom:10px">${archToggle(archThreads)}</div>` : ''}
  <div class="grid" style="grid-template-columns:${S.role==='parent'?'minmax(0,1fr)':'minmax(0,260px) minmax(0,1fr)'}">${list}${thread}</div>`;
};
A.inbox = () => { const m = $('msgs'); if (m) m.scrollTop = m.scrollHeight;
  const n = $('newth'); if (n) n.onchange = () => { if (n.value) { S.thread = n.value; draw(); } };
  const f = $('mf'); if (f) f.onsubmit = async e => { e.preventDefault(); const body = $('mb').value.trim(); if (!body) return;
    try { await run(sb.from('messages').insert({ school_id:S.school, student_id:S.thread, body, sender_name:S.name, urgent:$('urg').checked })); draw(); } catch(err) { fail(err); } }; };

V.chat = async () => {
  if (!S.classId) return empty('No class yet.');
  const posts = await run(sb.from('class_posts').select('*').eq('class_id', S.classId).order('created_at').limit(200));
  const myArch = new Set((await run(sb.from('post_archives').select('post_id').eq('user_id', S.user.id))).map(a => a.post_id));
  const shown = S.showArchived ? posts : posts.filter(p => !myArch.has(p.id));
  const archCount = posts.filter(p => myArch.has(p.id)).length;
  const staff = S.role !== 'parent';
  const canDel = m => staff || m.sender_id === S.user.id;
  return `<h2>Class chat</h2><p class="sub">${esc(S.classes.find(c=>c.id===S.classId)?.name || '')} · families and staff · moderated</p>
  ${staff && S.classes.length > 1 ? `<div class="seg">${S.classes.map(c => `<button data-cls="${c.id}" aria-pressed="${S.classId===c.id}">${esc(c.name)}</button>`).join('')}</div>` : ''}
  <div class="card">${archCount ? `<div style="margin-bottom:8px">${archToggle(archCount)}</div>` : ''}<div class="msgs" id="msgs">${shown.map(p => bubble({ id:p.id, mine:p.author_id===S.user.id, who:p.author_name, at:p.created_at, body:p.body, sender_id:p.author_id }, { kind:'post', archived:myArch, canDel })).join('') || `<p class="small">${archCount ? 'Everything here is archived.' : 'No posts yet.'}</p>`}</div>
  <form class="row" id="pfm"><input id="pb" aria-label="Post to the class" placeholder="Post to the class" required><button class="pri">Post</button></form>
  <p class="small">Please keep health, behaviour and private matters to Messages.</p></div>`;
};
A.chat = () => { const m = $('msgs'); if (m) m.scrollTop = m.scrollHeight;
  const f = $('pfm'); if (f) f.onsubmit = async e => { e.preventDefault(); try { await run(sb.from('class_posts').insert({ school_id:S.school, class_id:S.classId, body:$('pb').value.trim(), author_name:S.name })); draw(); } catch(err) { fail(err); } }; };

V.learning = async () => {
  const k = kid(S.sel); if (!k) return noKid();
  const [aw, rc] = await Promise.all([run(sb.from('awards').select('*').eq('student_id', k.id).order('given_on', { ascending:false })), run(sb.from('report_cards').select('*').eq('student_id', k.id).eq('status', 'published').order('updated_at', { ascending:false }))]);
  return `${kidPicker()}<h2>Learning</h2><p class="sub">Awards and report cards for ${esc(k.first_name)}.</p>
  <div class="grid"><div class="card"><h3>Awards</h3>${aw.map(a => `<div style="border:3px double var(--g);border-radius:14px;padding:12px;text-align:center;margin-bottom:8px"><div style="color:var(--g)">${ic('award').replace('<svg','<svg width="34" height="34"')}</div><b>${esc(a.award)}</b><div class="small">${dt(a.given_on)}</div></div>`).join('') || '<p class="small">No awards yet.</p>'}</div>
  <div class="card"><h3>Report cards</h3>${rc.map(r => `<div style="margin-bottom:12px"><b>${esc(r.term)}</b>${Object.entries(r.levels||{}).map(([a,v]) => `<div class="small">${esc(a)}: <b>${esc(v)}</b></div>`).join('')}<p>${esc(r.comment||'')}</p></div>`).join('') || '<p class="small">Report cards appear here once the principal publishes them.</p>'}</div></div>`;
};

V.health = async () => {
  const k = kid(S.sel); if (!k) return noKid(); const h = S.health[k.id] || {};
  return `${kidPicker()}<h2>Health and food</h2><p class="sub">Changes you ask for go to the office for approval.</p>
  <div class="grid"><div class="card"><h3>Allergies</h3>${(h.allergies||[]).map(a => `<span class="tag t-red">${esc(a)}</span>`).join('') || 'None recorded'}<p>Severity: <b>${esc(h.severity||'—')}</b><br>EpiPen at school: <b>${h.epinephrine?'Yes':'No'}</b></p><p>Diet: ${esc(h.diet||'—')}</p><p>Medical: ${esc(h.conditions||'—')}</p></div>
  <div class="card"><h3>Family doctor</h3><p>${esc(h.doctor_name||'—')}<br>${esc(h.clinic||'')}<br>${esc(h.clinic_phone||'')}</p><p class="small">Health card numbers are not stored.</p></div>
  <div class="card"><h3>Emergency contacts</h3><p style="white-space:pre-line">${esc(h.emergency_contacts||'—')}</p></div></div>
  <form class="card" id="hr" style="margin-top:14px"><label for="hrt">Request a change</label><textarea id="hrt" rows="3" required placeholder="e.g. New allergy: tree nuts (mild)"></textarea><div class="row"><button class="pri">Send to office</button></div></form>`;
};
A.health = () => { const f = $('hr'); if (f) f.onsubmit = async e => { e.preventDefault(); try { await run(sb.from('health_change_requests').insert({ school_id:S.school, student_id:S.sel, change:$('hrt').value.trim() })); toast('Sent. The office will review it.'); $('hrt').value = ''; } catch(err) { fail(err); } }; };

V.healthreq = async () => {
  const r = await run(sb.from('health_change_requests').select('*').eq('school_id', S.school).order('created_at', { ascending:false }));
  return `<h2>Health changes</h2><p class="sub">Requests from families. Update the child's health record, then mark it done.</p>
  ${r.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Child</th><th>Change</th><th>Sent</th><th>Status</th></tr></thead><tbody>${r.map(x => `<tr><td data-l="Child">${esc(sName(kid(x.student_id)))}</td><td data-l="Change">${esc(x.change)}</td><td data-l="Sent">${dt(x.created_at)}</td><td data-l="Status">${x.status==='waiting' ? `<button data-hreq="${x.id}|approved" class="pri">Done</button> <button data-hreq="${x.id}|declined">Decline</button> <button data-edithealth="${x.student_id}">Open record</button>` : esc(x.status)}</td></tr>`).join('')}</tbody></table></div>` : empty('No requests.')}`;
};

V.meals = async () => {
  const m = await run(sb.from('meals').select('*').eq('school_id', S.school).gte('day', today()).order('day').limit(30));
  const admin = ['principal','office'].includes(S.role);
  const flagged = meal => S.students.filter(s => (S.health[s.id]?.allergies||[]).some(a => (meal.contains||[]).some(c => a.toLowerCase().startsWith(c.toLowerCase()))));
  const mine = S.role === 'parent' ? kid(S.sel) : null;
  return `${S.role==='parent'?kidPicker():''}<h2>Meal plan</h2><p class="sub">${admin ? 'Each dish is checked against every child\'s allergies.' : 'Dishes are checked against your child\'s allergies.'}</p>
  ${m.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Day</th><th>Meal</th><th>Menu</th><th>Contains</th><th>${admin?'Children flagged':'For your child'}</th>${admin?'<th></th>':''}</tr></thead><tbody>${m.map(x => { const f = flagged(x); return `<tr><td data-l="Day"><b>${dt(x.day+'T12:00')}</b></td><td data-l="Meal">${esc(x.meal)}</td><td data-l="Menu">${esc(x.menu)}</td><td data-l="Contains">${esc((x.contains||[]).join(', ') || 'None')}</td><td data-l="Check">${admin ? (f.map(s => `<span class="tag t-red">${esc(sName(s))}</span>`).join('') || '<span class="tag t-g">None</span>') : (mine && f.some(s => s.id === mine.id) ? '<span class="tag t-red">Substitute served</span>' : '<span class="tag t-g">OK</span>')}</td>${admin?`<td><button data-delmeal="${x.id}">Remove</button></td>`:''}</tr>`; }).join('')}</tbody></table></div>` : empty('No upcoming meals posted.')}
  ${admin ? `<form class="card" id="mealf" style="margin-top:14px"><h3>Add a meal</h3><div class="row"><div><label for="md">Day</label><input id="md" type="date" required value="${today()}"></div><div><label for="mm">Meal</label><select id="mm"><option>Morning snack</option><option selected>Lunch</option><option>Afternoon snack</option></select></div></div><label for="mn">Menu</label><input id="mn" required><label>Contains</label><div class="opts">${ALLERGENS.map(a => `<label style="display:flex;gap:6px;align-items:center;font-weight:500;margin:0"><input type="checkbox" value="${a}" class="alg" style="width:auto">${a}</label>`).join('')}</div><div class="row"><button class="pri">Add meal</button></div></form>` : ''}`;
};
A.meals = () => { const f = $('mealf'); if (f) f.onsubmit = async e => { e.preventDefault();
  try { await run(sb.from('meals').insert({ school_id:S.school, day:$('md').value, meal:$('mm').value, menu:$('mn').value.trim(), contains:[...document.querySelectorAll('.alg:checked')].map(x => x.value) })); toast('Meal added. Allergy check done.'); draw(); } catch(err) { fail(err); } }; };

V.news = async () => {
  const n = await run(sb.from('news').select('*').eq('school_id', S.school).order('created_at', { ascending:false }).limit(30));
  const admin = ['principal','office'].includes(S.role);
  return `<h2>News</h2><p class="sub">School posts for every family and staff member.</p>
  ${admin ? `<form class="card" id="nf" style="margin-bottom:14px"><label for="nt">Title</label><input id="nt" required><label for="nb">Message</label><textarea id="nb" rows="3"></textarea><div class="row"><button class="pri">Post news</button></div></form>` : ''}
  <div class="grid">${n.map(x => `<div class="card"><span class="tag t-g">${esc(x.source)}</span><h3 style="margin-top:6px">${esc(x.title)}</h3><p>${esc(x.body||'')}</p><div class="small">${dt(x.created_at)}</div>${admin?`<button data-delnews="${x.id}" style="margin-top:8px">Remove</button>`:''}</div>`).join('') || empty('No news yet.')}</div>`;
};
A.news = () => { const f = $('nf'); if (f) f.onsubmit = async e => { e.preventDefault(); try { await run(sb.from('news').insert({ school_id:S.school, title:$('nt').value.trim(), body:$('nb').value.trim() })); toast('Posted'); draw(); } catch(err) { fail(err); } }; };

V.awards = async () => {
  const aw = await run(sb.from('awards').select('*').eq('school_id', S.school).order('given_on', { ascending:false }).limit(100));
  return `<h2>Awards</h2><p class="sub">Families see an award as soon as it is given.</p>
  <form class="card" id="awf"><div class="row"><div><label for="awk">Child</label><select id="awk">${S.students.map(s => `<option value="${s.id}">${esc(sName(s))}</option>`).join('')}</select></div><div><label for="awa">Award</label><select id="awa">${AWARDS.map(a => `<option>${a}</option>`).join('')}</select></div><button class="pri">Give award</button></div></form>
  <div class="scroll" style="margin-top:14px"><table class="stack"><thead><tr><th>Child</th><th>Award</th><th>Date</th></tr></thead><tbody>${aw.map(a => `<tr><td data-l="Child">${esc(sName(kid(a.student_id)))}</td><td data-l="Award">${esc(a.award)}</td><td data-l="Date">${dt(a.given_on)}</td></tr>`).join('')}</tbody></table></div>`;
};
A.awards = () => { const f = $('awf'); if (f) f.onsubmit = async e => { e.preventDefault(); try { await run(sb.from('awards').insert({ school_id:S.school, student_id:$('awk').value, award:$('awa').value })); toast('Award given'); draw(); } catch(err) { fail(err); } }; };

V.reports = async () => {
  const rcs = await run(sb.from('report_cards').select('*').eq('school_id', S.school).order('updated_at', { ascending:false }));
  const st = S.rcStudent ? kid(S.rcStudent) : S.students[0]; if (!st) return empty('Add students first.');
  S.rcStudent = st.id; S.rcTerm = S.rcTerm || 'Term 1';
  const cur = rcs.find(r => r.student_id === st.id && r.term === S.rcTerm) || { levels:{}, comment:'', status:'draft' };
  const cls = S.classes.find(c => c.id === st.class_id); const areas = cls?.level === 'Casa' ? AREAS.Casa : AREAS.other;
  const waiting = rcs.filter(r => r.status === 'submitted');
  return `<h2>Report cards</h2><p class="sub">${cls?.level === 'Casa' ? 'Casa uses a Kindergarten-style layout.' : 'Grades 1 to 8 follow Ontario subjects.'} The principal approves before families see it.</p>
  ${S.role === 'principal' && waiting.length ? `<div class="card" style="margin-bottom:14px;border-color:var(--g)"><h3>Waiting for your approval</h3>${waiting.map(r => `<div class="row" style="align-items:center"><span>${esc(sName(kid(r.student_id)))} · ${esc(r.term)}</span><button data-rcopen="${r.student_id}|${esc(r.term)}">Open</button><button class="pri" data-rcpub="${r.id}">Approve and publish</button></div>`).join('')}</div>` : ''}
  <div class="card"><div class="row"><div><label for="rcs">Child</label><select id="rcs">${S.students.map(s => `<option value="${s.id}" ${s.id===st.id?'selected':''}>${esc(sName(s))}</option>`).join('')}</select></div><div><label for="rct">Term</label><select id="rct">${['Term 1','Term 2','Term 3'].map(t => `<option ${t===S.rcTerm?'selected':''}>${t}</option>`).join('')}</select></div></div>
  <div class="scroll" style="margin-top:10px"><table><thead><tr><th>Area</th><th>Progress</th></tr></thead><tbody>${areas.map((a,i) => `<tr><td>${a}</td><td><select data-area="${esc(a)}" aria-label="${esc(a)} progress"><option value="">—</option>${['Beginning','Developing','Developing well','Strong'].map(o => `<option ${cur.levels?.[a]===o?'selected':''}>${o}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div>
  <label for="rcc">Comment</label><textarea id="rcc" rows="4">${esc(cur.comment||'')}</textarea>
  <div class="row"><button id="rcsave">Save draft</button><button class="pri" id="rcsend">${S.role==='principal'?'Publish to family':'Send to principal'}</button></div><p class="small">Status: <b>${esc(cur.status)}</b></p></div>`;
};
A.reports = () => {
  const s = $('rcs'); if (!s) return; s.onchange = () => { S.rcStudent = s.value; draw(); }; $('rct').onchange = e => { S.rcTerm = e.target.value; draw(); };
  const save = async status => { const levels = {}; document.querySelectorAll('[data-area]').forEach(x => { if (x.value) levels[x.dataset.area] = x.value; });
    try { await run(sb.from('report_cards').upsert({ school_id:S.school, student_id:S.rcStudent, term:S.rcTerm, levels, comment:$('rcc').value.trim(), status, updated_at:new Date().toISOString() }, { onConflict:'student_id,term' })); toast(status === 'draft' ? 'Draft saved' : status === 'published' ? 'Published to family' : 'Sent to principal'); draw(); } catch(e) { fail(e); } };
  $('rcsave').onclick = () => save('draft'); $('rcsend').onclick = () => save(S.role === 'principal' ? 'published' : 'submitted');
};

V.curric = async () => {
  const c = await run(sb.from('curriculum').select('*').eq('school_id', S.school).order('level'));
  const months = ['Sep','Oct','Nov','Dec','Jan','Feb','Mar','Apr','May','Jun'];
  return `<h2>Curriculum for the year</h2><p class="sub">Montessori lessons by month, linked to the Ontario curriculum.</p>
  <form class="card" id="cf"><div class="row"><div><label for="cl">Level</label><select id="cl"><option>Casa</option><option>Lower Elementary</option><option>Upper Elementary</option><option>Adolescent</option></select></div><div><label for="cm">Month</label><select id="cm">${months.map(m => `<option>${m}</option>`).join('')}</select></div><div><label for="ca">Area</label><select id="ca">${[...new Set([...AREAS.Casa, ...AREAS.other])].map(a => `<option>${a}</option>`).join('')}</select></div></div>
  <label for="cn">Lesson</label><input id="cn" required placeholder="e.g. Sandpaper letters"><label for="co">Ontario link</label><input id="co" placeholder="e.g. Kindergarten: Demonstrating literacy behaviours"><div class="row"><button class="pri">Add lesson</button></div></form>
  <div class="scroll" style="margin-top:14px"><table class="stack"><thead><tr><th>Level</th><th>Month</th><th>Area</th><th>Lesson</th><th>Ontario link</th></tr></thead><tbody>${c.sort((a,b) => months.indexOf(a.month) - months.indexOf(b.month)).map(x => `<tr><td data-l="Level">${esc(x.level)}</td><td data-l="Month">${esc(x.month)}</td><td data-l="Area">${esc(x.area)}</td><td data-l="Lesson">${esc(x.lesson)}</td><td data-l="Ontario">${esc(x.ontario_link||'')}</td></tr>`).join('')}</tbody></table></div>`;
};
A.curric = () => { const f = $('cf'); if (f) f.onsubmit = async e => { e.preventDefault(); try { await run(sb.from('curriculum').insert({ school_id:S.school, level:$('cl').value, month:$('cm').value, area:$('ca').value, lesson:$('cn').value.trim(), ontario_link:$('co').value.trim() || null })); toast('Lesson added'); draw(); } catch(err) { fail(err); } }; };

V.overview = async () => {
  const start = new Date(); start.setHours(0,0,0,0);
  const [logs, msgs, hreq, rcs] = await Promise.all([
    run(sb.from('daily_logs').select('student_id,kind').eq('school_id', S.school).gte('logged_at', start.toISOString())),
    run(sb.from('messages').select('id,urgent').eq('school_id', S.school).gte('created_at', start.toISOString())),
    run(sb.from('health_change_requests').select('id').eq('school_id', S.school).eq('status', 'waiting')),
    run(sb.from('report_cards').select('id').eq('school_id', S.school).eq('status', 'submitted'))]);
  const logged = new Set(logs.map(l => l.student_id)).size, n = S.students.length;
  const missing = S.students.filter(s => !logs.some(l => l.student_id === s.id));
  const allergic = S.students.filter(s => (S.health[s.id]?.allergies||[]).length).length;
  const sc = S.mems.find(m => m.school_id === S.school)?.schools;
  return `<h2>Today</h2><p class="sub">${new Date().toLocaleDateString('en-CA', { weekday:'long', month:'long', day:'numeric' })}</p>
  ${!n ? `<div class="card" style="margin-bottom:14px;border-color:var(--g)"><h3>Get started in 3 steps</h3><ol><li>Add your students under <b>Students</b>.</li><li>Invite teachers and families under <b>People</b>.</li><li>Post your first meal plan under <b>Meals</b>.</li></ol></div>` : ''}
  <div class="grid">
  <div class="card"><div class="small">Children with a log today</div><div class="big">${logged} / ${n}</div><div class="bar" style="margin-top:10px"><i style="width:${n ? logged/n*100 : 0}%"></i></div><p class="small">${missing.slice(0,8).map(s => esc(s.first_name)).join(', ') || 'Everyone has a log'}${missing.length > 8 ? '…' : ''}</p></div>
  <div class="card"><div class="small">Messages today</div><div class="big">${msgs.length}</div><p class="small">${msgs.filter(m => m.urgent).length} urgent</p></div>
  <div class="card"><div class="small">Medication given today</div><div class="big">${logs.filter(l => l.kind === 'medication').length}</div></div>
  <div class="card"><div class="small">Children with allergies</div><div class="big">${allergic}</div></div>
  <div class="card"><div class="small">Health changes waiting</div><div class="big">${hreq.length}</div></div>
  <div class="card"><div class="small">Report cards to approve</div><div class="big">${rcs.length}</div></div>
  <div class="card"><div class="small">Plan</div><div class="big" style="font-size:26px">${esc(sc?.plan||'')}</div><p class="small">Status: ${esc(sc?.status||'')}${sc?.status==='trial' ? ` · trial ends ${dt(sc.trial_ends+'T12:00')}` : ''}</p></div>
  </div>`;
};

V.students = async () => {
  const q = (S.stq || '').toLowerCase();
  const list = S.students.filter(s => !q || sName(s).toLowerCase().includes(q) || (s.student_number||'').toLowerCase().includes(q));
  return `<h2>Students</h2><p class="sub">The one record every screen reads from. Health details are visible to staff and the child's own family only.</p>
  <div class="row" style="margin-bottom:12px"><button class="pri" id="addst">Add a student</button><button data-tab="import">Import from spreadsheet</button><button id="addcls">Add a class</button></div>
  <input id="stq" placeholder="Search by name or student number" aria-label="Search students" value="${esc(S.stq||'')}" style="margin-bottom:10px">
  ${list.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Student no.</th><th>Child</th><th>Class</th><th>Allergies and needs</th><th>Photo consent</th><th></th></tr></thead><tbody>${list.map(s => `<tr><td data-l="Student no."><b>${esc(s.student_number||'—')}</b></td><td data-l="Child">${esc(sName(s))}</td><td data-l="Class">${esc(S.classes.find(c=>c.id===s.class_id)?.name||'—')}</td><td data-l="Needs">${tags(s) || 'None'}</td><td data-l="Photos">${s.photo_consent?'Yes':'<span class="tag t-amb">No</span>'}</td><td><button data-edithealth="${s.id}">Health</button> <button data-editst="${s.id}">Edit</button></td></tr>`).join('')}</tbody></table></div>` : empty(S.students.length ? 'No match.' : 'No students yet. Add one, or import your list from a spreadsheet.')}
  <p class="small">Classes: ${S.classes.map(c => esc(`${c.name} (${c.level})`)).join(', ') || 'none'}</p>`;
};
A.students = () => { const i = $('stq'); if (i) i.oninput = () => { S.stq = i.value; clearTimeout(i.t); i.t = setTimeout(async () => { await draw(); const j = $('stq'); j.focus(); j.setSelectionRange(j.value.length, j.value.length); }, 250); }; };
async function studentForm(s = {}) {
  const admin = ['principal','office'].includes(S.role);
  let ids = {}; if (s.id && admin) { const r = await run(sb.from('student_identifiers').select('*').eq('student_id', s.id)); ids = r[0] || {}; }
  dlg(`<h3>${s.id ? 'Edit student' : 'Add a student'}</h3><form id="sf"><div class="row"><div><label for="fn">First name</label><input id="fn" required value="${esc(s.first_name||'')}"></div><div><label for="ln">Last name</label><input id="ln" required value="${esc(s.last_name||'')}"></div></div>
  <label for="pn">Preferred name</label><input id="pn" value="${esc(s.preferred_name||'')}">
  <label for="sno">Student number</label><input id="sno" value="${esc(s.student_number||'')}" placeholder="Leave blank to create one automatically">
  <div class="row"><div><label for="bd">Birth date</label><input id="bd" type="date" value="${esc(s.birth_date||'')}"></div><div><label for="gr">Grade</label><select id="gr">${['Casa (under 4)','JK','SK','1','2','3','4','5','6','7','8'].map(g => `<option ${s.grade===g?'selected':''}>${g}</option>`).join('')}</select></div></div>
  <label for="cl2">Class</label><select id="cl2">${S.classes.map(c => `<option value="${c.id}" ${s.class_id===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select>
  <label style="display:flex;gap:8px;align-items:center"><input id="pc2" type="checkbox" style="width:auto" ${s.photo_consent?'checked':''}> Family gave photo consent</label>
  ${admin ? `<label for="oen">Ontario Education Number (OEN)</label><input id="oen" inputmode="numeric" maxlength="11" value="${esc(ids.oen||'')}" placeholder="9 digits, optional"><p class="small" style="margin:4px 0 0">Only the principal and office can see this.</p>` : ''}
  <div class="row"><button type="button" id="cx">Cancel</button>${s.id?'<button type="button" class="danger" id="arch">Archive</button>':''}<button class="pri">Save</button></div></form>`);
  $('cx').onclick = closeDlg;
  if ($('arch')) $('arch').onclick = async () => { try { await run(sb.from('students').update({ active:false }).eq('id', s.id)); closeDlg(); await reloadStudents(); toast('Archived'); } catch(e) { fail(e); } };
  $('sf').onsubmit = async e => { e.preventDefault();
    const oen = admin ? $('oen').value.replace(/\D/g, '') : '';
    if (oen && oen.length !== 9) return toast('The OEN must be 9 digits, or leave it blank');
    const row = { school_id:S.school, student_number:$('sno').value.trim() || null, first_name:$('fn').value.trim(), last_name:$('ln').value.trim(), preferred_name:$('pn').value.trim()||null, birth_date:$('bd').value||null, grade:$('gr').value, class_id:$('cl2').value||null, photo_consent:$('pc2').checked };
    if (s.id && !row.student_number) delete row.student_number;
    try { let id = s.id;
      if (id) await run(sb.from('students').update(row).eq('id', id)); else id = (await run(sb.from('students').insert(row).select('id').single())).id;
      if (admin && (oen || ids.oen)) await run(sb.from('student_identifiers').upsert({ student_id:id, school_id:S.school, oen:oen || null, updated_at:new Date().toISOString() }));
      closeDlg(); await reloadStudents(); toast('Saved'); } catch(err) { fail(/students_school_number/.test(err?.message||'') ? { message:'That student number is already used at this school' } : err); } };
}

/* ---------- Spreadsheet import ---------- */
const IMPORT_COLS = ['student_number','first_name','last_name','preferred_name','birth_date','grade','class','photo_consent','oen',
  'guardian1_name','guardian1_email','guardian1_phone','guardian1_relationship','guardian1_can_pickup','guardian1_gets_messages',
  'guardian2_name','guardian2_email','guardian2_phone','guardian2_relationship','guardian2_can_pickup','guardian2_gets_messages',
  'allergies','allergy_severity','epipen','diet','medical_conditions','family_doctor','clinic','clinic_phone','emergency_contacts'];
const IMPORT_EXAMPLE = ['','Maya','Chen','','2022-03-04','JK','Casa 1','yes','','Wei Chen','wei.chen@example.com','519-555-0101','Mother','yes','yes','Lin Chen','lin.chen@example.com','519-555-0102','Father','yes','yes','Peanut','Severe (anaphylaxis)','yes','','','Dr. Anita Rao','Riverside Family Health','519-555-0142','Mei Zhang (grandmother) 519-555-0103'];
const ALIASES = { 'student id':'student_number', 'student no':'student_number', 'student #':'student_number', 'first':'first_name', 'last':'last_name', 'dob':'birth_date', 'date of birth':'birth_date', 'birthdate':'birth_date', 'homeroom':'class', 'classroom':'class', 'ontario education number':'oen' };
const normKey = k => { const x = String(k||'').trim().toLowerCase(); return ALIASES[x] || x.replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,''); };
function parseCSV(text) {
  const rows = []; let row = [], f = '', q = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) { const c = text[i];
    if (q) { if (c === '"') { if (text[i+1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i+1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c; }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(v => String(v).trim() !== ''));
}
const toObjects = rows => { const head = rows[0].map(normKey); return rows.slice(1).map(r => Object.fromEntries(head.map((h,i) => [h, String(r[i] ?? '').trim()]))); };
const excelDate = v => { if (/^\d{5}$/.test(v)) { const d = new Date(Date.UTC(1899, 11, 30) + Number(v) * 864e5); return d.toISOString().slice(0,10); } const m = String(v).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); return m ? `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}` : v; };
function checkRow(r) { const p = [];
  if (!r.first_name || !r.last_name) p.push('First and last name are required');
  if (r.birth_date && !/^\d{4}-\d{2}-\d{2}$/.test(r.birth_date)) p.push('Birth date must look like 2022-03-04');
  const oen = (r.oen||'').replace(/\D/g,''); if (oen && oen.length !== 9) p.push('OEN must be 9 digits');
  [1,2,3].forEach(g => { const e = r[`guardian${g}_email`]; if (e && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) p.push(`Guardian ${g} email looks wrong`); });
  return p; }
async function loadXLSX() { if (window.XLSX) return; await new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; sc.onload = ok; sc.onerror = () => no(new Error('Could not open Excel files right now. Save it as CSV and try again.')); document.head.appendChild(sc); }); }

V.import = async () => {
  const st = S.imp || {};
  const nums = new Set(S.students.map(s => s.student_number));
  let body = '';
  if (st.result) { const r = st.result;
    body = `<div class="card" style="border-color:var(--g)"><h3>Import finished</h3><div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div><div class="big">${r.created}</div><div class="small">new students</div></div><div><div class="big">${r.updated}</div><div class="small">updated</div></div><div><div class="big">${r.invited}</div><div class="small">guardian invites</div></div><div><div class="big" style="color:${r.errors.length?'var(--red)':'inherit'}">${r.errors.length}</div><div class="small">rows skipped</div></div></div>
    ${r.errors.length ? `<h3 style="margin-top:14px">Rows to fix</h3><ul>${r.errors.map(e => `<li>Row ${e.row + 1}: ${esc(e.error)}</li>`).join('')}</ul><p class="small">Row numbers match your spreadsheet. Fix them and import the same file again. Rows already imported will just be updated.</p>` : ''}
    <p class="small">Guardians can now sign in with their email to see their child.</p><div class="row"><button class="pri" data-tab="students">See students</button><button id="impagain">Import another file</button></div></div>`;
  } else if (st.rows) {
    const bad = st.rows.map((r,i) => ({ i, p:checkRow(r) })).filter(x => x.p.length);
    const upd = st.rows.filter(r => r.student_number && nums.has(r.student_number)).length;
    const good = st.rows.length - bad.length, guardians = st.rows.reduce((n,r) => n + [1,2,3].filter(g => r[`guardian${g}_email`]).length, 0);
    body = `<div class="card"><h3>Step 3: Check, then import</h3><p><b>${esc(st.name)}</b> · ${st.rows.length} rows</p>
    <div class="grid" style="margin:10px 0;grid-template-columns:repeat(2,minmax(0,1fr))"><div><div class="big">${good - upd}</div><div class="small">new students</div></div><div><div class="big">${upd}</div><div class="small">will be updated</div></div><div><div class="big">${guardians}</div><div class="small">guardian emails</div></div><div><div class="big" style="color:${bad.length?'var(--red)':'inherit'}">${bad.length}</div><div class="small">rows need fixing</div></div></div>
    ${bad.length ? `<details open><summary><b>Rows that will be skipped</b></summary><ul>${bad.slice(0,50).map(x => `<li>Row ${x.i + 2}: ${esc(x.p.join('; '))}</li>`).join('')}</ul></details>` : '<p><span class="tag t-g">Every row looks good</span></p>'}
    ${st.unknown?.length ? `<p class="small">Ignored columns: ${esc(st.unknown.join(', '))}</p>` : ''}
    <div class="scroll"><table><thead><tr><th>Row</th><th>Student no.</th><th>Name</th><th>Class</th><th>Guardian 1</th><th>Allergies</th></tr></thead><tbody>${st.rows.slice(0,15).map((r,i) => `<tr><td>${i+2}</td><td>${esc(r.student_number || 'new')}</td><td>${esc(r.first_name)} ${esc(r.last_name)}</td><td>${esc(r.class||'')}</td><td>${esc(r.guardian1_email||'')}</td><td>${esc(r.allergies||'')}</td></tr>`).join('')}</tbody></table></div>
    ${st.rows.length > 15 ? `<p class="small">Showing the first 15 of ${st.rows.length}.</p>` : ''}
    <div class="row"><button id="impcancel">Choose a different file</button><button class="pri" id="impgo" ${good ? '' : 'disabled'}>Import ${good} row${good===1?'':'s'}</button></div>
    <p class="small">Nothing is saved until you press Import. Families get an invite to sign in, not an email from you.</p></div>`;
  } else {
    body = `<div class="card"><h3>Step 1: Get the template</h3><p>One row per child. Only first and last name are required. Leave the student number blank and we'll create one.</p><button id="tpl">Download template (CSV)</button>
    <h3 style="margin-top:18px">Step 2: Upload your file</h3><p class="small">CSV or Excel (.xlsx). Dates like 2022-03-04. Yes/no columns accept yes, no, y, n. Several allergies: separate with semicolons.</p>
    <label for="impf" class="btn pri" style="display:inline-flex">Choose file</label><input id="impf" type="file" accept=".csv,.xlsx,.xls,text/csv" style="position:absolute;left:-9999px"></div>`;
  }
  return `<h2>Import students</h2><p class="sub">Bring in your current students, guardians and health details in one go. Importing the same file again updates students by their student number, with no duplicates.</p>${body}`;
};
A.import = () => {
  const t = $('tpl'); if (t) t.onclick = () => { const q = v => /[",\n]/.test(v) ? `"${String(v).replace(/"/g,'""')}"` : v;
    const csv = [IMPORT_COLS.join(','), IMPORT_EXAMPLE.map(q).join(',')].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type:'text/csv' })); a.download = 'Pink-Tower-Hub-student-import-template.csv'; a.click(); };
  const f = $('impf'); if (f) f.onchange = async () => { const file = f.files[0]; if (!file) return;
    try { let rows;
      if (/\.xlsx?$/i.test(file.name)) { await loadXLSX(); const wb = XLSX.read(await file.arrayBuffer(), { type:'array' }); rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header:1, raw:false, defval:'' }); }
      else rows = parseCSV(await file.text());
      if (rows.length < 2) return toast('That file has no rows under the headings');
      const objs = toObjects(rows).map(r => ({ ...r, birth_date: r.birth_date ? excelDate(r.birth_date) : '' }));
      const unknown = [...new Set(rows[0].map(normKey))].filter(k => k && !IMPORT_COLS.includes(k) && k !== 'guardian3_name' && !/^guardian3_/.test(k) && k !== 'previous_school_id');
      if (!objs.some(r => r.first_name || r.last_name)) return toast('No first_name / last_name columns found. Please start from the template.');
      S.imp = { name:file.name, rows:objs, unknown }; draw();
    } catch(e) { fail(e); } };
  const c = $('impcancel'); if (c) c.onclick = () => { S.imp = null; draw(); };
  const again = $('impagain'); if (again) again.onclick = () => { S.imp = null; draw(); };
  const go = $('impgo'); if (go) go.onclick = async () => { go.disabled = true; go.textContent = 'Importing…';
    const rows = S.imp.rows.map(r => { const o = {}; Object.entries(r).forEach(([k,v]) => { if (v !== '') o[k] = v; }); return o; });
    try { let result = { created:0, updated:0, invited:0, errors:[] };
      for (let i = 0; i < rows.length; i += 500) { const part = await run(sb.rpc('import_students', { p_school:S.school, p_rows:rows.slice(i, i + 500) }));
        result.created += part.created; result.updated += part.updated; result.invited += part.invited; result.errors.push(...part.errors.map(e => ({ ...e, row: e.row + i }))); }
      S.imp = { result }; S.students = await run(sb.from('students').select('*').eq('school_id', S.school).eq('active', true).order('first_name')); S.classes = await run(sb.from('classes').select('*').eq('school_id', S.school).order('name'));
      S.health = {}; (await run(sb.from('health').select('*').eq('school_id', S.school))).forEach(h => S.health[h.student_id] = h);
      draw();
    } catch(e) { fail(e); go.disabled = false; go.textContent = 'Try again'; } };
};

async function reloadStudents() { S.students = await run(sb.from('students').select('*').eq('school_id', S.school).eq('active', true).order('first_name')); S.classes = await run(sb.from('classes').select('*').eq('school_id', S.school).order('name')); draw(); }
function healthForm(id) {
  const s = kid(id), h = S.health[id] || {};
  dlg(`<h3>Health · ${esc(sName(s))}</h3><form id="hf"><label>Allergies</label><div class="opts">${ALLERGENS.map(a => `<label style="display:flex;gap:6px;align-items:center;font-weight:500;margin:0"><input type="checkbox" class="hal" value="${a}" style="width:auto" ${(h.allergies||[]).includes(a)?'checked':''}>${a}</label>`).join('')}</div>
  <div class="row"><div><label for="hs">Severity</label><select id="hs">${['','Mild','Moderate','Severe (anaphylaxis)'].map(o => `<option ${h.severity===o?'selected':''}>${o}</option>`).join('')}</select></div><div><label style="display:flex;gap:8px;align-items:center;margin-top:34px"><input id="he" type="checkbox" style="width:auto" ${h.epinephrine?'checked':''}> EpiPen at school</label></div></div>
  <label for="hd">Diet</label><input id="hd" value="${esc(h.diet||'')}"><label for="hc">Medical conditions and plans</label><textarea id="hc" rows="2">${esc(h.conditions||'')}</textarea>
  <div class="row"><div><label for="hdn">Family doctor</label><input id="hdn" value="${esc(h.doctor_name||'')}"></div><div><label for="hcl">Clinic</label><input id="hcl" value="${esc(h.clinic||'')}"></div></div>
  <label for="hcp">Clinic phone</label><input id="hcp" value="${esc(h.clinic_phone||'')}"><label for="hec">Emergency contacts</label><textarea id="hec" rows="3">${esc(h.emergency_contacts||'')}</textarea>
  <div class="row"><button type="button" id="cx">Cancel</button><button class="pri">Save</button></div></form>`);
  $('cx').onclick = closeDlg;
  $('hf').onsubmit = async e => { e.preventDefault(); const row = { student_id:id, school_id:S.school, allergies:[...document.querySelectorAll('.hal:checked')].map(x => x.value), severity:$('hs').value||null, epinephrine:$('he').checked, diet:$('hd').value.trim()||null, conditions:$('hc').value.trim()||null, doctor_name:$('hdn').value.trim()||null, clinic:$('hcl').value.trim()||null, clinic_phone:$('hcp').value.trim()||null, emergency_contacts:$('hec').value.trim()||null, updated_at:new Date().toISOString() };
    try { await run(sb.from('health').upsert(row)); S.health[id] = row; closeDlg(); draw(); toast('Health record saved'); } catch(err) { fail(err); } };
}
function classForm() {
  dlg(`<h3>Add a class</h3><form id="cf2"><label for="cn2">Class name</label><input id="cn2" required placeholder="e.g. Casa 2"><label for="clv">Level</label><select id="clv"><option>Casa</option><option>Lower Elementary</option><option>Upper Elementary</option><option>Adolescent</option></select><div class="row"><button type="button" id="cx">Cancel</button><button class="pri">Add</button></div></form>`);
  $('cx').onclick = closeDlg;
  $('cf2').onsubmit = async e => { e.preventDefault(); try { await run(sb.from('classes').insert({ school_id:S.school, name:$('cn2').value.trim(), level:$('clv').value })); closeDlg(); await reloadStudents(); toast('Class added'); } catch(err) { fail(err); } };
}

V.people = async () => {
  const [mem, inv] = await Promise.all([run(sb.from('memberships').select('*').eq('school_id', S.school)), run(sb.from('invites').select('*').eq('school_id', S.school).is('accepted_at', null).order('created_at', { ascending:false }))]);
  return `<h2>People</h2><p class="sub">Invite staff and families. They sign in with their email and get the right view automatically.</p>
  <form class="card" id="invf"><div class="row"><div><label for="ie">Email</label><input id="ie" type="email" required></div><div><label for="ir">Role</label><select id="ir"><option value="parent">Parent / guardian</option><option value="teacher">Teacher</option><option value="office">Office admin</option>${S.role==='principal'?'<option value="principal">Principal</option>':''}<option value="it">IT</option></select></div><div id="iwrap"><label for="is">Child</label><select id="is">${S.students.map(s => `<option value="${s.id}">${esc(sName(s))}</option>`).join('')}</select></div></div><div class="row"><button class="pri">Send invite</button></div>
  <p class="small">Tell them to go to this site and sign in with that email. No password is needed.</p></form>
  <div class="grid" style="margin-top:14px"><div class="card"><h3>Waiting to join</h3>${inv.map(i => `<div class="row" style="align-items:center"><span>${esc(i.email)} · ${esc(i.role)}${i.student_id ? ' · ' + esc(kid(i.student_id)?.first_name||'') : ''}</span><button data-delinv="${i.id}">Cancel</button></div>`).join('') || '<p class="small">None</p>'}</div>
  <div class="card"><h3>Members</h3>${mem.map(m => `<div class="row" style="align-items:center"><span>${esc(m.display_name||'')} · ${esc(m.role)}</span>${S.role==='principal' && m.user_id !== S.user.id ? `<button data-delmem="${m.user_id}|${m.role}">Remove</button>` : ''}</div>`).join('')}</div></div>`;
};
A.people = () => { const r = $('ir'); if (!r) return; const t = () => $('iwrap').style.display = r.value === 'parent' ? '' : 'none'; r.onchange = t; t();
  $('invf').onsubmit = async e => { e.preventDefault(); try { await run(sb.from('invites').insert({ school_id:S.school, email:$('ie').value.trim().toLowerCase(), role:r.value, student_id:r.value === 'parent' ? $('is').value : null, created_by:S.user.id })); toast('Invite saved. Ask them to sign in with that email.'); draw(); } catch(err) { fail(err); } }; };

V.alerts = async () => {
  const a = await run(sb.from('alerts').select('*').eq('school_id', S.school).order('created_at', { ascending:false }).limit(10));
  let acks = 0; if (a[0]) acks = (await run(sb.from('alert_acks').select('user_id').eq('alert_id', a[0].id))).length;
  const mem = await run(sb.from('memberships').select('user_id').eq('school_id', S.school));
  const people = new Set(mem.map(m => m.user_id)).size;
  return `<h2>Emergency alert</h2><p class="sub">Shows as a red banner on every screen until each person taps "Got it".</p>
  <form class="card" id="af"><label for="atp">1. Template</label><select id="atp">${Object.keys(TPL).map(k => `<option>${k}</option>`).join('')}</select><label for="am">2. Message</label><textarea id="am" rows="3">${TPL.Lockdown}</textarea><p><b>3. Goes to:</b> everyone at this school (${people} people)</p><button class="danger">Review and send</button></form>
  ${a.length ? `<div class="card" style="margin-top:14px"><h3>Latest alert</h3><p>${esc(a[0].message)}</p><div class="bar"><i style="width:${people ? acks/people*100 : 0}%"></i></div><p class="small">${acks} of ${people} tapped "Got it" · ${dt(a[0].created_at)} ${tm(a[0].created_at)}</p>${a[0].active ? `<button data-endalert="${a[0].id}">End this alert</button>` : '<span class="tag t-g">Ended</span>'}</div>` : ''}`;
};
A.alerts = () => { const t = $('atp'); if (!t) return; t.onchange = () => $('am').value = TPL[t.value];
  $('af').onsubmit = e => { e.preventDefault(); const msg = $('am').value.trim(), kind = t.value;
    dlg(`<h3 style="color:var(--red)">Send this alert now?</h3><p>${esc(msg)}</p><div class="row"><button id="cx">Go back</button><button class="danger" id="go">Send now</button></div>`);
    $('cx').onclick = closeDlg;
    $('go').onclick = async () => { try { await run(sb.from('alerts').update({ active:false }).eq('school_id', S.school).eq('active', true)); await run(sb.from('alerts').insert({ school_id:S.school, kind, message:msg })); closeDlg(); toast('Alert sent'); alerts(); draw(); } catch(err) { fail(err); } }; }; };

V.budget = async () => {
  const [lines, entries] = await Promise.all([run(sb.from('budget_lines').select('*').eq('school_id', S.school).eq('fiscal_year', S.fy)), run(sb.from('budget_entries').select('*').eq('school_id', S.school).eq('fiscal_year', S.fy).order('happened_on', { ascending:false }))]);
  const cats = {}; lines.forEach(l => cats[l.kind+'|'+l.category] = { ...l, actual:0 }); entries.forEach(e => { const k = e.kind+'|'+e.category; cats[k] = cats[k] || { kind:e.kind, category:e.category, planned:0, actual:0 }; cats[k].actual += Number(e.amount); });
  const sum = (k, f) => Object.values(cats).filter(c => c.kind === k).reduce((a,c) => a + Number(c[f]||0), 0);
  const inc = sum('income','actual'), exp = sum('expense','actual'), pinc = sum('income','planned'), pexp = sum('expense','planned');
  const y = Number(S.fy.slice(0,4)); const years = [y-1, y, y+1].map(v => `${v}-${String(v+1).slice(2)}`);
  const rows = k => Object.values(cats).filter(c => c.kind === k).sort((a,b) => b.planned - a.planned).map(c => { const pct = c.planned ? c.actual / c.planned * 100 : 0; return `<tr><td data-l="Category"><b>${esc(c.category)}</b></td><td data-l="Planned">${money(c.planned)}</td><td data-l="Actual">${money(c.actual)}</td><td data-l="Used" style="min-width:120px"><div class="bar ${k==='expense'&&pct>100?'over':''}"><i style="width:${Math.min(pct,100)}%"></i></div><span class="small">${Math.round(pct)}%</span></td></tr>`; }).join('');
  return `<h2>Operating budget</h2><p class="sub">Only the principal and office can see this. School year runs September to August.</p>
  <div class="seg">${years.map(v => `<button data-fy="${v}" aria-pressed="${S.fy===v}">${v}</button>`).join('')}</div>
  <div class="grid"><div class="card"><div class="small">Income so far</div><div class="big">${money(inc)}</div><p class="small">of ${money(pinc)} planned</p></div><div class="card"><div class="small">Spent so far</div><div class="big">${money(exp)}</div><p class="small">of ${money(pexp)} planned</p></div><div class="card"><div class="small">Net</div><div class="big" style="color:${inc-exp<0?'var(--red)':'var(--gd)'}">${money(inc-exp)}</div><p class="small">Planned net ${money(pinc-pexp)}</p></div></div>
  <div class="card" style="margin-top:14px"><h3>Expenses</h3><div class="scroll"><table class="stack"><thead><tr><th>Category</th><th>Planned</th><th>Actual</th><th>Used</th></tr></thead><tbody>${rows('expense') || '<tr><td colspan="4">No expense lines yet.</td></tr>'}</tbody></table></div></div>
  <div class="card" style="margin-top:14px"><h3>Income</h3><div class="scroll"><table class="stack"><thead><tr><th>Category</th><th>Planned</th><th>Received</th><th>Progress</th></tr></thead><tbody>${rows('income') || '<tr><td colspan="4">No income lines yet.</td></tr>'}</tbody></table></div></div>
  <div class="grid" style="margin-top:14px">
  <form class="card" id="blf"><h3>Plan a budget line</h3><div class="row"><div><label for="bk">Type</label><select id="bk"><option value="expense">Expense</option><option value="income">Income</option></select></div><div><label for="bc">Category</label><input id="bc" list="bcats" required></div></div><label for="bp">Planned for the year (CAD)</label><input id="bp" type="number" min="0" step="1" required><div class="row"><button class="pri">Save line</button></div></form>
  <form class="card" id="bef"><h3>Record income or spending</h3><div class="row"><div><label for="ek">Type</label><select id="ek"><option value="expense">Spending</option><option value="income">Income</option></select></div><div><label for="ec">Category</label><input id="ec" list="bcats" required></div></div><div class="row"><div><label for="ea">Amount (CAD)</label><input id="ea" type="number" min="0" step="0.01" required></div><div><label for="ed">Date</label><input id="ed" type="date" value="${today()}" required></div></div><label for="en">Note</label><input id="en"><div class="row"><button class="pri">Record</button></div></form></div>
  <datalist id="bcats">${['Tuition','Grants','Fundraising','Salaries','Rent','Supplies','Food','Utilities','Insurance','Training','Maintenance','Technology'].map(c => `<option>${c}</option>`).join('')}</datalist>
  <div class="card" style="margin-top:14px"><h3>Recent entries</h3><div class="scroll"><table class="stack"><thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Amount</th><th>Note</th><th></th></tr></thead><tbody>${entries.slice(0,50).map(e => `<tr><td data-l="Date">${dt(e.happened_on+'T12:00')}</td><td data-l="Type">${e.kind==='income'?'Income':'Spending'}</td><td data-l="Category">${esc(e.category)}</td><td data-l="Amount">${money(e.amount)}</td><td data-l="Note">${esc(e.note||'')}</td><td><button data-delentry="${e.id}">Remove</button></td></tr>`).join('') || '<tr><td colspan="6">Nothing recorded yet.</td></tr>'}</tbody></table></div></div>`;
};
A.budget = () => {
  const f1 = $('blf'); if (!f1) return;
  f1.onsubmit = async e => { e.preventDefault(); try { await run(sb.from('budget_lines').upsert({ school_id:S.school, fiscal_year:S.fy, kind:$('bk').value, category:$('bc').value.trim(), planned:Number($('bp').value) }, { onConflict:'school_id,fiscal_year,kind,category' })); toast('Budget line saved'); draw(); } catch(err) { fail(err); } };
  $('bef').onsubmit = async e => { e.preventDefault(); try { await run(sb.from('budget_entries').insert({ school_id:S.school, fiscal_year:S.fy, kind:$('ek').value, category:$('ec').value.trim(), amount:Number($('ea').value), happened_on:$('ed').value, note:$('en').value.trim()||null })); toast('Recorded'); draw(); } catch(err) { fail(err); } };
};

V.staff = async () => {
  const c = await run(sb.from('staff_contacts').select('*').eq('school_id', S.school).order('full_name'));
  return `<h2>Staff contacts</h2><p class="sub">Private: only the principal and office see this list. Each staff member can see and update only their own entry.</p>
  <div class="row" style="margin-bottom:12px"><button class="pri" id="addsc">Add a staff member</button></div>
  ${c.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Name</th><th>Position</th><th>Phone</th><th>Email</th><th>Emergency contact</th><th></th></tr></thead><tbody>${c.map(x => `<tr><td data-l="Name"><b>${esc(x.full_name)}</b></td><td data-l="Position">${esc(x.position||'')}</td><td data-l="Phone">${esc(x.phone||'')}</td><td data-l="Email">${esc(x.email||'')}</td><td data-l="Emergency">${esc(x.emergency_contact||'')}</td><td><button data-editsc="${x.id}">Edit</button></td></tr>`).join('')}</tbody></table></div>` : empty('No staff contacts yet.')}`;
};
function staffForm(x = {}, self = false) {
  dlg(`<h3>${x.id ? 'Edit contact' : 'Add a staff member'}</h3><form id="scf"><label for="sfn">Full name</label><input id="sfn" required value="${esc(x.full_name || (self ? S.name : ''))}">
  <label for="sp">Position</label><input id="sp" value="${esc(x.position||'')}"><div class="row"><div><label for="sph">Phone</label><input id="sph" type="tel" value="${esc(x.phone||'')}"></div><div><label for="sem">Email</label><input id="sem" type="email" value="${esc(x.email||'')}"></div></div>
  <label for="sha">Home address</label><input id="sha" value="${esc(x.home_address||'')}"><label for="sec">Emergency contact</label><input id="sec" value="${esc(x.emergency_contact||'')}"><label for="sno">Notes</label><textarea id="sno" rows="2">${esc(x.notes||'')}</textarea>
  <div class="row"><button type="button" id="cx">Cancel</button><button class="pri">Save</button></div></form>`);
  $('cx').onclick = closeDlg;
  $('scf').onsubmit = async e => { e.preventDefault(); const row = { school_id:S.school, full_name:$('sfn').value.trim(), position:$('sp').value.trim()||null, phone:$('sph').value.trim()||null, email:$('sem').value.trim()||null, home_address:$('sha').value.trim()||null, emergency_contact:$('sec').value.trim()||null, notes:$('sno').value.trim()||null, updated_at:new Date().toISOString() };
    if (self && !x.id) row.user_id = S.user.id;
    try { if (x.id) await run(sb.from('staff_contacts').update(row).eq('id', x.id)); else await run(sb.from('staff_contacts').insert(row)); closeDlg(); toast('Saved'); draw(); } catch(err) { fail(err); } };
}
V.mycontact = async () => {
  const c = await run(sb.from('staff_contacts').select('*').eq('user_id', S.user.id).eq('school_id', S.school));
  S.myContact = c[0];
  return `<h2>My contact details</h2><p class="sub">Only you and the school's principal and office can see this.</p>${c[0] ? `<div class="card"><p><b>${esc(c[0].full_name)}</b><br>${esc(c[0].phone||'')}<br>${esc(c[0].email||'')}<br>Emergency: ${esc(c[0].emergency_contact||'')}</p><button id="editmine">Edit</button></div>` : `<div class="card"><p>The office has not linked a contact entry to your account yet.</p></div>`}`;
};
A.mycontact = () => { const b = $('editmine'); if (b) b.onclick = () => staffForm(S.myContact, true); };

V.billing = async () => {
  const sc = await run(sb.from('schools').select('*').eq('id', S.school).single());
  const w = await run(sb.from('waiver_requests').select('*').eq('school_id', S.school).order('created_at', { ascending:false }));
  const link = sc.plan === 'annual' ? HUB.payAnnualLink : HUB.payMonthlyLink;
  return `<h2>Billing</h2><p class="sub">Prices in Canadian dollars, per school, for all staff and families.</p>
  <div class="grid">
  <div class="card"><div class="small">Status</div><div class="big" style="font-size:28px">${esc(sc.status.replace('_',' '))}</div><p class="small">${sc.status==='trial' ? `Free trial ends ${dt(sc.trial_ends+'T12:00')}` : sc.paid_until ? `Paid until ${dt(sc.paid_until+'T12:00')}` : ''}</p></div>
  <button class="card" data-plan2="monthly" style="display:block;text-align:left;${sc.plan==='monthly'?'border:2px solid var(--g)':''}"><div class="small">Monthly</div><div class="big">$${HUB.priceMonthly}</div><div class="small">CAD per month</div>${sc.plan==='monthly'?'<span class="tag t-g">Your plan</span>':''}</button>
  <button class="card" data-plan2="annual" style="display:block;text-align:left;${sc.plan==='annual'?'border:2px solid var(--g)':''}"><div class="small">Yearly · save 20%</div><div class="big">$${HUB.priceAnnual}</div><div class="small">CAD per year ($${HUB.priceAnnual/12} a month)</div>${sc.plan==='annual'?'<span class="tag t-g">Your plan</span>':''}</button></div>
  <div class="card" style="margin-top:14px"><h3>Pay</h3>${sc.plan === 'waived' ? '<p>Your fees are waived. Thank you for the work you do.</p>' : link ? `<p>Pay securely by card.</p><a class="btn pri" href="${esc(link)}" target="_blank" rel="noopener">Pay ${sc.plan==='annual'?'$'+HUB.priceAnnual+' for the year':'$'+HUB.priceMonthly+' this month'}</a>` : `<p>Online payment is being set up. Mindlab Systems will email an invoice to the principal before your trial ends.</p>`}</div>
  <form class="card" id="wf" style="margin-top:14px"><h3>Apply for a fee waiver</h3><p class="small">For schools that cannot afford the fee. A person at Mindlab Systems reviews every request.</p>
  <label for="wen">How many children attend?</label><input id="wen" type="number" min="1" required><label for="wr">Tell us about your school and families</label><textarea id="wr" rows="4" required placeholder="e.g. non-profit, families with low income, tuition assistance offered"></textarea><div class="row"><button class="pri">Send request</button></div>
  ${w.length ? `<p class="small">Earlier requests: ${w.map(x => `${dt(x.created_at)} · ${esc(x.status)}`).join(', ')}</p>` : ''}</form>`;
};
A.billing = () => {
  document.querySelectorAll('[data-plan2]').forEach(b => b.onclick = async () => { try { await run(sb.rpc('choose_plan', { p_school:S.school, p_plan:b.dataset.plan2 })); toast('Plan updated'); draw(); } catch(e) { fail(e); } });
  const f = $('wf'); if (f) f.onsubmit = async e => { e.preventDefault(); try { await run(sb.rpc('apply_waiver', { p_school:S.school, p_enrolment:Number($('wen').value), p_reason:$('wr').value.trim() })); toast('Request sent. We will email you.'); draw(); } catch(err) { fail(err); } };
};

V.audit = async () => {
  const a = await run(sb.from('audit_log').select('*').eq('school_id', S.school).order('at', { ascending:false }).limit(200));
  return `<h2>Audit log</h2><p class="sub">Sign-ups, invites, plan changes and waivers. Daily logs, messages and records keep their own author and time.</p>
  <div class="card">${a.length ? `<ul class="tl">${a.map(x => `<li><span class="small">${dt(x.at)}</span><span class="ic">${ic('shield')}</span><span>${esc(x.action)}</span></li>`).join('')}</ul>` : empty('Nothing yet.')}</div>`;
};
V.access = async () => {
  const mem = await run(sb.from('memberships').select('*').eq('school_id', S.school));
  return `<h2>Access</h2><p class="sub">Who has which role at this school. Data is stored in Canada (Canada Central).</p>
  <div class="scroll"><table class="stack"><thead><tr><th>Name</th><th>Role</th><th>Since</th></tr></thead><tbody>${mem.map(m => `<tr><td data-l="Name">${esc(m.display_name||'')}</td><td data-l="Role">${esc(m.role)}</td><td data-l="Since">${dt(m.created_at)}</td></tr>`).join('')}</tbody></table></div>`;
};

V.schools = async () => {
  const s = await run(sb.from('schools').select('*').order('created_at', { ascending:false }));
  const mrr = s.reduce((a,x) => a + (x.status==='active' ? (x.plan==='annual' ? HUB.priceAnnual/12 : x.plan==='monthly' ? HUB.priceMonthly : 0) : 0), 0);
  return `<h2>Schools</h2><p class="sub">Every school on Pink Tower Hub. You see school details only, never children's records.</p>
  <div class="grid"><div class="card"><div class="small">Schools</div><div class="big">${s.length}</div></div><div class="card"><div class="small">On trial</div><div class="big">${s.filter(x=>x.status==='trial').length}</div></div><div class="card"><div class="small">Waived</div><div class="big">${s.filter(x=>x.status==='waived').length}</div></div><div class="card"><div class="small">Monthly revenue (active)</div><div class="big">${money(mrr)}</div></div></div>
  <div class="scroll" style="margin-top:14px"><table class="stack"><thead><tr><th>School</th><th>City</th><th>Plan</th><th>Status</th><th>Trial ends</th><th>Paid until</th><th></th></tr></thead><tbody>${s.map(x => `<tr><td data-l="School"><b>${esc(x.name)}</b></td><td data-l="City">${esc(x.city||'')}</td><td data-l="Plan">${esc(x.plan)}</td><td data-l="Status">${esc(x.status)}</td><td data-l="Trial ends">${dt(x.trial_ends+'T12:00')}</td><td data-l="Paid until">${x.paid_until ? dt(x.paid_until+'T12:00') : '—'}</td><td><button data-markpaid="${x.id}">Mark paid</button></td></tr>`).join('')}</tbody></table></div>`;
};
V.waivers = async () => {
  const w = await run(sb.from('waiver_requests').select('*, schools(name,city)').order('created_at', { ascending:false }));
  return `<h2>Fee waivers</h2><p class="sub">Approve to set the school's fee to $0.</p>
  ${w.length ? w.map(x => `<div class="card" style="margin-bottom:10px"><h3>${esc(x.schools?.name)} · ${esc(x.schools?.city||'')}</h3><p class="small">${dt(x.created_at)} · ${x.enrolment||'?'} children · <b>${esc(x.status)}</b></p><p>${esc(x.reason)}</p>${x.status==='waiting' ? `<div class="row"><button class="pri" data-waive="${x.id}|1">Approve</button><button data-waive="${x.id}|0">Decline</button></div>` : ''}</div>`).join('') : empty('No requests yet.')}`;
};

/* ---------------- Clicks ---------------- */
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  try {
    if (d.tab) { S.showArchived = false; S.tab = d.tab; S.sel = S.role === 'parent' ? S.sel : null; S.act = S.opt = null; drawTabs(); draw(); window.scrollTo(0,0); return; }
    if (d.kidsel) { S.sel = d.kidsel; S.classId = kid(d.kidsel)?.class_id || S.classId; draw(); return; }
    if (d.kid) { S.sel = d.kid; S.act = S.opt = null; draw(); return; }
    if (d.act) { S.act = d.act; S.opt = null; draw(); return; }
    if (d.opt) { S.opt = d.opt; const v = $('logdetail')?.value || ''; await draw(); if ($('logdetail')) $('logdetail').value = v; return; }
    if (d.cls) { S.classId = d.cls; S.sel = null; draw(); return; }
    if (d.range) { S.range = d.range; draw(); return; }
    if (d.thread) { S.thread = d.thread; draw(); return; }
    if (d.fy) { S.fy = d.fy; draw(); return; }
    if (b.id === 'addst') return studentForm();
    if (b.id === 'addcls') return classForm();
    if (d.editst) return studentForm(kid(d.editst));
    if (d.edithealth) return healthForm(d.edithealth);
    if (b.id === 'addsc') return staffForm();
    if (d.editsc) { const x = await run(sb.from('staff_contacts').select('*').eq('id', d.editsc).single()); return staffForm(x); }
    if (d.more) { const [k, id, a, c] = d.more.split('|'); return moreMenu(k, id, a === '1', c === '1'); }
    if (d.togglearch) { S.showArchived = !S.showArchived; return draw(); }
    if (d.archthread) { const ms = await run(sb.from('messages').select('id').eq('student_id', d.archthread)); const have = new Set((await run(sb.from('message_archives').select('message_id').eq('user_id', S.user.id))).map(a => a.message_id)); const rows = ms.filter(m => !have.has(m.id)).map(m => ({ message_id:m.id })); if (rows.length) await run(sb.from('message_archives').insert(rows)); S.thread = null; toast('Conversation archived'); return draw(); }
    if (d.delpost) { await run(sb.from('class_posts').delete().eq('id', d.delpost)); return draw(); }
    if (d.delmeal) { await run(sb.from('meals').delete().eq('id', d.delmeal)); return draw(); }
    if (d.delnews) { await run(sb.from('news').delete().eq('id', d.delnews)); return draw(); }
    if (d.delinv) { await run(sb.from('invites').delete().eq('id', d.delinv)); return draw(); }
    if (d.delentry) { await run(sb.from('budget_entries').delete().eq('id', d.delentry)); return draw(); }
    if (d.delmem) { const [u, r] = d.delmem.split('|'); await run(sb.from('memberships').delete().eq('school_id', S.school).eq('user_id', u).eq('role', r)); toast('Removed'); return draw(); }
    if (d.hreq) { const [id, st] = d.hreq.split('|'); await run(sb.from('health_change_requests').update({ status:st }).eq('id', id)); return draw(); }
    if (d.endalert) { await run(sb.from('alerts').update({ active:false }).eq('id', d.endalert)); alerts(); return draw(); }
    if (d.rcopen) { const [s, t] = d.rcopen.split('|'); S.rcStudent = s; S.rcTerm = t; return draw(); }
    if (d.rcpub) { await run(sb.from('report_cards').update({ status:'published', updated_at:new Date().toISOString() }).eq('id', d.rcpub)); toast('Published to family'); return draw(); }
    if (d.waive) { const [id, ok] = d.waive.split('|'); await run(sb.rpc('decide_waiver', { p_id:id, p_approve:ok === '1' })); toast(ok === '1' ? 'Waiver approved' : 'Waiver declined'); return draw(); }
    if (d.markpaid) { dlg(`<h3>Mark as paid</h3><form id="mp"><label for="pu">Paid until</label><input id="pu" type="date" required><div class="row"><button type="button" id="cx">Cancel</button><button class="pri">Save</button></div></form>`); $('cx').onclick = closeDlg; $('mp').onsubmit = async ev => { ev.preventDefault(); try { await run(sb.from('schools').update({ status:'active', paid_until:$('pu').value }).eq('id', d.markpaid)); closeDlg(); draw(); } catch(err) { fail(err); } }; return; }
  } catch(err) { fail(err); }
});

sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_IN' && !S.user) boot(); if (ev === 'SIGNED_OUT') { S.user = null; authView(); } });
boot().catch(fail);
})();
