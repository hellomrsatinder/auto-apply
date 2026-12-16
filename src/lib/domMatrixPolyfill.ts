// pdfjs-dist's Node entry point unconditionally constructs a DOMMatrix at
// module scope (`SCALE_MATRIX = new DOMMatrix()`) and otherwise only tries
// to get one from the optional native `@napi-rs/canvas` package. That
// package's prebuilt binary isn't available in Vercel's deployed function
// (works locally only because the darwin binary happens to resolve there),
// so importing pdf-parse crashes with "DOMMatrix is not defined" in
// production. We only ever call pdf-parse for plain text extraction, which
// never reaches pdf.js's canvas-rendering code paths - the only thing that
// actually needs DOMMatrix to exist is this module-scope construction - so
// a plain 2D affine-matrix implementation (no native canvas needed) is
// enough to satisfy it. Must be imported before pdf-parse/pdfjs-dist so
// their own `if (!globalThis.DOMMatrix)` check sees this already in place.
class DOMMatrixPolyfill {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;

  constructor(init?: number[]) {
    [this.a, this.b, this.c, this.d, this.e, this.f] = init ?? [1, 0, 0, 1, 0, 0];
  }

  multiplySelf(other: DOMMatrixPolyfill): this {
    const { a, b, c, d, e, f } = this;
    this.a = a * other.a + c * other.b;
    this.b = b * other.a + d * other.b;
    this.c = a * other.c + c * other.d;
    this.d = b * other.c + d * other.d;
    this.e = a * other.e + c * other.f + e;
    this.f = b * other.e + d * other.f + f;
    return this;
  }

  preMultiplySelf(other: DOMMatrixPolyfill): this {
    const result = other.multiply(this);
    ({ a: this.a, b: this.b, c: this.c, d: this.d, e: this.e, f: this.f } = result);
    return this;
  }

  multiply(other: DOMMatrixPolyfill): DOMMatrixPolyfill {
    return new DOMMatrixPolyfill([this.a, this.b, this.c, this.d, this.e, this.f]).multiplySelf(other);
  }

  translate(tx: number, ty: number): DOMMatrixPolyfill {
    return this.multiply(new DOMMatrixPolyfill([1, 0, 0, 1, tx, ty]));
  }

  scale(sx: number, sy: number = sx): DOMMatrixPolyfill {
    return this.multiply(new DOMMatrixPolyfill([sx, 0, 0, sy, 0, 0]));
  }

  invertSelf(): this {
    const { a, b, c, d, e, f } = this;
    const det = a * d - b * c;
    this.a = d / det;
    this.b = -b / det;
    this.c = -c / det;
    this.d = a / det;
    this.e = (c * f - d * e) / det;
    this.f = (b * e - a * f) / det;
    return this;
  }
}

if (typeof globalThis.DOMMatrix === "undefined") {
  (globalThis as unknown as { DOMMatrix: unknown }).DOMMatrix = DOMMatrixPolyfill;
}
