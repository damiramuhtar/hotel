// Қонақты бөлмеге орналастыру
function checkIn(state, number, guest, nights) {
  const room = state.rooms.find(r => r.number === number);
  if (!canCheckIn(room)) return "Бұл бөлме бос емес";
  if (!guest.trim()) return "Қонақтың атын енгізіңіз";
  if (!Number.isInteger(nights) || nights < 1 || nights > 30) return "Түн саны 1 мен 30 аралығында болуы керек";
  Object.assign(room, { status: "busy", guest: guest.trim(), nights });
  state.history.unshift(`${number}: ${room.guest} орналасты, ${nights} түн`);
  return "";
}
