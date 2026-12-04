const S = [['Plumbing', '🔧', 'Taps, leaks & pipes', 199], ['Electrical', '⚡', 'Wiring, lights & switches', 149], ['AC service', '❄️', 'Repair, cleaning & install', 399], ['Home cleaning', '🧹', 'A fresh, tidy home', 499], ['Painting', '🎨', 'Walls, rooms & refreshes', 999], ['Carpentry', '🪚', 'Furniture & woodwork', 299]];
const P = [
  {
    id: 'p1', name: 'Aromal VV', service: 'Plumbing', icon: '👨🏽‍🔧', rating: 4.9, reviews: 128, years: 8, price: 350, area: 'Edappally, Kochi', available: 'Today, 2–5 PM', verified: true, skills: ['Leak repair', 'Tap fitting', 'Pipe work']
  },
  {
    id: 'p2', name: 'D Aromal', service: 'Electrical', icon: '👨‍🏭', rating: 4.9, reviews: 96, years: 7, price: 299, area: 'Kazhakkoottam, Thiruvananthapuram', available: 'Today, 4–7 PM', verified: true, skills: ['Wiring', 'Lighting', 'Safety checks']
  },
  {
    id: 'p3', name: 'Sreehari', service: 'AC service', icon: '🧑🏽‍🔧', rating: 4.8, reviews: 84, years: 9, price: 499, area: 'Kozhikode Beach, Kozhikode', available: 'Tomorrow, 9 AM–12 PM', verified: true, skills: ['AC service', 'Gas check', 'Installation']
  },
  {
    id: 'p4', name: 'Anjana', service: 'Home cleaning', icon: '👩🏻‍🔧', rating: 4.8, reviews: 74, years: 6, price: 599, area: 'Punkunnam, Thrissur', available: 'Today, 1–4 PM', verified: true, skills: ['Kitchen', 'Bathrooms', 'Move-in clean']
  },
  {
    id: 'p5', name: 'Sinan', service: 'Painting', icon: '👨🏻‍🎨', rating: 4.7, reviews: 63, years: 11, price: 1200, area: 'Kollam Beach, Kollam', available: 'Tomorrow, 10 AM–2 PM', verified: true, skills: ['Interior paint', 'Touch-ups', 'Putty']
  },
  {
    id: 'p6', name: 'Edwin', service: 'Carpentry', icon: '👨‍🏭', rating: 4.9, reviews: 51, years: 5, price: 399, area: 'Kottayam town, Kottayam', available: 'Today, 3–6 PM', verified: true, skills: ['Furniture repair', 'Shelves', 'Door fitting']
  }
];
const DBKEY = 'fixnear_demo_2026';
let user = null, toastTimer, welcomed = false, pendingBook = null;
let db = load();

function load() {
  try {
    let x = JSON.parse(localStorage.getItem(DBKEY));
    if (x && x.providers) {
      x.providers.forEach(p => {
        let fresh = P.find(seed => seed.id === p.id);
        if (fresh)
          p.name = fresh.name;
      });
      if (!x.complaints)
        x.complaints = [];
      if (x.currentUserId && x.users) {
        user = x.users.find(u => u.id === x.currentUserId) || null;
      }
      return x;
    }
  } catch (err) {}
  return {
    providers: P, users: [], jobs: [], complaints: [], currentUserId: null
  };
}

function save() {
  db.currentUserId = user ? user.id : null;
  localStorage.setItem(DBKEY, JSON.stringify(db));
}

function starRating(val) {
  const n = Math.max(0, Math.min(5, Math.round(Number(val) || 0)));
  return '★'.repeat(n) + '☆'.repeat(5 - n);
}

function e(x) {
  return String(x ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function renderNavAuth() {
  const box = document.getElementById('navActions');
  if (!box)
    return;
  if (user) {
    box.innerHTML = `<span class="user-pill" title="${e(user.email)}"><span class="dot"></span>${e(user.name)}</span><button class="btn outline sm" onclick="signOut()">Sign out</button>`;
  } else {
    box.innerHTML = `<button class="btn outline sm" onclick="auth('login')">Sign in</button><button class="btn primary sm" onclick="auth('register')">Create account</button>`;
  }
}

function signOut() {
  user = null;
  save();
  renderNavAuth();
  toast('You have been signed out.');
}

function init() {
  renderNavAuth();
  if (document.getElementById('categories'))
    document.getElementById('categories').innerHTML = S.slice(0, 6).map(s => `<article class="cat" onclick="filter('${e(s[0])}')"><i>${s[1]}</i><b>${e(s[0])}</b><small>From ₹${s[3]}</small></article>`).join('');
  let opts = S.map(s => `<option>${e(s[0])}</option>`).join('');
  if (document.getElementById('serviceFilter'))
    document.getElementById('serviceFilter').innerHTML = '<option>All</option>' + opts;
  if (document.getElementById('bService'))
    document.getElementById('bService').innerHTML = '<option value="">Choose service</option>' + opts;
  if (document.getElementById('contactService'))
    document.getElementById('contactService').innerHTML = '<option>General question</option>' + opts;
  const bDate = document.getElementById('bDate');
  if (bDate)
    bDate.min = new Date().toISOString().slice(0, 10);
  let qp = new URLSearchParams(location.search);
  if (document.getElementById('serviceFilter') && qp.get('service'))
    document.getElementById('serviceFilter').value = qp.get('service');
  if (document.getElementById('proSearch') && qp.get('q'))
    document.getElementById('proSearch').value = qp.get('q');
  renderPros();
}

function menuToggle() {
  document.getElementById('links')?.classList.toggle('open');
}

function menuClose() {
  document.getElementById('links')?.classList.remove('open');
}

function filter(v) {
  location.href = 'technicians.html?service=' + encodeURIComponent(v);
}

function search() {
  let q = (document.getElementById('homeSearch')?.value || '').trim().toLowerCase();
  let found = q ? S.find(s => s[0].toLowerCase().includes(q) || s[2].toLowerCase().includes(q)) : null;
  location.href = 'technicians.html?' + (found ? 'service=' + encodeURIComponent(found[0]) : 'q=' + encodeURIComponent(q));
}

function renderPros() {
  if (!document.getElementById('proGrid'))
    return;
  let q = (document.getElementById('proSearch')?.value || '').toLowerCase();
  let sv = document.getElementById('serviceFilter')?.value || 'All';
  let list = db.providers.filter(p => p.verified && (sv === 'All' || p.service === sv) && (!q || (p.name + ' ' + p.service + ' ' + p.area + ' ' + p.skills.join(' ')).toLowerCase().includes(q)));
  let sort = document.getElementById('sort')?.value;
  if (sort === 'price')
    list.sort((a, b) => a.price - b.price);
  if (sort === 'rating')
    list.sort((a, b) => b.rating - a.rating);
  document.getElementById('proGrid').innerHTML = list.length ? list.map((p, i) => `<article class="pro"><div class="portrait" style="background:${i % 3 === 1 ? 'linear-gradient(135deg,#fff1f2,#ffe4e6)' : i % 3 === 2 ? 'linear-gradient(135deg,#f4f4f5,#e4e4e7)' : ''}">${p.icon}<span class="verified">✓ Verified pro</span></div><div class="probody"><div class="protop"><h3>${e(p.name)}</h3><span class="rating">${starRating(p.rating)} <small>${p.rating} (${p.reviews})</small></span></div><div class="meta">${e(p.service)} · ${p.years} years experience<br>📍 ${e(p.area)}</div><div class="chips"><span class="chip">🕒 ${e(p.available)}</span><span class="chip">${p.reviews} happy homes</span></div><div class="profoot"><div class="price"><b>₹${p.price}</b> <small>starting</small></div><div><button type="button" class="btn soft sm" onclick="profile('${e(p.id)}')">Profile</button> <button type="button" class="btn primary sm" onclick="book('${e(p.service)}','${e(p.id)}')">Book</button></div></div></div></article>`).join('') : '<div class="empty" style="grid-column:1/-1">No technicians match. Try another service.</div>';
}

function open(id) {
  const el = document.getElementById(id);
  if (!el)
    return;
  el.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  document.getElementById(id)?.classList.remove('open');
  if (!document.querySelector('.backdrop.open'))
    document.body.style.overflow = '';
}

function backdrop(ev, id) {
  if (ev.target.id === id)
    closeModal(id);
}

function auth(mode = 'login') {
  let admin = mode === 'admin', provider = mode === 'provider';
  document.getElementById('authTitle').textContent = admin ? 'Admin sign in' : provider ? 'Provider sign in' : mode === 'register' ? 'Create your FixNear account' : 'Welcome back';
  document.getElementById('authBody').innerHTML = `${!admin && !provider ? `<div class="tabs"><button type="button" class="${mode === 'login' ? 'active' : ''}" onclick="auth('login')">Sign in</button><button type="button" class="${mode === 'register' ? 'active' : ''}" onclick="auth('register')">Create account</button></div>` : ''}<form onsubmit="authSubmit(event,'${admin ? 'admin' : provider ? 'provider' : mode}')">${admin ? `<div class="notice">Demo admin: <b>admin</b> · Password: <b>admin123</b></div><div class="field"><label>Admin username</label><input name="username" required></div><div class="field"><label>Password</label><input name="password" type="password" required></div>` : provider ? `<div class="notice">Demo provider PIN: <b>1234</b></div><div class="field"><label>Provider</label><select name="provider">${db.providers.map(p => `<option value="${e(p.id)}">${e(p.name)} — ${e(p.service)}</option>`).join('')}</select></div><div class="field"><label>Provider PIN</label><input name="pin" type="password" required></div>` : mode === 'register' ? `<div class="field"><label>Full name</label><input name="name" placeholder="e.g. sinan goat" required></div><div class="field"><label>Email</label><input name="email" type="email" placeholder="you@example.com" required></div><div class="field"><label>Phone</label><input name="phone" placeholder="+91 98765 43210" required></div><div class="field"><label>Home address</label><input name="address" placeholder="Street, Area, City" required></div><div class="field"><label>Password</label><input name="password" type="password" minlength="6" placeholder="Min. 6 characters" required></div>` : `<div class="field"><label>Email</label><input name="email" type="email" placeholder="you@example.com" required></div><div class="field"><label>Password</label><input name="password" type="password" required></div>`}<button type="submit" class="btn primary" style="width:100%">${admin ? 'Admin sign in' : provider ? 'Open provider dashboard' : mode === 'register' ? 'Create account' : 'Sign in'}</button><p class="muted" style="font-size:11px;margin-top:10px;text-align:center">Demo website: account data stays in this browser.</p></form>`;
  open('authModal');
}

function authSubmit(ev, mode) {
  ev.preventDefault();
  let f = new FormData(ev.target);
  if (mode === 'admin') {
    if (f.get('username') !== 'admin' || f.get('password') !== 'admin123')
      return toast('Admin username or password is incorrect.');
    closeModal('authModal');
    adminDash();
    open('dashModal');
    return;
  }
  if (mode === 'provider') {
    if (f.get('pin') !== '1234')
      return toast('Provider PIN is incorrect.');
    let p = db.providers.find(x => x.id === f.get('provider'));
    if (!p)
      return toast('Provider not found.');
    closeModal('authModal');
    providerDash(p);
    open('dashModal');
    return;
  }
  if (mode === 'register') {
    let u = {
      id: 'u' + Date.now(),
      name: String(f.get('name') || '').trim(),
      email: String(f.get('email') || '').trim().toLowerCase(),
      phone: String(f.get('phone') || '').trim(),
      address: String(f.get('address') || '').trim(),
      password: String(f.get('password') || '')
    };
    if (db.users.some(x => x.email === u.email))
      return toast('That email already has an account.');
    db.users.push(u);
    user = u;
    save();
    renderNavAuth();
    closeModal('authModal');
    toast('Welcome to FixNear, ' + u.name.split(' ')[0] + '!');
    if (pendingBook) {
      let pb = pendingBook;
      pendingBook = null;
      book(pb.service, pb.pid, true);
    }
    return;
  }
  let u = db.users.find(x => x.email === String(f.get('email') || '').trim().toLowerCase() && x.password === String(f.get('password') || ''));
  if (!u)
    return toast('Account not found. Create an account to continue.');
  user = u;
  save();
  renderNavAuth();
  closeModal('authModal');
  toast('Welcome back, ' + u.name.split(' ')[0] + '!');
  if (pendingBook) {
    let pb = pendingBook;
    pendingBook = null;
    book(pb.service, pb.pid, true);
  }
}

function book(service = '', pid = '', focusTime = false) {
  if (!user) {
    pendingBook = { service, pid };
    auth('login');
    toast('Sign in or create an account to select a time and book.');
    return;
  }
  if (service && document.getElementById('bService'))
    document.getElementById('bService').value = service;
  if (user.address && document.getElementById('bAddress'))
    document.getElementById('bAddress').value = user.address;
  const form = document.getElementById('bookingForm');
  if (form)
    form.dataset.pid = pid;
  const banner = document.getElementById('selectedProBanner');
  const title = document.getElementById('bookModalTitle');
  if (pid) {
    const pro = db.providers.find(x => x.id === pid);
    if (pro) {
      if (title)
        title.textContent = 'Book ' + pro.name + ' · Select time';
      if (banner)
        banner.innerHTML = `<div class="notice" style="margin-top:0;display:flex;justify-content:space-between;align-items:center;gap:10px"><div><b>${pro.icon} ${e(pro.name)}</b> (${e(pro.service)})<br><small>Available slot: <b>${e(pro.available)}</b> · Starts at ₹${pro.price}</small></div><span class="badge">Selected Pro</span></div>`;
      const cityMatch = ['Kochi', 'Thiruvananthapuram', 'Kozhikode', 'Thrissur', 'Kollam', 'Kottayam'].find(c => pro.area.includes(c));
      if (cityMatch && document.getElementById('bCity'))
        document.getElementById('bCity').value = cityMatch;
    } else {
      if (title)
        title.textContent = 'Tell us what needs fixing';
      if (banner)
        banner.innerHTML = '';
    }
  } else {
    if (title)
      title.textContent = 'Tell us what needs fixing';
    if (banner)
      banner.innerHTML = '';
  }
  open('bookModal');
  if (focusTime) {
    setTimeout(() => document.getElementById('bTime')?.focus(), 120);
  }
}

function submitBooking(ev) {
  ev.preventDefault();
  if (!user) {
    auth('login');
    return;
  }
  let service = document.getElementById('bService').value;
  let pid = document.getElementById('bookingForm').dataset.pid;
  let providers = db.providers.filter(p => p.verified && p.service === service);
  if (pid) {
    const chosen = db.providers.find(p => p.id === pid);
    if (chosen)
      providers = [chosen, ...providers.filter(p => p.id !== pid)];
  }
  let file = document.getElementById('bPhoto').files[0];
  let job = {
    id: 'FN-' + Date.now().toString().slice(-7),
    userId: user.id,
    customer: user.name,
    service,
    city: document.getElementById('bCity').value,
    date: document.getElementById('bDate').value,
    time: document.getElementById('bTime').value,
    address: document.getElementById('bAddress').value,
    problem: document.getElementById('bProblem').value,
    notes: document.getElementById('bNotes').value,
    photo: file ? file.name : '',
    status: 'Quotes ready',
    timeline: ['Request received'],
    accepted: null,
    quotes: providers.slice(0, 3).map((p, i) => ({
      pid: p.id,
      price: p.price + 75 * i,
      duration: ['1–2 hours', 'About 2 hours', '2–3 hours'][i % 3],
      note: [p.id === pid ? 'Preferred technician selected via chat/listing.' : 'Includes inspection and standard materials.', 'Clear price before work starts.', 'Available for your selected date.'][i % 3]
    }))
  };
  db.jobs.unshift(job);
  save();
  ev.target.reset();
  closeModal('bookModal');
  toast('Request ' + job.id + ' created. Compare quotes when ready.');
  jobDetail(job.id);
}

function requests() {
  if (!user) {
    auth('login');
    toast('Sign in to view your requests.');
    return;
  }
  let jobs = db.jobs.filter(j => j.userId === user.id);
  document.getElementById('reqTitle').textContent = 'My FixNear requests';
  document.getElementById('reqBody').innerHTML = jobs.length ? jobs.map(j => `<div class="row"><div><b>${e(j.service)}</b> <span class="badge">${e(j.status)}</span><div class="muted">${e(j.id)} · ${e(j.date)} · ${e(j.city)}</div></div><button type="button" class="btn soft sm" onclick="jobDetail('${e(j.id)}')">View details</button></div>`).join('') : '<div class="empty">No requests yet. Your bookings will appear here.<br><button type="button" class="btn primary" style="margin-top:13px" onclick="closeModal(\'reqModal\');book()">Create a request</button></div>';
  open('reqModal');
}

function jobDetail(id) {
  let j = db.jobs.find(x => x.id === id);
  if (!j)
    return;
  document.getElementById('reqTitle').textContent = 'Job details · ' + j.id;
  let stages = ['Request received', 'Quote approved', 'Scheduled', 'In progress', 'Completed'];
  let idx = Math.max(0, stages.indexOf(j.timeline.at(-1)));
  document.getElementById('reqBody').innerHTML = `<div class="row"><div><span class="eyebrow">${e(j.service)} · ${e(j.city)}</span><h2>${e(j.problem)}</h2></div><span class="badge">${e(j.status)}</span></div><div class="timeline">${stages.map((s, i) => `<div class="tstep ${i <= idx ? 'done' : ''}">${e(s)}</div>`).join('')}</div><div class="formgrid"><div><b>Preferred schedule</b><p>${e(j.date)} · ${e(j.time)}</p></div><div><b>Service address</b><p>${e(j.address)}</p></div><div><b>Service notes</b><p>${e(j.notes || 'None')}</p></div><div><b>Photo</b><p>${e(j.photo || 'None attached')}</p></div></div>${j.accepted ? `<div class="notice">Approved quote: ₹${j.accepted.price} from ${e(db.providers.find(p => p.id === j.accepted.pid)?.name || 'Provider')} · ${e(j.accepted.duration)}<br>${e(j.accepted.note)}</div>` : ''}${j.review ? `<div class="notice">Your rating: ${starRating(j.review.rating)} (${j.review.rating}/5)${j.review.comment ? `<br>“${e(j.review.comment)}”` : ''}</div>` : ''}<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">${!j.accepted && j.status !== 'Cancelled' ? `<button type="button" class="btn primary" onclick="quotes('${e(j.id)}')">Compare quotes</button><button type="button" class="btn outline" onclick="cancelJob('${e(j.id)}')">Cancel request</button>` : ''}${j.accepted && j.status !== 'Completed' && j.status !== 'Cancelled' ? `<button type="button" class="btn soft" onclick="updateJob('${e(j.id)}','In progress')">Mark started</button><button type="button" class="btn primary" onclick="updateJob('${e(j.id)}','Completed')">Mark completed</button>` : ''}${j.status === 'Completed' ? `<button type="button" class="btn primary" onclick="review('${e(j.id)}')">${j.review ? 'Update review' : 'Leave a review'}</button>` : ''}</div>`;
  open('reqModal');
}

function quotes(id) {
  let j = db.jobs.find(x => x.id === id);
  if (!j)
    return;
  document.getElementById('reqTitle').textContent = 'Compare provider quotes';
  document.getElementById('reqBody').innerHTML = `<p class="muted">${e(j.service)} · ${e(j.date)}. Choose a provider to approve the quote.</p><div class="quoteGrid">${j.quotes.length ? j.quotes.map((q, i) => {
    let p = db.providers.find(x => x.id === q.pid);
    return p ? `<article class="quoteCard ${i === 0 ? 'best' : ''}"><span class="badge">${i ? 'Verified pro' : 'Top rated'}</span><h3>${e(p.name)}</h3><small>${starRating(p.rating)} ${p.rating} · ${p.years} years · ${e(p.area)}</small><div class="amount">₹${q.price}</div><small>${e(q.duration)}</small><p class="muted">${e(q.note)}</p><button type="button" class="btn primary sm" onclick="accept('${e(j.id)}',${i})">Accept quote</button></article>` : '';
  }).join('') : '<div class="empty">No quotes available for this service yet.</div>'}</div><p class="notice">Demo estimates. Confirm final pricing with your provider.</p>`;
}

function accept(id, quoteIdx) {
  let j = db.jobs.find(x => x.id === id);
  let q = j?.quotes?.[quoteIdx];
  if (!j || !q)
    return;
  j.accepted = {
    pid: q.pid,
    price: q.price,
    duration: q.duration,
    note: q.note
  };
  j.status = 'Quote approved';
  if (!j.timeline.includes('Quote approved'))
    j.timeline.push('Quote approved');
  save();
  jobDetail(id);
  toast('Quote approved. Your provider can confirm the schedule.');
}

function cancelJob(id) {
  let j = db.jobs.find(x => x.id === id);
  if (!j)
    return;
  j.status = 'Cancelled';
  if (!j.timeline.includes('Cancelled'))
    j.timeline.push('Cancelled');
  save();
  jobDetail(id);
  toast('Request cancelled.');
}

function updateJob(id, status) {
  let j = db.jobs.find(x => x.id === id);
  if (!j)
    return;
  j.status = status;
  if (!j.timeline.includes(status))
    j.timeline.push(status);
  save();
  jobDetail(id);
  toast('Job updated.');
}

let rateValue = 5;

function pickStar(n) {
  rateValue = Math.max(1, Math.min(5, Number(n) || 5));
  document.querySelectorAll('#rateStars button').forEach((btn, idx) => {
    btn.classList.toggle('on', idx < rateValue);
  });
}

function review(id) {
  let j = db.jobs.find(x => x.id === id);
  if (!j)
    return;
  let p = db.providers.find(x => x.id === j.accepted?.pid);
  let initialRating = j.review?.rating || 5;
  let initialComment = j.review?.comment || '';
  rateValue = initialRating;
  document.getElementById('reqTitle').textContent = 'Rate your technician';
  document.getElementById('reqBody').innerHTML = `<p class="muted">How was ${e(p ? p.name : 'your technician')}'s ${e(j.service)} work?</p><div class="rate" id="rateStars">${[1, 2, 3, 4, 5].map(n => `<button type="button" onclick="pickStar(${n})">★</button>`).join('')}</div><div class="field"><label for="rateText">Your review (optional)</label><textarea id="rateText" placeholder="Tell others about the work">${e(initialComment)}</textarea></div><button type="button" class="btn primary" onclick="sendReview('${e(j.id)}')">Submit rating</button> <button type="button" class="btn outline" onclick="jobDetail('${e(j.id)}')">Back</button>`;
  pickStar(initialRating);
}

function sendReview(jobId) {
  let j = db.jobs.find(x => x.id === jobId);
  if (!j)
    return;
  let comment = (document.getElementById('rateText')?.value || '').trim();
  let p = db.providers.find(x => x.id === j.accepted?.pid);
  let isUpdate = Boolean(j.review);
  j.review = {
    rating: rateValue,
    comment,
    date: new Date().toISOString().slice(0, 10)
  };
  if (p && !isUpdate) {
    let prevTotal = (Number(p.rating) || 0) * (Number(p.reviews) || 0);
    p.reviews = (Number(p.reviews) || 0) + 1;
    p.rating = Number(((prevTotal + rateValue) / p.reviews).toFixed(1));
  }
  save();
  renderPros();
  toast('Thank you! Your rating has been saved.');
  jobDetail(jobId);
}

function profile(id) {
  let p = db.providers.find(x => x.id === id);
  if (!p)
    return;
  document.getElementById('profileBody').innerHTML = `<div class="portrait">${p.icon}<span class="verified">✓ Verified professional</span></div><h2>${e(p.name)}</h2><span class="rating">${starRating(p.rating)} ${p.rating} · ${p.reviews} reviews · ${p.years} years experience</span><p class="muted">Friendly, reliable home service with a clear quote before any work begins.</p><div class="chips">${p.skills.map(s => `<span class="chip">${e(s)}</span>`).join('')}</div><div class="row"><span>Service area</span><b>${e(p.area)}</b></div><div class="row"><span>Availability</span><b>${e(p.available)}</b></div><div class="row"><span>Starting price</span><b>₹${p.price}</b></div><p class="stars">★★★★★</p><p>“Clear communication and careful work. I’d happily book again.”</p><button type="button" class="btn primary" onclick="closeModal('profileModal');book('${e(p.service)}','${e(p.id)}',true)">Select time & book</button>`;
  open('profileModal');
}

function providerDash(p) {
  if (!p)
    return;
  let jobs = db.jobs.filter(j => j.quotes.some(q => q.pid === p.id) || j.accepted?.pid === p.id);
  let earn = jobs.filter(j => j.status === 'Completed' && j.accepted).reduce((a, j) => a + j.accepted.price, 0);
  document.getElementById('dashTitle').textContent = p.name + ' · Provider dashboard';
  document.getElementById('dashBody').innerHTML = `<div class="notice">Demo provider dashboard · PIN 1234. Updates are saved in this browser.</div><div class="dashgrid"><div class="dashstat"><b>${jobs.length}</b><small>Requests</small></div><div class="dashstat"><b>${jobs.filter(j => !j.accepted && j.status !== 'Cancelled').length}</b><small>Quotes pending</small></div><div class="dashstat"><b>${jobs.filter(j => j.status === 'Completed').length}</b><small>Completed</small></div><div class="dashstat"><b>₹${earn}</b><small>Demo earnings</small></div></div><h3>Availability</h3><div class="field"><select onchange="availability('${e(p.id)}',this.value)"><option>${e(p.available)}</option><option>Today, 9 AM–12 PM</option><option>Today, 1–4 PM</option><option>Tomorrow, 9 AM–12 PM</option><option>Tomorrow, 2–5 PM</option><option>Unavailable</option></select></div><h3>Requests & quotes</h3>${jobs.length ? jobs.map(j => `<div class="row"><div><b>${e(j.service)} · ${e(j.id)}</b><div class="muted">${e(j.date)} · ${e(j.time)} · ${e(j.status)}</div></div>${j.accepted?.pid === p.id && j.status !== 'Completed' && j.status !== 'Cancelled' ? `<div><button type="button" class="btn soft sm" onclick="providerUpdate('${e(j.id)}','In progress','${e(p.id)}')">Start</button> <button type="button" class="btn primary sm" onclick="providerUpdate('${e(j.id)}','Completed','${e(p.id)}')">Complete</button></div>` : `<span class="badge">Quote ₹${j.quotes.find(q => q.pid === p.id)?.price || '—'}</span>`}</div>`).join('') : '<div class="empty">No requests yet.</div>'}`;
}

function availability(id, v) {
  let p = db.providers.find(x => x.id === id);
  if (!p)
    return;
  p.available = v;
  save();
  renderPros();
  toast('Availability updated.');
}

function providerUpdate(jobId, status, providerId) {
  let j = db.jobs.find(x => x.id === jobId);
  if (!j || j.accepted?.pid !== providerId)
    return;
  j.status = status;
  if (!j.timeline.includes(status))
    j.timeline.push(status);
  save();
  let p = db.providers.find(x => x.id === providerId);
  if (p)
    providerDash(p);
  toast('Job updated to ' + status + '.');
}

function adminDash() {
  document.getElementById('dashTitle').textContent = 'FixNear · Admin dashboard';
  document.getElementById('dashBody').innerHTML = `<div class="notice">Demo admin · admin / admin123. Data stays in this browser.</div><div class="dashgrid"><div class="dashstat"><b>${db.users.length}</b><small>Customers</small></div><div class="dashstat"><b>${db.providers.length}</b><small>Providers</small></div><div class="dashstat"><b>${db.jobs.length}</b><small>Requests</small></div><div class="dashstat"><b>${db.jobs.filter(j => j.status === 'Completed').length}</b><small>Completed jobs</small></div></div><h3>Provider verification</h3>${db.providers.map(p => `<div class="row"><div><b>${e(p.name)}</b><div class="muted">${e(p.service)} · ${e(p.area)} · ${p.verified ? 'Verified' : 'Needs review'}</div></div><div><button type="button" class="btn ${p.verified ? 'soft' : 'primary'} sm" onclick="verify('${e(p.id)}')">${p.verified ? 'Verified ✓' : 'Verify'}</button> <button type="button" class="btn outline sm" onclick="removeProvider('${e(p.id)}')">Remove</button></div></div>`).join('')}<h3 style="margin-top:22px">Users & service requests</h3><div class="tablewrap"><table><tr><th>Job</th><th>Customer</th><th>Service</th><th>Date</th><th>Status</th></tr>${db.jobs.map(j => `<tr><td>${e(j.id)}</td><td>${e(j.customer)}</td><td>${e(j.service)}</td><td>${e(j.date)}</td><td>${e(j.status)}</td></tr>`).join('') || '<tr><td colspan="5">No requests yet</td></tr>'}</table></div><h3 style="margin-top:22px">Customer accounts</h3><div class="tablewrap"><table><tr><th>Name</th><th>Email</th><th>Phone</th><th>Action</th></tr>${db.users.map(u => `<tr><td>${e(u.name)}</td><td>${e(u.email)}</td><td>${e(u.phone)}</td><td><button type="button" class="btn outline sm" onclick="removeCustomer('${e(u.id)}')">Remove</button></td></tr>`).join('') || '<tr><td colspan="4">No accounts yet</td></tr>'}</table></div><h3 style="margin-top:22px">Service categories</h3><div class="chips">${S.map(s => `<span class="chip">${s[1]} ${e(s[0])}</span>`).join('')}</div><h3 style="margin-top:22px">Complaints & support</h3><div class="tablewrap"><table><tr><th>Customer</th><th>Phone</th><th>Topic</th><th>Message</th><th>Status</th><th>Action</th></tr>${db.complaints.map(c => `<tr><td>${e(c.name)}</td><td>${e(c.phone)}</td><td>${e(c.topic)}</td><td>${e(c.message)}</td><td>${e(c.status)}</td><td>${c.status === 'Open' ? `<button type="button" class="btn soft sm" onclick="resolveComplaint('${e(c.id)}')">Resolve</button>` : 'Resolved'}</td></tr>`).join('') || '<tr><td colspan="6">No complaints or contact messages</td></tr>'}</table></div><h3 style="margin-top:22px">Reports · demand, quotes & completed jobs</h3><div class="tablewrap"><table><tr><th>Service</th><th>Requests</th><th>Provider activity</th><th>Quotes</th><th>Completed</th></tr>${S.map(s => {
    let x = db.jobs.filter(j => j.service === s[0]);
    return `<tr><td>${e(s[0])}</td><td>${x.length}</td><td>${db.providers.filter(p => p.service === s[0]).length} providers</td><td>${x.reduce((n, j) => n + j.quotes.length, 0)}</td><td>${x.filter(j => j.status === 'Completed').length}</td></tr>`;
  }).join('')}</table></div>`;
}

function verify(id) {
  let p = db.providers.find(x => x.id === id);
  if (!p)
    return;
  p.verified = !p.verified;
  save();
  adminDash();
  renderPros();
  toast('Provider verification updated.');
}

function removeProvider(id) {
  if (!confirm('Remove this provider?'))
    return;
  db.providers = db.providers.filter(p => p.id !== id);
  save();
  adminDash();
  renderPros();
  toast('Provider removed.');
}

function removeCustomer(id) {
  if (!confirm('Remove this customer account?'))
    return;
  db.users = db.users.filter(u => u.id !== id);
  if (user && user.id === id) {
    user = null;
    renderNavAuth();
  }
  save();
  adminDash();
  toast('Customer account removed.');
}

function resolveComplaint(id) {
  let c = db.complaints.find(x => x.id === id);
  if (c) {
    c.status = 'Resolved';
    save();
    adminDash();
    toast('Message marked resolved.');
  }
}

function submitContact(ev) {
  ev.preventDefault();
  let fields = ev.target.querySelectorAll('input,select,textarea');
  db.complaints.unshift({
    id: 'C' + Date.now(),
    name: fields[0]?.value || '',
    phone: fields[1]?.value || '',
    topic: fields[2]?.value || '',
    message: fields[3]?.value || '',
    status: 'Open'
  });
  save();
  ev.target.reset();
  toast('Thanks — your message was sent to the FixNear care team.');
}

/* Chatbot with Worker Count, Timings & Direct Booking Redirect */

function chatToggle() {
  const box = document.getElementById('chatbox');
  if (!box)
    return;
  box.classList.toggle('open');
  if (!welcomed && box.classList.contains('open')) {
    welcomed = true;
    bubble('Hi! Ask me how many workers we have, check available worker timings, or click any worker below to select a time and book.');
  }
}

function bubble(text, me = false, workers = []) {
  const m = document.getElementById('messages');
  if (!m)
    return;
  let d = document.createElement('div');
  d.className = 'bubble' + (me ? ' me' : '');
  let p = document.createElement('div');
  p.textContent = text;
  d.appendChild(p);
  if (workers.length) {
    workers.forEach(w => {
      let btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chat-worker-card';
      btn.innerHTML = `<div><b>${w.icon} ${e(w.name)} · ${e(w.service)}</b><small>🕒 ${e(w.available)} · 📍 ${e(w.area.split(',')[0])}</small></div><span class="chat-worker-cta">Book →</span>`;
      btn.onclick = () => selectWorkerFromChat(w.id);
      d.appendChild(btn);
    });
  }
  m.appendChild(d);
  m.scrollTop = m.scrollHeight;
}

function selectWorkerFromChat(pid) {
  const w = db.providers.find(x => x.id === pid);
  if (!w)
    return;
  document.getElementById('chatbox')?.classList.remove('open');
  book(w.service, w.id, true);
}

function ask(text) {
  if (!document.getElementById('chatbox')?.classList.contains('open'))
    chatToggle();
  bubble(text, true);
  const res = reply(text.toLowerCase());
  bubble(res.text, false, res.workers || []);
}

function sendChat() {
  let i = document.getElementById('chatInput');
  let v = i?.value.trim();
  if (v) {
    i.value = '';
    ask(v);
  }
}

function reply(q) {
  const active = db.providers.filter(p => p.verified);
  const available = active.filter(p => p.available && p.available.toLowerCase() !== 'unavailable');
  const matchedService = S.find(s =>
    q.includes(s[0].toLowerCase()) ||
    (s[0] === 'Plumbing' && /\bplumb/.test(q)) ||
    (s[0] === 'Electrical' && /\belectric/.test(q)) ||
    (s[0] === 'AC service' && /\bac\b/.test(q)) ||
    (s[0] === 'Carpentry' && /\bcarpent/.test(q)) ||
    (s[0] === 'Painting' && /\bpaint/.test(q)) ||
    (s[0] === 'Home cleaning' && /\bclean/.test(q))
  );
  if (/\b(how many|count|number of worker|total worker)\b/.test(q)) {
    if (matchedService) {
      const svcWorkers = available.filter(p => p.service === matchedService[0]);
      return {
        text: svcWorkers.length
          ? `We currently have ${svcWorkers.length} verified ${matchedService[0]} worker${svcWorkers.length > 1 ? 's' : ''} available. Tap a worker below to select a time and book:`
          : `We have 0 ${matchedService[0]} workers available right now, though you can still submit a general request.`,
        workers: svcWorkers
      };
    }
    return {
      text: `We currently have ${active.length} verified workers on our team, and ${available.length} of them are available right now.\n\nClick any available worker below to select your time slot and book:`,
      workers: available
    };
  }
  if (/\b(worker|avail|provider|technician|timing|time|list|who)\b/.test(q) || matchedService) {
    const list = matchedService ? available.filter(p => p.service === matchedService[0]) : available;
    if (list.length) {
      return {
        text: `Here are our available ${matchedService ? matchedService[0] + ' ' : ''}workers and their timings (click one to jump to booking & time selection):`,
        workers: list
      };
    }
    return {
      text: 'No workers are marked available for that filter right now. Support hours are daily 8am–8pm, or you can open the booking form to request a custom slot.'
    };
  }
  if (/\b(book|request)\b/.test(q))
    return { text: 'Sign in, choose a service (or tap a worker from our list), select your date & time slot, and send your request.' };
  if (/\bhour/.test(q))
    return { text: 'Our care team is available daily from 8am to 8pm. Individual technician timings are listed when you ask for available workers.' };
  if (/\b(status|track)\b/.test(q)) {
    let id = q.match(/FN-[0-9]+/i), j = id ? db.jobs.find(x => x.id.toLowerCase() === id[0].toLowerCase()) : db.jobs.find(x => x.userId === user?.id);
    return { text: j ? `Request ${j.id}: ${j.status}. Preferred visit: ${j.date}, ${j.time}.` : 'Sign in and open My requests, or send your request ID here.' };
  }
  if (/\b(price|quote|cost)\b/.test(q))
    return { text: 'Prices start from ₹149 depending on the service. Send a request to compare provider quotes side by side.' };
  if (/\b(support|person|complaint)\b/.test(q))
    return { text: 'Our care team is here daily, 8am–8pm. Call 1800 123 4567 or use the contact form.' };
  if (/\bcancel\b/.test(q))
    return { text: 'Open My requests, choose the job and select Cancel request.' };
  return {
    text: `I can tell you how many workers are available (${available.length} right now), show worker timings, or help you book. Tap a worker below to book directly:`,
    workers: available.slice(0, 3)
  };
}

function toast(t) {
  let x = document.getElementById('toast');
  if (!x)
    return;
  x.textContent = t;
  x.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => x.classList.remove('show'), 2800);
}

document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape')
    document.querySelectorAll('.backdrop.open').forEach(x => closeModal(x.id));
});

init();

// splash only on the first page of a visit
try {
  let sp = document.getElementById('splash');
  if (sp) {
    if (sessionStorage.getItem('fnSplash')) {
      sp.style.transition = 'none';
      sp.classList.add('is-hidden');
    } else {
      sessionStorage.setItem('fnSplash', '1');
      setTimeout(() => sp.classList.add('is-hidden'), 1200);
    }
  }
} catch (err) {
  document.getElementById('splash')?.classList.add('is-hidden');
}