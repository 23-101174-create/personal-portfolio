function stackCardWidth(width, height) {
  const stacked = width < 900 || height > width;
  return stacked ? Math.min(width * 0.62, 380) : Math.min(width * 0.24, 400);
}

export default stackCardWidth;
