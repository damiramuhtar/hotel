const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const img = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200`;
const PHOTOS = { "Стандарт": "1611892440504-42a792e24d32", "Жайлы": "1582719478250-c89cae4dc85b" };
let state = loadState();
let users = JSON.parse(localStorage.getItem("hotel-users") || "[]");
let me = JSON.parse(localStorage.getItem("hotel-me") || "null");
let notice = "";

function details(r) {
  r.desc ??= `${r.type} бөлмесі: жайлы төсек, жеке жуынатын бөлме, тегін Wi-Fi, теледидар және таңғы ас.`;
  r.area ??= r.price > 25000 ? 45 : 24;
  r.guests ??= r.price > 25000 ? 4 : 2;
  r.photo ||= img(PHOTOS[r.type] || "1590490360182-c33d57733427");
}
function setup() {
  state.rooms.forEach(details);
  state.info ??= {
    title: "Астанадағы тыныш демалыс",
    about: "Алтын Кілт қала орталығындағы шағын қонақүй. Біз тыныштықты, таза бөлмелерді және жылы қарсы алуды бағалаймыз.",
    contacts: "Астана. Тіркеу үстелі тәулік бойы жұмыс істейді."
  };
}
async function hash(text) {
  const data = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(data)].map(b => b.toString(16).padStart(2, "0")).join("");
}
function save() {
  saveState(state);
  localStorage.setItem("hotel-users", JSON.stringify(users));
  localStorage.setItem("hotel-me", JSON.stringify(me));
}
const card = r => `<article class="room"><img src="${esc(r.photo)}" alt="">
  <h3>${esc(r.type)} ${r.number}</h3><p>${r.area} м², ${r.guests} қонаққа дейін</p>
  <p>${r.price} ₸ / түн, ${r.status === "free" ? "бос" : "бос емес"}</p>
  <a class="btn" href="#room-${r.number}">Толығырақ</a></article>`;

const field = (label, name, value = "", type = "text") =>
  `<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" required></label>`;

const stat = (n, label) => `<div class="box stat"><b>${n}</b><span>${label}</span></div>`;
const auth = (type, title, button, fields, link) => `<section class="auth"><div class="side"><h2>Алтын Кілт</h2><p>Брондарыңызды бір жерден басқарыңыз.</p></div>
  <form data-do="${type}" class="box"><h2>${title}</h2>${fields}<button>${button}</button><p>${link}</p></form></section>`;
const amenities = r => ["Тегін Wi-Fi", "Таңғы ас", "Кондиционер", "Теледидар", "Жуынатын бөлме", "Фен",
  ...(r.price > 20000 ? ["Шағын тоңазытқыш", "Жұмыс үстелі"] : []), ...(r.price > 25000 ? ["Қонақ бөлмесі", "Халат пен тәпішке", "Кофе машинасы"] : [])];
const faq = (q, answer) => `<details class="box"><summary>${q}</summary><p>${answer}</p></details>`;
let typeFilter = "";

const roomForm = r => `<form data-do="room" data-id="${r.number ?? ""}" class="box">
  <h3>${r.number ? "Бөлме " + r.number : "Жаңа бөлме"}</h3>
  ${field("Нөмірі", "number", r.number, "number")}${field("Түрі", "type", r.type)}
  ${field("Бағасы, ₸", "price", r.price, "number")}${field("Ауданы, м²", "area", r.area, "number")}
  ${field("Қонақ саны", "guests", r.guests, "number")}
  <label>Сипаттамасы<textarea name="desc" required>${esc(r.desc)}</textarea></label>
  <label>Фото сілтемесі (міндетті емес)<input name="photo" value="${esc(r.photo)}"></label>
  <button>Сақтау</button>
  ${r.status === "busy" ? `<p>Қонақ: ${esc(r.guest)}</p><button type="button" data-out="${r.number}">Шығару</button>` : ""}
  ${r.number && r.status === "free" ? `<button type="button" data-del="${r.number}">Жою</button>` : ""}</form>`;

const pages = {
  home: () => `<section class="hero"><h1>${esc(state.info.title)}</h1><a class="btn" href="#rooms">Бөлме таңдау</a></section>
    <section class="wrap"><h2>Қонақүй туралы</h2><p>${esc(state.info.about)}</p>
    <div class="grid"><div class="box"><h3>Таңғы ас</h3><p>Күн сайын 07:00–11:00.</p></div>
    <div class="box"><h3>Орналасу уақыты</h3><p>Келу 14:00-ден, кету 12:00-ге дейін.</p></div>
    <div class="box"><h3>Қызметтер</h3><p>Тегін Wi-Fi, тұрақ, бөлмеге қызмет көрсету.</p></div></div>
    <div class="grid">${stat(state.rooms.length, "бөлме")}${stat(state.rooms.filter(r => r.status === "free").length, "қазір бос")}${stat("24/7", "тіркеу үстелі")}</div>
    <h2>Демалысыңызға бәрі дайын</h2><div class="grid">${[["Мейрамхана", "Қазақ және еуропа асханасы, 07:00–23:00.", "1517248135467-4c7edcad34c4"], ["Спа және демалыс", "Сауна мен массаж, алдын ала жазылу арқылы.", "1540555700478-4be289fbecef"], ["Конференц-зал", "30 адамға дейін, проектор және Wi-Fi.", "1497366216548-37526070297c"]].map(([t, d, p]) => `<div class="room"><img src="${img(p)}" alt=""><h3>${t}</h3><p>${d}</p></div>`).join("")}</div>
    <h2>Жиі қойылатын сұрақтар</h2>${faq("Қашан келуге болады?", "Келу 14:00-ден, кету 12:00-ге дейін.")}${faq("Бронды қалай тоқтатамын?", "Жеке кабинетте «Бас тарту» батырмасын басыңыз.")}${faq("Таңғы ас бағаға кіре ме?", "Иә, барлық бөлмеде кіреді.")}
    <h2>Бөлмелеріміз</h2><div class="grid">${state.rooms.slice(0, 3).map(card).join("")}</div></section>`,
  rooms: () => `<section class="wrap"><h2>Бөлмелер</h2><p class="tabs">${["", ...new Set(state.rooms.map(r => r.type))].map(t => `<button data-type="${esc(t)}" class="${t === typeFilter ? "on" : ""}">${esc(t || "Барлығы")}</button>`).join("")}</p>
    <div class="grid">${state.rooms.filter(r => !typeFilter || r.type === typeFilter).map(card).join("")}</div></section>`,
  room: n => {
    const r = state.rooms.find(x => x.number === n);
    if (!r) return pages.rooms();
    const action = r.status !== "free" ? "<p>Бұл бөлме қазір бос емес.</p>"
      : me ? `<form data-do="book" data-id="${n}">${field("Түн саны", "nights", 1, "number")}<button>Брондау</button></form>`
      : `<a class="btn" href="#login">Брондау үшін кіріңіз</a>`;
    return `<section class="wrap detail"><img src="${esc(r.photo)}" alt=""><h2>${esc(r.type)} ${n}</h2>
      <p>${esc(r.desc)}</p><p>${r.area} м², ${r.guests} қонаққа дейін, ${r.price} ₸ / түн</p>
      <div class="grid">${stat(r.area + " м²", "ауданы")}${stat(r.guests, "қонақ")}${stat(r.price > 25000 ? "King" : "Queen", "төсек")}</div>
      <h3>Бөлмеде бар</h3><ul class="chips">${amenities(r).map(x => `<li>${x}</li>`).join("")}</ul>
      <h3>Ережелер</h3><p>Келу 14:00-ден, кету 12:00-ге дейін. Бөлмеде темекі шегуге болмайды.</p>${action}
      <h3>Басқа бөлмелер</h3><div class="grid">${state.rooms.filter(x => x.number !== n).slice(0, 3).map(card).join("")}</div></section>`;
  },
  login: () => auth("login", "Қош келдіңіз", "Кіру", field("Email", "email", "", "email") + field("Құпиясөз", "password", "", "password"),
    'Аккаунт жоқ па? <a href="#register">Тіркелу</a>'),
  register: () => auth("register", "Аккаунт ашу", "Тіркелу", field("Атыңыз", "name") + field("Email", "email", "", "email") + field("Құпиясөз (сынақ үшін)", "password", "", "password"),
    'Тіркелгенсіз бе? <a href="#login">Кіру</a>'),
  account: () => {
    if (!me) return pages.login();
    const user = users.find(u => u.email === me.email) || {};
    const mine = state.rooms.filter(r => r.status === "busy" && r.owner === me.email);
    const list = user.bookings || [];
    return `<section class="wrap"><h2>Сәлеметсіз бе, ${esc(me.name)}</h2><p>${esc(me.email)}</p>
      <div class="grid">${stat(mine.length, "белсенді брон")}${stat(list.length, "барлық брон")}${stat(list.reduce((s, b) => s + b.total, 0) + " ₸", "жалпы сома")}</div>
      <h3>Белсенді брондар</h3><div class="grid">${mine.map(r => `<div class="room"><img src="${esc(r.photo)}" alt=""><h3>${esc(r.type)} ${r.number}</h3><p>${r.nights} түн, ${r.price * r.nights} ₸</p><p>Келу 14:00, кету 12:00</p><button data-out="${r.number}">Бас тарту</button></div>`).join("") || '<p>Әзірге брон жоқ. <a href="#rooms">Бөлме таңдау</a></p>'}</div>
      <h3>Брондар тарихы</h3><table><tr><th>Күні</th><th>Бөлме</th><th>Түн</th><th>Сома</th></tr>${list.map(b => `<tr><td>${b.date}</td><td>${b.number}</td><td>${b.nights}</td><td>${b.total} ₸</td></tr>`).join("")}</table>
      <form data-do="profile" class="box narrow"><h3>Профиль</h3>${field("Атыңыз", "name", me.name)}<button>Сақтау</button></form></section>`;
  },
  admin: () => {
    if (!me?.admin) return pages.login();
    return `<section class="wrap"><h2>Админ панелі</h2>
      <p>Бөлме: ${state.rooms.length}, бос емес: ${state.rooms.filter(r => r.status === "busy").length}, пайдаланушы: ${users.length}</p>
      <form data-do="info" class="box"><h3>Басты бет мәтіні</h3>${field("Тақырып", "title", state.info.title)}${field("Қонақүй туралы", "about", state.info.about)}${field("Байланыс", "contacts", state.info.contacts)}<button>Сақтау</button></form>
      <h3>Бөлмелер</h3><div class="grid">${roomForm({})}${state.rooms.map(roomForm).join("")}</div>
      <h3>Пайдаланушылар</h3>${users.map(u => `<p>${esc(u.name)}, ${esc(u.email)} <button data-user="${esc(u.email)}">Жою</button></p>`).join("")}
      <h3>Тарих</h3><ul>${state.history.map(h => `<li>${esc(h)}</li>`).join("")}</ul></section>`;
  }
};

function render() {
  const [page, id] = (location.hash.slice(1) || "home").split("-");
  $("#menu").innerHTML = `<a href="#home">Басты бет</a><a href="#rooms">Бөлмелер</a>` +
    (!me ? `<a href="#login">Кіру</a><a href="#register">Тіркелу</a>` : `${me.admin ? '<a href="#admin">Админ</a>' : '<a href="#account">Кабинет</a>'}<a href="#" id="exit">Шығу</a>`);
  $("#message").textContent = notice;
  $("#app").innerHTML = (pages[page] || pages.home)(Number(id));
  $("#contacts").innerHTML = `<h3>Алтын Кілт</h3><p>${esc(state.info.contacts)}</p><p><a href="#rooms">Бөлмелер</a> <a href="#login">Жеке кабинет</a></p><p>Оқу жобасы</p>`;
}
function done(text) { notice = text; save(); render(); }

document.addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.target;
  const d = Object.fromEntries(new FormData(form));
  const id = Number(form.dataset.id);
  const type = form.dataset.do;
  if (type === "register") {
    const email = d.email.toLowerCase();
    if (email === "admin@hotel.kz" || users.some(u => u.email === email)) return done("Бұл email тіркелген");
    users.push({ name: d.name, email, password: await hash(d.password) });
    me = { name: d.name, email };
    location.hash = "rooms";
    done("Тіркелу сәтті өтті");
  } else if (type === "login") {
    const email = d.email.toLowerCase();
    const found = users.find(u => u.email === email);
    if (email === "admin@hotel.kz" && d.password === "Admin2026") me = { name: "Админ", email, admin: true };
    else if (found && found.password === await hash(d.password)) me = { name: found.name, email };
    else return done("Email немесе құпиясөз қате");
    location.hash = me.admin ? "admin" : "account";
    done("Қош келдіңіз");
  } else if (type === "book") {
    const error = checkIn(state, id, me.name, Number(d.nights));
    if (!error) {
      const room = state.rooms.find(r => r.number === id);
      room.owner = me.email;
      const user = users.find(u => u.email === me.email);
      if (user) (user.bookings ??= []).unshift({ number: id, nights: room.nights, total: room.price * room.nights, date: new Date().toLocaleDateString("ru-RU") });
    }
    done(error || "Бөлме брондалды");
  } else if (type === "profile" && me) {
    me.name = d.name;
    const user = users.find(u => u.email === me.email);
    if (user) user.name = d.name;
    done("Профиль сақталды");
  } else if (type === "info" && me?.admin) {
    state.info = d;
    done("Мәтін сақталды");
  } else if (type === "room" && me?.admin) {
    for (const key of ["number", "price", "area", "guests"]) d[key] = Number(d[key]);
    if ([d.number, d.price, d.area, d.guests].some(v => v <= 0)) return done("Сандар оң болуы керек");
    if (state.rooms.some(r => r.number === d.number && r.number !== id)) return done("Мұндай нөмір бар");
    let room = state.rooms.find(r => r.number === id);
    if (!room) state.rooms.push(room = { status: "free", guest: "", nights: 0 });
    Object.assign(room, d);
    details(room);
    done("Бөлме сақталды");
  }
});

document.addEventListener("click", e => {
  const t = e.target;
  if (t.dataset.type !== undefined) { typeFilter = t.dataset.type; render(); }
  if (t.id === "exit") { e.preventDefault(); me = null; location.hash = "home"; done(""); }
  if (t.dataset.out) done(checkOut(state, Number(t.dataset.out)) || "Бөлме босатылды");
  if (t.dataset.del) { state.rooms = state.rooms.filter(r => r.number !== Number(t.dataset.del)); done("Бөлме жойылды"); }
  if (t.dataset.user) { users = users.filter(u => u.email !== t.dataset.user); done("Пайдаланушы жойылды"); }
});
window.addEventListener("hashchange", () => { notice = ""; render(); scrollTo(0, 0); });
setup();
render();