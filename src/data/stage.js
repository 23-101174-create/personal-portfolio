const stageBox = (project) => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const small = w < 800;
  const top = small ? 100 : 110;
  const ratio = project.width / project.height;
  let width = Math.min(w - (small ? 32 : 160), 1100, project.width * 1.3);
  let height = width / ratio;
  const room = h - top - (small ? 190 : 200);
  if (height > room) {
    height = room;
    width = height * ratio;
  }
  return { left: (w - width) / 2, top, width, height };
};

export default stageBox;
