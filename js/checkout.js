// Қонақты шығару және төлемді есептеу
function checkOut(state, number) {
  const room = state.rooms.find(r => r.number === number);
  if (!room || room.status !== "busy") return "Бұл бөлмеде қонақ жоқ";
  const total = room.price * room.nights;
  state.history.unshift(`${number}: ${room.guest} шықты, төлем ${total} ₸`);
  Object.assign(room, { status: "free", guest: "", nights: 0 });
  return "";
}
