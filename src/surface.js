// ─── Surface (toroidal/wrapping grid) ────────
export class Surface {
  constructor(width, height) {
    this.width = width;
    this.height = height;
  }

  wrapX(x) {
    return ((x % this.width) + this.width) % this.width;
  }

  wrapY(y) {
    return ((y % this.height) + this.height) % this.height;
  }

  wrap(x, y) {
    return [this.wrapX(x), this.wrapY(y)];
  }

  cellIndex(x, y) {
    return Math.floor(this.wrapY(y)) * this.width + Math.floor(this.wrapX(x));
  }

  /**
   * Shortest wrapped vector from (fx,fy) to (tx,ty).
   * Returns [dx, dy] in continuous grid-space.
   */
  wrappedVector(fx, fy, tx, ty) {
    let dx = tx - fx;
    let dy = ty - fy;
    if (dx > this.width / 2) dx -= this.width;
    if (dx < -this.width / 2) dx += this.width;
    if (dy > this.height / 2) dy -= this.height;
    if (dy < -this.height / 2) dy += this.height;
    return [dx, dy];
  }

  /**
   * Wrapped Euclidean distance between two points.
   */
  dist(ax, ay, bx, by) {
    const [dx, dy] = this.wrappedVector(ax, ay, bx, by);
    return Math.sqrt(dx * dx + dy * dy);
  }
}