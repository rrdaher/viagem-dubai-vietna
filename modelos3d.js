/* Maquetes 3D cartunescas da viagem.
   Todas seguem o mesmo padrão: ilha redonda (raio 3), materiais toon de 3 tons,
   formas simples. Cada função recebe o grupo e devolve uma animação opcional. */
(function () {
  const T = THREE;
  const grad = new T.DataTexture(new Uint8Array([90, 170, 255]), 3, 1, T.LuminanceFormat);
  grad.minFilter = grad.magFilter = T.NearestFilter; grad.needsUpdate = true;
  const mats = {};
  const M = (c, o) => {
    const k = c + (o ? JSON.stringify(o) : '');
    return mats[k] || (mats[k] = new T.MeshToonMaterial(Object.assign({ color: c, gradientMap: grad }, o || {})));
  };
  function put(p, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    m.castShadow = true; m.receiveShadow = true; p.add(m); return m;
  }
  const box = (w, h, d, c) => new T.Mesh(new T.BoxGeometry(w, h, d), M(c));
  const cyl = (rt, rb, h, c, s = 16) => new T.Mesh(new T.CylinderGeometry(rt, rb, h, s), M(c));
  const cone = (r, h, c, s = 16) => new T.Mesh(new T.ConeGeometry(r, h, s), M(c));
  const sph = (r, c, w = 16, h = 12) => new T.Mesh(new T.SphereGeometry(r, w, h), M(c));
  const dome = (r, c) => new T.Mesh(new T.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(c));
  const torus = (r, t, c, arc = Math.PI * 2) => new T.Mesh(new T.TorusGeometry(r, t, 8, 24, arc), M(c));
  const grp = (p, x = 0, y = 0, z = 0, ry = 0) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };

  function base(p, top, side, opts = {}) {
    put(p, cyl(3, 2.75, 0.55, side, 40), 0, -0.3, 0);
    const t = put(p, cyl(3.02, 3.02, 0.08, top, 40), 0, 0, 0);
    if (opts.water) { // metade água
      const w = new T.Mesh(new T.CylinderGeometry(3.03, 3.03, 0.09, 40, 1, false, opts.water[0], opts.water[1]), M(0x4cc3d9));
      put(p, w, 0, 0.01, 0);
    }
    return t;
  }
  function palm(p, x, z, h = 2.2, lean = 0.25, c = 0x3fae5a) {
    const g = grp(p, x, 0, z);
    const n = 6;
    for (let i = 0; i < n; i++) {
      const s = put(g, cyl(0.11 - i * 0.008, 0.13 - i * 0.008, h / n + 0.02, 0x9a6b3f, 8), lean * i * i / n / 2, (i + 0.5) * h / n, 0, 0, 0, -lean * i / n);
      s.castShadow = true;
    }
    const top = grp(g, lean * n / 2, h, 0);
    for (let i = 0; i < 6; i++) {
      const f = put(top, cone(0.22, 1.5, c, 4), 0, 0, 0);
      f.scale.set(1, 1, 0.25);
      f.geometry.translate(0, 0.75, 0);
      f.rotation.set(0, 0, 0); f.rotation.order = 'YXZ';
      f.rotation.y = i * Math.PI / 3; f.rotation.x = 1.55 + (i % 2) * 0.2;
    }
    put(top, sph(0.13, 0x7a5230), 0.05, -0.1, 0.05);
    return g;
  }
  function tree(p, x, z, s = 1, c = 0x2f9e57) {
    const g = grp(p, x, 0, z);
    put(g, cyl(0.08 * s, 0.1 * s, 0.5 * s, 0x7a5230, 6), 0, 0.25 * s, 0);
    put(g, sph(0.42 * s, c, 8, 6), 0, 0.75 * s, 0);
    put(g, sph(0.3 * s, c, 8, 6), 0.22 * s, 1.0 * s, 0.05);
    return g;
  }
  function person(p, x, y, z, shirt = 0xe85d4a, hat = false) {
    const g = grp(p, x, y, z);
    put(g, cyl(0.12, 0.16, 0.38, shirt, 10), 0, 0.19, 0);
    put(g, sph(0.12, 0xf2c79b), 0, 0.5, 0);
    if (hat) put(g, cone(0.26, 0.16, 0xf0d58c, 16), 0, 0.64, 0);
    return g;
  }
  function wave(p, y = 0.06) { // brilhinhos na água
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + 0.3, r = 1.2 + (i % 3) * 0.55;
      const w = put(p, box(0.35, 0.02, 0.05, 0xd9f6ff), Math.cos(a) * r, y, Math.sin(a) * r, 0, a, 0);
      w.castShadow = false;
    }
  }
  function boatHull(p, len, c, w = 0.7) {
    const g = grp(p);
    put(g, box(len, 0.3, w, c), 0, 0.15, 0);
    put(g, cone(w * 0.72, 0.6, c, 4), len / 2 + 0.2, 0.15, 0, 0, Math.PI / 4, -Math.PI / 2).scale.set(1, 1, 0.6);
    put(g, box(len * 0.98, 0.06, w + 0.04, 0xfff3d6), 0, 0.32, 0);
    return g;
  }
  function karst(p, x, z, h, r = 0.55) {
    const g = grp(p, x, 0, z);
    put(g, cyl(r * 0.75, r, h, 0x8f9a8a, 7), 0, h / 2, 0);
    put(g, sph(r * 0.8, 0x4f9d58, 7, 5), 0, h, 0).scale.set(1, 0.6, 1);
    put(g, sph(r * 0.45, 0x3d8a4a, 6, 4), r * 0.5, h * 0.7, 0.1);
    return g;
  }
  function lantern(p, x, y, z, c = 0xe8452f) {
    const g = grp(p, x, y, z);
    put(g, sph(0.2, c, 12, 8), 0, 0, 0).scale.set(1, 1.25, 1);
    put(g, cyl(0.1, 0.1, 0.05, 0xf3c13a, 10), 0, 0.27, 0);
    put(g, cyl(0.1, 0.1, 0.05, 0xf3c13a, 10), 0, -0.27, 0);
    return g;
  }

  const MODELOS = {
    aviao: { sky: ['#9fd8ff', '#e9f7ff'], nome: 'Avião', build(g) {
      base(g, 0xffffff, 0xcfe3f3);
      for (const [x, z, s] of [[-1.4, 0.8, 1], [1.5, -0.6, 0.8], [0.2, 1.7, 0.7], [-0.6, -1.6, 0.9]]) {
        const c = grp(g, x, 0.2, z);
        put(c, sph(0.5 * s, 0xffffff), 0, 0, 0); put(c, sph(0.38 * s, 0xffffff), 0.45 * s, -0.05, 0); put(c, sph(0.34 * s, 0xffffff), -0.42 * s, -0.08, 0.1);
      }
      const pl = grp(g, 0, 1.9, 0, 0.5); pl.rotation.z = 0.12;
      put(pl, cyl(0.32, 0.32, 2.6, 0xffffff, 16), 0, 0, 0, 0, 0, Math.PI / 2);
      put(pl, sph(0.32, 0xffffff), 1.3, 0, 0).scale.set(1.4, 1, 1);
      put(pl, cone(0.32, 0.8, 0xffffff), -1.7, 0.08, 0, 0, 0, Math.PI / 2).scale.set(1, 1, 1);
      put(pl, box(0.9, 0.06, 3.4, 0xd5dde6), 0.1, -0.05, 0);
      put(pl, box(0.55, 0.7, 0.06, 0xd8343c), -1.75, 0.45, 0);
      put(pl, box(0.45, 0.05, 1.2, 0xd5dde6), -1.75, 0.12, 0);
      put(pl, box(2.3, 0.08, 0.66, 0xd8343c), 0, -0.1, 0);
      for (let i = 0; i < 6; i++) put(pl, box(0.12, 0.1, 0.02, 0x34495e), 0.9 - i * 0.32, 0.12, 0.315);
      for (const z of [-0.9, 0.9]) put(pl, cyl(0.14, 0.14, 0.5, 0x8a96a3, 10), 0.3, -0.25, z, 0, 0, Math.PI / 2);
      return t => { pl.position.y = 1.9 + Math.sin(t * 1.4) * 0.12; pl.rotation.x = Math.sin(t * 1.1) * 0.06; };
    } },
    deserto: { sky: ['#ffb36b', '#ffe5b8'], nome: 'Dunas', build(g) {
      base(g, 0xf0c27b, 0xc98f4e);
      for (const [x, z, s] of [[-1.3, -1, 1.3], [1.2, -1.3, 1], [-0.2, -1.9, 0.9]]) put(g, sph(s, 0xe9b46a), x, -0.25 * s, z).scale.set(1.6, 0.7, 1);
      const j = grp(g, 0.6, 0.05, 0.9, -0.5);
      put(j, box(1.4, 0.45, 0.8, 0xf4f1e8), 0, 0.42, 0);
      put(j, box(0.8, 0.4, 0.74, 0xf4f1e8), -0.15, 0.85, 0);
      put(j, box(0.78, 0.3, 0.76, 0x6aa7c9), -0.15, 0.85, 0).scale.set(1.02, 0.7, 1.01);
      put(j, box(0.1, 0.1, 0.82, 0xc0392b), 0.7, 0.55, 0);
      for (const [x, z] of [[0.45, 0.42], [-0.45, 0.42], [0.45, -0.42], [-0.45, -0.42]]) put(j, cyl(0.2, 0.2, 0.16, 0x2d2d2d, 12), x, 0.2, z, Math.PI / 2, 0, 0);
      const c = grp(g, -1.3, 0, 0.9, 0.6);
      put(c, sph(0.5, 0xc8955a), 0, 0.9, 0).scale.set(1.5, 0.85, 1);
      put(c, sph(0.33, 0xc8955a), -0.05, 1.25, 0);
      put(c, cyl(0.12, 0.16, 0.75, 0xc8955a, 8), 0.75, 1.15, 0, 0, 0, -0.6);
      put(c, sph(0.2, 0xc8955a), 1.02, 1.5, 0).scale.set(1.6, 0.9, 0.9);
      for (const [x, z] of [[0.42, 0.2], [-0.42, 0.2], [0.42, -0.2], [-0.42, -0.2]]) put(c, cyl(0.07, 0.08, 0.7, 0xb5824c, 6), x, 0.35, z);
      put(c, box(0.55, 0.06, 0.75, 0xc0392b), -0.05, 1.5, 0);
      const sun = put(g, sph(0.45, 0xffd257), 2, 2.8, -2); sun.castShadow = false;
      return t => { j.position.y = 0.05 + Math.abs(Math.sin(t * 5)) * 0.05; };
    } },
    abra: { sky: ['#7fd0f5', '#f3f0dd'], nome: 'Abra no Creek', build(g) {
      base(g, 0xe7c88f, 0xb98f55, { water: [Math.PI * 0.75, Math.PI] });
      wave(g);
      const b = grp(g, 0.9, 0.06, 0.3, -0.6);
      boatHull(b, 1.8, 0xa86a3a, 0.75);
      put(b, box(1.4, 0.05, 0.8, 0xc0392b), -0.1, 0.95, 0);
      for (const [x, z] of [[0.55, 0.33], [-0.75, 0.33], [0.55, -0.33], [-0.75, -0.33]]) put(b, cyl(0.03, 0.03, 0.62, 0x5b3a1e, 6), x, 0.63, z);
      person(b, -0.2, 0.32, 0, 0xf4f4f4); person(b, 0.3, 0.32, 0.1, 0x2e86de);
      const h = grp(g, -1.1, 0, -0.9, 0.4);
      put(h, box(1.3, 1.0, 1.1, 0xe2c08a), 0, 0.5, 0);
      put(h, box(0.5, 1.0, 0.5, 0xe2c08a), 0.25, 1.5, 0.1);
      for (const s of [-1, 1]) put(h, box(0.06, 0.6, 0.3, 0x8a6236), 0.25 + s * 0.26, 1.6, 0.1);
      put(h, box(0.3, 0.45, 0.04, 0x6b4a2b), -0.2, 0.25, 0.56);
      put(h, box(1.36, 0.08, 1.16, 0xd1ad74), 0, 1.02, 0);
      palm(g, -2.1, 0.2, 1.8);
      return t => { b.position.y = 0.06 + Math.sin(t * 2) * 0.04; b.rotation.z = Math.sin(t * 1.6) * 0.04; };
    } },
    mesquita: { sky: ['#f7a072', '#ffe1c4'], nome: 'Mesquita Sheikh Zayed', build(g) {
      base(g, 0xf3efe6, 0xcfc6b4);
      put(g, box(3.2, 0.04, 0.6, 0x5ab8d6), 0, 0.06, 1.8);
      put(g, box(2.6, 0.7, 1.8, 0xffffff), 0, 0.4, -0.2);
      put(g, cyl(0.62, 0.62, 0.4, 0xffffff, 20), 0, 0.95, -0.2);
      put(g, dome(0.68, 0xffffff), 0, 1.13, -0.2).scale.set(1, 1.25, 1);
      put(g, cone(0.04, 0.35, 0xf3c13a, 6), 0, 2.1, -0.2);
      for (const x of [-0.9, 0.9]) { put(g, cyl(0.3, 0.3, 0.2, 0xffffff), x, 0.85, -0.2); put(g, dome(0.32, 0xffffff), x, 0.95, -0.2).scale.set(1, 1.2, 1); }
      for (const [x, z] of [[-1.5, -1.3], [1.5, -1.3], [-1.5, 0.9], [1.5, 0.9]]) {
        put(g, cyl(0.12, 0.15, 2.3, 0xffffff, 10), x, 1.15, z);
        put(g, cyl(0.19, 0.19, 0.08, 0xe8e3d6, 10), x, 1.7, z);
        put(g, cone(0.13, 0.35, 0xf3c13a, 10), x, 2.47, z);
      }
      for (let i = 0; i < 5; i++) put(g, box(0.22, 0.42, 0.04, 0xd9c79a), -0.9 + i * 0.45, 0.42, 0.71);
    } },
    fogos: { sky: ['#14183d', '#3a2d6e'], nome: 'Réveillon', build(g) {
      base(g, 0x2d6fa6, 0x1f4f7a, { water: [0, Math.PI * 2] }); wave(g);
      put(g, cyl(1.0, 1.1, 0.14, 0xf0d9a6, 20), -1.3, 0.05, -0.9);
      palm(g, -1.5, -1.1, 1.6); palm(g, -0.9, -0.6, 1.3, 0.2);
      const bo = grp(g, 1.0, 0.06, 0.8, 0.4);
      boatHull(bo, 1.4, 0xffffff, 0.55);
      put(bo, box(0.5, 0.25, 0.45, 0x2b3a55), 0.05, 0.45, 0);
      const bursts = [];
      const cols = [0xffd257, 0xff5d8f, 0x6be3ff, 0x9bff7a];
      [[-0.6, 3.2, -1.2], [1.2, 3.6, -1.6], [0.3, 4.1, -0.6], [-1.6, 3.8, 0]].forEach(([x, y, z], k) => {
        const bg = grp(g, x, y, z);
        for (let i = 0; i < 14; i++) {
          const a = i / 14 * Math.PI * 2, e = (i % 2 ? 0.5 : -0.4);
          const s = put(bg, sph(0.07, cols[k], 6, 4), Math.cos(a) * 0.6, e * 0.6, Math.sin(a) * 0.6);
          s.material = new T.MeshBasicMaterial({ color: cols[k], transparent: true });
          s.castShadow = false;
        }
        bursts.push(bg);
      });
      return t => bursts.forEach((b, i) => {
        const ph = ((t * 0.55 + i * 0.27) % 1);
        b.scale.setScalar(0.2 + ph * 1.3);
        b.children.forEach(c => c.material.opacity = 1 - ph);
      });
    } },
    burj: { sky: ['#5fb7ff', '#dff1ff'], nome: 'Burj Khalifa', build(g) {
      base(g, 0xd8d2c4, 0xa9a08e);
      put(g, cyl(1.0, 1.0, 0.04, 0x46b4e0, 24), 1.4, 0.06, 1.1);
      const fj = []; for (let i = 0; i < 5; i++) { const f = put(g, cyl(0.03, 0.05, 0.6, 0xd9f6ff, 6), 1.0 + i * 0.2, 0.3, 1.1 + Math.sin(i) * 0.2); f.castShadow = false; fj.push(f); }
      let y = 0, r = 0.6;
      const tower = grp(g, -0.4, 0, -0.4);
      for (let i = 0; i < 8; i++) {
        const h = 0.75 - i * 0.04;
        put(tower, cyl(r * 0.92, r, h, i % 2 ? 0xc7d6e2 : 0xdbe6ef, 6), 0, y + h / 2, 0);
        for (let k = 0; k < 3; k++) put(tower, box(r * 0.5, h * 0.9, r * 0.5, 0xb0c4d4), Math.cos(k * 2.09) * r * 0.7, y + h / 2, Math.sin(k * 2.09) * r * 0.7, 0, -k * 2.09, 0);
        y += h; r *= 0.8;
      }
      put(tower, cyl(0.02, 0.07, 1.1, 0xe5ecf2, 6), 0, y + 0.55, 0);
      put(g, box(1.6, 0.5, 0.9, 0xeadfc8), 1.2, 0.25, -1.3);
      palm(g, -1.9, 1.0, 1.4); palm(g, -1.2, 1.6, 1.2, 0.2);
      return t => fj.forEach((f, i) => { f.scale.y = 0.6 + Math.abs(Math.sin(t * 3 + i)) * 1.2; f.position.y = 0.06 + f.scale.y * 0.3; });
    } },
    hoankiem: { sky: ['#b9d5c9', '#eef3ea'], nome: 'Lago Hoan Kiem', build(g) {
      base(g, 0x4c9e7c, 0x3a7d5f, { water: [0, Math.PI * 2] });
      put(g, cyl(2.0, 2.0, 0.1, 0x57a97f, 30), 0, 0.02, 0).scale.set(1, 1, 1);
      put(g, cyl(1.75, 1.75, 0.11, 0x5aa6a0, 30), 0, 0.03, 0);
      wave(g, 0.1);
      const isl = grp(g, 0.6, 0, -0.5);
      put(isl, cyl(0.6, 0.7, 0.18, 0x7aa35a, 14), 0, 0.12, 0);
      put(isl, box(0.5, 0.45, 0.5, 0xd6c6a0), 0, 0.42, 0);
      put(isl, box(0.38, 0.32, 0.38, 0xd6c6a0), 0, 0.8, 0);
      put(isl, box(0.26, 0.22, 0.26, 0xd6c6a0), 0, 1.07, 0);
      put(isl, cone(0.24, 0.22, 0x8d4b2c, 4), 0, 1.28, 0, 0, Math.PI / 4, 0);
      const br = grp(g, -0.8, 0.1, 1.1, 0.3);
      for (let i = 0; i <= 10; i++) {
        const x = -1.3 + i * 0.26, yy = Math.sin(i / 10 * Math.PI) * 0.45;
        put(br, box(0.27, 0.07, 0.42, 0xd8262b), x, yy + 0.12, 0);
        if (i % 2 === 0) for (const z of [-0.2, 0.2]) put(br, box(0.05, 0.22, 0.05, 0xd8262b), x, yy + 0.25, z);
      }
      for (const z of [-0.2, 0.2]) put(br, box(2.7, 0.04, 0.04, 0xb81f24), 0, 0.5, z).scale.set(1, 1, 1);
      put(br, box(0.4, 0.8, 0.5, 0xd8262b), -1.55, 0.4, 0);
      tree(g, -2.2, -0.8, 0.9); tree(g, 2.3, 0.6, 0.8); tree(g, -1.5, -2.0, 0.8); tree(g, 1.6, 1.9, 0.7);
    } },
    templo: { sky: ['#f6c56b', '#fff2d2'], nome: 'Templo da Literatura', build(g) {
      base(g, 0xb9a77a, 0x8c7a52);
      put(g, box(1.6, 0.04, 1.0, 0x4fa3b3), 0, 0.06, 1.3);
      const p = grp(g, 0, 0, -0.5);
      put(p, box(1.6, 0.25, 1.6, 0xd8cfb8), 0, 0.12, 0);
      for (const [x, z] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) put(p, box(0.22, 1.0, 0.22, 0xe9e2cf), x, 0.75, z);
      put(p, box(1.4, 0.7, 1.4, 0xc23b2c), 0, 1.6, 0);
      for (const s of [-1, 1]) { put(p, cyl(0.17, 0.17, 0.05, 0xf3c13a, 16), s * 0, 1.6, s * 0.71, Math.PI / 2, 0, 0); }
      put(p, cone(1.35, 0.5, 0x6e3b2a, 4), 0, 1.25, 0, 0, Math.PI / 4, 0).scale.set(1.15, 1, 1.15);
      put(p, cone(1.05, 0.6, 0x6e3b2a, 4), 0, 2.2, 0, 0, Math.PI / 4, 0);
      for (const [x, z] of [[-1.7, 0.2], [1.7, 0.2]]) {
        const tt = grp(g, x, 0, z);
        put(tt, sph(0.32, 0x8a8f86), 0, 0.15, 0).scale.set(1.3, 0.5, 1);
        put(tt, sph(0.12, 0x8a8f86), 0.42, 0.18, 0);
        put(tt, box(0.4, 0.7, 0.1, 0xb3b6ad), 0, 0.6, 0);
      }
      tree(g, -2.1, -1.3, 0.9); tree(g, 2.1, -1.3, 0.9);
    } },
    halong: { sky: ['#a7d3d6', '#eef6f2'], nome: 'Baía de Ha Long', build(g) {
      base(g, 0x3fa7a3, 0x2c7f7d, { water: [0, Math.PI * 2] }); wave(g);
      karst(g, -1.6, -1.0, 2.4, 0.65); karst(g, -0.7, -1.9, 1.8, 0.5); karst(g, 1.7, -1.2, 2.0, 0.55); karst(g, 2.1, 0.6, 1.3, 0.45); karst(g, -2.1, 0.8, 1.2, 0.4);
      const b = grp(g, 0.1, 0.06, 0.6, 0.3);
      boatHull(b, 2.0, 0x7a4a26, 0.8);
      put(b, box(1.3, 0.35, 0.7, 0xf4ead3), -0.1, 0.5, 0);
      put(b, box(1.4, 0.05, 0.75, 0x6b3b1f), -0.1, 0.7, 0);
      for (const [x, h] of [[0.5, 1.5], [-0.5, 1.2]]) {
        put(b, cyl(0.03, 0.03, h + 0.3, 0x5b3a1e, 6), x, 0.7 + (h + 0.3) / 2, 0);
        const s = put(b, box(0.7, h, 0.03, 0xe8812f), x, 0.75 + h / 2 + 0.1, 0);
        for (let i = 1; i < 4; i++) put(b, box(0.74, 0.03, 0.05, 0x9b4f1c), x, 0.85 + i * h / 4, 0);
      }
      return t => { b.position.y = 0.06 + Math.sin(t * 1.5) * 0.04; b.rotation.x = Math.sin(t * 1.2) * 0.03; };
    } },
    caiaque: { sky: ['#ffd3a5', '#fdeedd'], nome: 'Caiaque em Tra Bau', build(g) {
      base(g, 0x3fa7a3, 0x2c7f7d, { water: [0, Math.PI * 2] }); wave(g);
      karst(g, -1.4, -1.3, 2.6, 0.7); karst(g, 1.5, -1.5, 2.1, 0.6); karst(g, 2.2, 0.3, 1.2, 0.4);
      const ks = [];
      [[-0.4, 0.7, 0.5, 0xf2c230], [1.0, 1.2, -0.3, 0xe8452f]].forEach(([x, z, r, c]) => {
        const k = grp(g, x, 0.07, z, r);
        put(k, sph(0.3, c, 12, 8), 0, 0.05, 0).scale.set(3.2, 0.5, 1);
        person(k, 0, 0.05, 0, 0x2e86de);
        const pd = put(k, box(0.04, 0.04, 1.4, 0x333333), 0, 0.42, 0, 0.5, 0, 0);
        ks.push([k, pd]);
      });
      const sun = put(g, sph(0.4, 0xffb347), -0.2, 2.9, -2.4); sun.castShadow = false;
      return t => ks.forEach(([k, pd], i) => { k.position.y = 0.07 + Math.sin(t * 2 + i) * 0.03; pd.rotation.x = Math.sin(t * 3 + i) * 0.6; });
    } },
    cesto: { sky: ['#a9e0c4', '#f1fbe9'], nome: 'Barco-cesto em Bay Mau', build(g) {
      base(g, 0x5aa58a, 0x3f7d65, { water: [0, Math.PI * 2] });
      put(g, cyl(3.03, 3.03, 0.09, 0x6f9e75, 40), 0, 0.0, 0);
      put(g, cyl(2.2, 2.2, 0.1, 0x5c9f9a, 32), 0.2, 0.02, 0.4);
      wave(g, 0.08);
      for (const [x, z, s] of [[-2.2, -0.8, 1], [-1.4, -2.0, 0.8], [2.1, -1.2, 0.9], [2.4, 0.9, 0.7], [-2.3, 1.2, 0.8]]) {
        const f = grp(g, x, 0, z);
        for (let i = 0; i < 7; i++) {
          const l = put(f, cone(0.12 * s, 1.6 * s, 0x4f9d48, 4), 0, 0, 0);
          l.geometry.translate(0, 0.8 * s, 0); l.rotation.order = 'YXZ'; l.rotation.y = i * 0.9; l.rotation.x = 0.35 + (i % 3) * 0.15;
        }
      }
      const b = grp(g, 0.3, 0.08, 0.5);
      const bowl = put(b, new T.Mesh(new T.SphereGeometry(0.7, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M(0x9c7445, { side: T.DoubleSide })), 0, 0.42, 0);
      put(b, torus(0.7, 0.05, 0x6b4a2b), 0, 0.42, 0, Math.PI / 2, 0, 0);
      person(b, 0.1, 0.05, 0, 0xffffff, true);
      put(b, box(0.04, 0.04, 1.3, 0x6b4a2b), 0.35, 0.45, 0.2, 0.7, 0, 0);
      return t => { b.rotation.y = t * 0.8; b.position.y = 0.08 + Math.sin(t * 2) * 0.03; };
    } },
    maos: { sky: ['#c9d6e3', '#f2f5f8'], nome: 'Ponte Dourada', build(g) {
      base(g, 0x5f9e5a, 0x47784a);
      for (const [x, z, s] of [[-1.8, -1.2, 1.1], [1.9, -1.0, 0.9], [0, -2.1, 1.2]]) put(g, cone(0.9 * s, 1.6 * s, 0x4c8a4e, 7), x, 0.8 * s, z);
      const arc = grp(g, 0, 1.75, 0.2);
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const a = Math.PI * 0.15 + i / 14 * Math.PI * 0.7;
        pts.push(a);
        put(arc, box(0.32, 0.08, 0.5, 0xf2c230), Math.cos(a) * 2.0, Math.sin(a) * 0.5 - 0.35, 0, 0, 0, a - Math.PI / 2);
        put(arc, box(0.05, 0.25, 0.05, 0xe0a91c), Math.cos(a) * 2.0, Math.sin(a) * 0.5 - 0.2, 0.25);
      }
      for (const s of [-1, 1]) {
        const h = grp(g, s * 0.55, 0, 0.0);
        put(h, cyl(0.28, 0.4, 1.3, 0x8f8a80, 8), 0, 0.65, 0);
        put(h, box(0.75, 0.55, 0.3, 0x9c968b), 0, 1.45, 0.05);
        for (let i = 0; i < 4; i++) put(h, cyl(0.07, 0.08, 0.55, 0x9c968b, 6), -0.27 + i * 0.18, 1.9, 0.12, 0.5, 0, 0);
        put(h, cyl(0.08, 0.09, 0.4, 0x9c968b, 6), s * 0.4, 1.55, 0.2, 0.9, 0, -s * 0.6);
        h.rotation.y = s * 0.1;
      }
      for (const [x, z] of [[-0.8, 0.2], [0.6, 0.3]]) person(arc, x, -0.1, z * 0.3, 0xe85d4a);
      for (const [x, z] of [[1.6, 1.4], [-1.5, 1.5]]) { const c = grp(g, x, 0.2, z); put(c, sph(0.35, 0xffffff), 0, 0, 0); put(c, sph(0.28, 0xffffff), 0.3, -0.05, 0); }
    } },
    cuchi: { sky: ['#b6d98a', '#eef5dc'], nome: 'Túneis de Cu Chi', build(g) {
      base(g, 0x6b8e3a, 0x4a6328);
      for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.8 + (i % 4) * 0.5; put(g, box(0.28, 0.03, 0.16, i % 2 ? 0xa88a3a : 0x8c6f2a), Math.cos(a) * r, 0.06, Math.sin(a) * r, 0, a, 0); }
      put(g, box(0.9, 0.12, 0.9, 0x4a3520), 0.2, 0.06, 0.4);
      put(g, box(0.7, 0.1, 0.7, 0x1a120a), 0.2, 0.08, 0.4);
      const lid = put(g, box(0.72, 0.08, 0.72, 0x7d5d34), 0.2, 0.42, 0.04, -1.1, 0, 0);
      for (let i = 0; i < 5; i++) put(g, box(0.18, 0.04, 0.1, 0x9b8a3a), 0.2 + (i - 2) * 0.13, 0.62, -0.1, -1.1, i, 0);
      const pp = person(g, 0.2, -0.05, 0.42, 0x3d5a2a, true);
      tree(g, -1.6, -1.0, 1.3, 0x2f7d3a); tree(g, 1.8, -1.2, 1.1, 0x3a8a40); tree(g, -1.0, 1.7, 0.9, 0x2f7d3a);
      for (let i = 0; i < 4; i++) put(g, cyl(0.05, 0.05, 2 + i * 0.3, 0x8fb04a, 6), -2.2 + i * 0.18, 1 + i * 0.15, 0.3 + i * 0.1, 0, 0, 0.08 * i);
      return t => { pp.position.y = -0.25 + Math.max(0, Math.sin(t * 0.9)) * 0.35; };
    } },
    mekong: { sky: ['#ffd27a', '#fff5dc'], nome: 'Delta do Mekong', build(g) {
      base(g, 0x7bb661, 0x5c8a47);
      put(g, box(5.3, 0.1, 2.0, 0x5fa69a), 0, 0.02, 0.2);
      put(g, box(5.0, 0.11, 1.7, 0x6cb5a8), 0, 0.02, 0.2);
      wave(g, 0.08);
      palm(g, -1.6, -1.6, 2.0, 0.35); palm(g, 0.6, -1.9, 1.7, 0.3); palm(g, -0.3, 2.0, 1.6, -0.3); palm(g, 1.7, 1.8, 1.8, 0.2);
      const b = grp(g, 0, 0.08, 0.2, 0.2);
      put(b, box(2.2, 0.25, 0.55, 0x6b4426), 0, 0.12, 0);
      for (const s of [-1, 1]) put(b, cone(0.28, 0.7, 0x6b4426, 4), s * 1.42, 0.2, 0, 0, Math.PI / 4, -s * 1.2).scale.set(1, 1, 0.7);
      const r = person(b, -0.7, 0.25, 0, 0x2c3e50, true);
      const oar = put(b, box(0.04, 1.4, 0.04, 0x5b3a1e), -0.9, 0.6, 0.25, 0.4, 0, 0.3);
      person(b, 0.1, 0.25, 0, 0xe85d4a, true); person(b, 0.6, 0.25, 0, 0x27ae60, true);
      return t => { b.position.y = 0.08 + Math.sin(t * 1.7) * 0.03; oar.rotation.x = 0.4 + Math.sin(t * 2) * 0.3; };
    } },
    praia: { sky: ['#6fd0ff', '#e6f9ff'], nome: 'Praia de Phu Quoc', build(g) {
      base(g, 0xf6deb0, 0xd8b77c, { water: [Math.PI * 0.1, Math.PI * 0.9] }); wave(g);
      palm(g, -1.6, -0.9, 2.4, 0.4); palm(g, -0.6, -1.9, 2.0, 0.3);
      const u = grp(g, 0.4, 0, -0.3);
      put(u, cyl(0.03, 0.03, 1.5, 0xffffff, 6), 0, 0.75, 0);
      for (let i = 0; i < 8; i++) {
        const w = new T.Mesh(new T.ConeGeometry(0.9, 0.35, 8, 1, true, i * Math.PI / 4, Math.PI / 4), M(i % 2 ? 0xffffff : 0xff6b5b, { side: T.DoubleSide }));
        put(u, w, 0, 1.55, 0);
      }
      const ch = grp(g, 0.9, 0, 0.3, -0.4);
      put(ch, box(1.0, 0.06, 0.4, 0x2e86de), 0, 0.3, 0);
      put(ch, box(0.45, 0.06, 0.4, 0x2e86de), -0.6, 0.45, 0, 0, 0, 0.6);
      for (const [x, z] of [[0.4, 0.15], [0.4, -0.15], [-0.4, 0.15], [-0.4, -0.15]]) put(ch, cyl(0.02, 0.02, 0.3, 0xdddddd, 4), x, 0.15, z);
      put(g, sph(0.15, 0xff3b6b), -0.2, 0.15, 0.6);
      const sun = put(g, sph(0.4, 0xffd257), 1.9, 2.9, -1.6); sun.castShadow = false;
    } },
    rede: { sky: ['#ff8a5c', '#ffd0a1'], nome: 'Pôr do sol', build(g) {
      base(g, 0xf3d29d, 0xd5ad6e, { water: [Math.PI * 1.05, Math.PI * 0.9] }); wave(g);
      palm(g, -1.2, -0.3, 2.3, 0.15); palm(g, 1.2, -0.5, 2.2, -0.15);
      const h = grp(g, 0, 1.0, -0.4);
      for (let i = 0; i <= 12; i++) {
        const x = -1.0 + i / 12 * 2.0, y = -Math.sin(i / 12 * Math.PI) * 0.45;
        put(h, box(0.18, 0.04, 0.6, i % 2 ? 0x2e86de : 0xf2c230), x, y, 0, 0, 0, Math.cos(i / 12 * Math.PI) * 0.45);
      }
      for (const s of [-1, 1]) put(h, cyl(0.015, 0.015, 0.55, 0xffffff, 4), s * 1.12, 0.2, 0, 0, 0, s * 0.4);
      const sun = put(g, sph(0.55, 0xff6b3d), 0.3, 2.9, -2.4); sun.material = new T.MeshBasicMaterial({ color: 0xff7a45 }); sun.castShadow = false;
      return t => { h.rotation.x = Math.sin(t * 1.2) * 0.12; };
    } },
    estrela: { sky: ['#7fe3e0', '#effcfb'], nome: 'Praia das estrelas', build(g) {
      base(g, 0xf4e2b8, 0xd2b47c);
      put(g, cyl(2.3, 2.3, 0.1, 0x7fd8d0, 32), 0.4, 0.02, 0.4);
      put(g, cyl(2.3, 2.3, 0.105, 0x9ae5dc, 32), 0.4, 0.02, 0.4).scale.set(0.8, 1, 0.8);
      wave(g, 0.09);
      const st = [];
      [[0.2, 0.5, 0xff6a3d, 1], [1.3, -0.2, 0xe84a5f, 0.8], [-0.6, 1.4, 0xff9a3d, 0.9], [1.0, 1.4, 0xd94a2a, 0.7]].forEach(([x, z, c, s]) => {
        const sg = grp(g, x, 0.1, z, x);
        for (let i = 0; i < 5; i++) { const a = put(sg, cone(0.14 * s, 0.55 * s, c, 6), 0, 0, 0); a.geometry.translate(0, 0.27 * s, 0); a.rotation.order = 'YXZ'; a.rotation.y = i * Math.PI * 0.4; a.rotation.x = Math.PI / 2; a.scale.set(1, 1, 0.5); }
        put(sg, sph(0.15 * s, c), 0, 0, 0).scale.set(1, 0.4, 1);
        st.push(sg);
      });
      put(g, sph(0.15, 0xfff0f5, 8, 6), -1.6, 0.1, -0.6).scale.set(1, 0.5, 1.3);
      palm(g, -1.9, -1.3, 2.1, 0.35);
      return t => st.forEach((s, i) => { s.rotation.y = i + Math.sin(t * 0.7 + i) * 0.25; });
    } },
    chapeu: { sky: ['#f3b8a0', '#fff1e6'], nome: 'Nón lá e lanternas', build(g) {
      base(g, 0xc2412d, 0x8f2c1f);
      put(g, cyl(0.7, 0.75, 0.6, 0x6b3b1f, 12), 0, 0.3, 0.3);
      const hat = put(g, cone(1.3, 0.85, 0xf0d58c, 32), 0, 1.05, 0.3);
      for (let i = 1; i < 5; i++) put(g, torus(1.3 * (1 - i / 5), 0.015, 0xd4b46a), 0, 0.62 + 0.85 * i / 5, 0.3, Math.PI / 2, 0, 0);
      const ls = [];
      for (const [x, z, c] of [[-1.7, -1.0, 0xe8452f], [1.7, -1.0, 0xf2c230], [0, -1.9, 0x2e9e6a]]) {
        put(g, cyl(0.04, 0.05, 2.2, 0x5b3a1e, 6), x, 1.1, z);
        put(g, box(0.6, 0.04, 0.04, 0x5b3a1e), x + 0.25, 2.2, z);
        put(g, cyl(0.008, 0.008, 0.3, 0x333333, 4), x + 0.5, 2.05, z);
        ls.push(lantern(g, x + 0.5, 1.65, z, c));
      }
      return t => ls.forEach((l, i) => l.rotation.z = Math.sin(t * 1.5 + i) * 0.12);
    } }
  };

  /* ---------- Visualizador único (um renderer só, reaproveitado) ---------- */
  let R = null, scene, cam, holder, anim = null, cur = null, el = null, drag = null, rotY = 0.5, vel = 0, visible = true, last = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function init() {
    R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    R.setPixelRatio(Math.min(devicePixelRatio, 2));
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    scene = new T.Scene();
    cam = new T.PerspectiveCamera(32, 1, 0.1, 100);
    cam.position.set(0, 5.6, 11); cam.lookAt(0, 1.3, 0);
    scene.add(new T.HemisphereLight(0xffffff, 0x8899aa, 0.75));
    const d = new T.DirectionalLight(0xffffff, 0.75); d.position.set(4, 8, 5); d.castShadow = true;
    d.shadow.mapSize.set(1024, 1024); d.shadow.bias = -0.0015; d.shadow.normalBias = 0.03; Object.assign(d.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 });
    scene.add(d);
    holder = new T.Group(); scene.add(holder);
    const c = R.domElement; c.style.touchAction = 'pan-y';
    c.addEventListener('pointerdown', e => { drag = { x: e.clientX, r: rotY, t: performance.now() }; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', e => { if (!drag) return; const nr = drag.r + (e.clientX - drag.x) * 0.012; vel = (nr - rotY); rotY = nr; });
    c.addEventListener('pointerup', () => { drag = null; });
    c.addEventListener('pointercancel', () => { drag = null; });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) requestAnimationFrame(loop); });
    new ResizeObserver(size).observe(document.body);
    requestAnimationFrame(loop);
  }
  function build(nome) {
    const m = MODELOS[nome] || MODELOS.aviao;
    const g = new T.Group();
    const a = m.build(g) || null;
    g.traverse(o => { if (o.isMesh && o.castShadow === undefined) o.castShadow = true; });
    return { g, a, m };
  }
  function show(nome) {
    while (holder.children.length) holder.remove(holder.children[0]);
    const b = build(nome); holder.add(b.g); anim = b.a; cur = nome;
  }
  function size() {
    if (!el || !R) return;
    const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
    R.setSize(w, h, false); R.domElement.style.width = w + 'px'; R.domElement.style.height = h + 'px';
    fit(w / h);
  }
  function fit(aspect) { // enquadra a ilha (raio ~3.4) em qualquer proporção
    const tv = Math.tan(T.MathUtils.degToRad(cam.fov / 2));
    const dist = Math.max(3.5 / (tv * aspect), 3.3 / tv) * (aspect === 1 ? 1.04 : 1.12);
    cam.aspect = aspect;
    // no palco o título ocupa a parte de baixo: olhar mais para baixo sobe a maquete no quadro
    cam.position.set(0, dist * 0.42, dist * 0.9); cam.lookAt(0, aspect === 1 ? 1.0 : -0.5, 0);
    cam.updateProjectionMatrix();
  }
  function loop(ts) {
    if (document.hidden) return;
    requestAnimationFrame(loop);
    if (!el || !el.isConnected || !el.offsetParent) return;
    const t = ts / 1000;
    if (!drag) { vel *= 0.94; rotY += vel + (reduce ? 0 : 0.0035); }
    holder.rotation.y = rotY;
    if (anim && !reduce) anim(t);
    R.render(scene, cam);
  }
  function mount(container, nome) {
    if (!window.THREE) return false;
    if (!R) init();
    el = container; container.appendChild(R.domElement);
    if (cur !== nome) show(nome);
    size(); return true;
  }
  const thumbs = {};
  function thumb(nome) {
    if (thumbs[nome]) return thumbs[nome];
    if (!R) init();
    const prev = cur, prevEl = el, pr = holder.rotation.y;
    const W = 240, H = 240;
    R.setSize(W, H, false); fit(1);
    show(nome); holder.rotation.y = 0.6;
    R.render(scene, cam);
    thumbs[nome] = R.domElement.toDataURL('image/png');
    if (prev) show(prev); holder.rotation.y = pr; el = prevEl; size();
    return thumbs[nome];
  }
  window.Modelos3D = { mount, thumb, sky: n => (MODELOS[n] || MODELOS.aviao).sky, nome: n => (MODELOS[n] || {}).nome || '' };
})();
