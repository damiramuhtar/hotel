function canCheckIn(room) {
  return room !== undefined && room.status === "free";
}
