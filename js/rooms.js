// Модель: бөлме нөмірі, түрі, бағасы және күйі (free / busy)
const DEFAULT_ROOMS = [
  { number: 101, type: "Стандарт", price: 15000 },
  { number: 102, type: "Стандарт", price: 15000 },
  { number: 201, type: "Жайлы", price: 22000 },
  { number: 202, type: "Жайлы", price: 22000 },
  { number: 301, type: "Люкс", price: 40000 },
  { number: 302, type: "Отбасылық", price: 30000 }
].map(r => ({ ...r, status: "free", guest: "", nights: 0 }));

const STORAGE_KEY = "hotel-state";

function freshState() {
  return { rooms: DEFAULT_ROOMS.map(r => ({ ...r })), history: [] };
}

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || freshState();
  } catch (e) {
    return freshState();
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
