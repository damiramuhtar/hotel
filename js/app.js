let state = loadState();
let filter = "all";
let selected = null;
const $ = id => document.getElementById(id);

function el(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function render() {
  const busy = state.rooms.filter(r => r.status === "busy").length;
  $("stats").replaceChildren(
    el("span", `Барлығы: ${state.rooms.length}`),
    el("span", `Бос: ${state.rooms.length - busy}`),
    el("span", `Бос емес: ${busy}`));

  $("rooms").replaceChildren(...state.rooms
    .filter(r => filter === "all" || r.status === filter)
    .map(room => {
      const card = el("article", "");
      card.className = `room ${room.status}`; card.dataset.type = room.type;
      const isBusy = room.status === "busy";
      const button = el("button", isBusy ? "Шығару" : "Орналастыру");
      button.onclick = () => isBusy ? leave(room.number) : openDialog(room.number);
      card.append(
        el("h3", room.number),
        el("p", `${room.type}, ${room.price} ₸ / түн`),
        el("p", isBusy ? `${room.guest}, ${room.nights} түн` : "Бос"),
        button);
      return card;
    }));

  $("history").replaceChildren(...state.history.map(text => el("li", text)));
}

function finish(error, success) {
  $("message").textContent = error || success;
  if (!error) saveState(state);
  render();
}

function openDialog(number) {
  selected = number;
  $("form").reset();
  $("dialogTitle").textContent = `${number}-бөлме`;
  $("dialog").returnValue = "";
  $("dialog").showModal();
}

function leave(number) {
  finish(checkOut(state, number), `${number}-бөлме босатылды`);
}

$("dialog").onclose = () => {
  if ($("dialog").returnValue !== "ok") return;
  finish(checkIn(state, selected, $("guest").value, Number($("nights").value)), `${selected}-бөлмеге қонақ орналасты`);
};

document.querySelectorAll("[data-filter]").forEach(button => {
  button.onclick = () => {
    filter = button.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach(b => b.classList.toggle("active", b === button));
    render();
  };
});

$("reset").onclick = () => {
  state = freshState();
  finish("", "Деректер тазартылды");
};

render();
