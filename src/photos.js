const photos = {
  records: [16, 21, 30, 34, 37, 41],
  reporting: [10, 12, 14, 20, 31, 33, 38, 45],
  towers: [1, 11, 18, 26, 28, 29],
  office: [9, 32, 36],
  machinery: [13, 17, 39, 43],
  warehouse: [22, 23, 24, 25, 27, 35, 40],
  team: [15, 44],
};
export function imageFor(id) {
  return (
    Object.keys(photos).find((key) => photos[key].includes(id)) || "records"
  );
}

export function photoHeight(name) {
  return { reporting: 712, office: 668 }[name] || 667;
}
