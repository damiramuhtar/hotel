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
    <h2>Бөлмелеріміз</h2><div class="grid">${state.rooms.slice(0, 3).map(card).join("")}</div></section>`,
  rooms: () => `<section class="wrap"><h2>Бөлмелер</h2><div class="grid">${state.rooms.map(card).join("")}</div></section>`,
  room: n => {
    const r = state.rooms.find(x => x.number === n);
    if (!r) return pages.rooms();
    const action = r.status !== "free" ? "<p>Бұл бөлме қазір бос емес.</p>"
      : me ? `<form data-do="book" data-id="${n}">${field("Түн саны", "nights", 1, "number")}<button>Брондау</button></form>`
      : `<a class="btn" href="#login">Брондау үшін кіріңіз</a>`;
    return `<section class="wrap detail"><img src="${esc(r.photo)}" alt=""><h2>${esc(r.type)} ${n}</h2>
      <p>${esc(r.desc)}</p><p>${r.area} м², ${r.guests} қонаққа дейін, ${r.price} ₸ / түн</p>${action}</section>`;
  },
  login: () => `<section class="wrap grid">
    <form data-do="login" class="box"><h2>Кіру</h2>${field("Email", "email", "", "email")}${field("Құпиясөз", "password", "", "password")}<button>Кіру</button></form>
    <form data-do="register" class="box"><h2>Тіркелу</h2>${field("Атыңыз", "name")}${field("Email", "email", "", "email")}${field("Құпиясөз (сынақ үшін)", "password", "", "password")}<button>Тіркелу</button></form></section>`,
  account: () => {
    if (!me) return pages.login();
    const mine = state.rooms.filter(r => r.status === "busy" && r.owner === me.email);
    return `<section class="wrap"><h2>${esc(me.name)}</h2><h3>Менің брондарым</h3>
      ${mine.map(r => `<div class="box">${esc(r.type)} ${r.number}, ${r.nights} түн, ${r.price * r.nights} ₸ <button data-out="${r.number}">Бас тарту</button></div>`).join("") || "<p>Әзірге брон жоқ.</p>"}</section>`;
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
    (!me ? `<a href="#login">Кіру</a>` : `${me.admin ? '<a href="#admin">Админ</a>' : '<a href="#account">Кабинет</a>'}<a href="#" id="exit">Шығу</a>`);
  $("#message").textContent = notice;
  $("#app").innerHTML = (pages[page] || pages.home)(Number(id));
  $("#contacts").textContent = state.info.contacts;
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
    if (!error) state.rooms.find(r => r.number === id).owner = me.email;
    done(error || "Бөлме брондалды");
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
  if (t.id === "exit") { e.preventDefault(); me = null; location.hash = "home"; done(""); }
  if (t.dataset.out) done(checkOut(state, Number(t.dataset.out)) || "Бөлме босатылды");
  if (t.dataset.del) { state.rooms = state.rooms.filter(r => r.number !== Number(t.dataset.del)); done("Бөлме жойылды"); }
  if (t.dataset.user) { users = users.filter(u => u.email !== t.dataset.user); done("Пайдаланушы жойылды"); }
});
window.addEventListener("hashchange", () => { notice = ""; render(); scrollTo(0, 0); });
setup();
render();