class Ortalama {
  constructor(n) {
    this.n = Math.max(1, Math.round(n));
    this.halka = new Float64Array(this.n);
    this.i = 0;
    this.toplam = 0;
  }
  adım(x) {
    this.toplam += x - this.halka[this.i];
    this.halka[this.i] = x;
    this.i = (this.i + 1) % this.n;
    return this.toplam / this.n;
  }
}

function normal() {
  let u = 0;
  while (u === 0) u = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random());
}

class NeyIslemci extends AudioWorkletProcessor {
  constructor(seçenek) {
    super();
    const o = sampleRate;
    this.kazanç = seçenek.processorOptions?.kazanç ?? 0.284;
    this.istekler = seçenek.processorOptions?.midi != null ? [seçenek.processorOptions.midi] : [];
    this.kapı = false;
    this.zarf = 0;
    this.hedef = 60;
    this.çıkış = 60;
    this.şimdi = 60;
    this.kaymaBoy = 1;
    this.kaymaKonum = 1;
    this.kaymaBağlı = false;
    this.notaYaşı = 0;
    this.titreşim = 5;
    this.atakYaşı = 1e9;
    this.çukurYaşı = 1e9;
    this.faz = 0;
    this.sapma = [Math.random() * 2 * Math.PI, Math.random() * 2 * Math.PI];
    this.nefes = new Ortalama(o * 0.01);
    this.hisAlçak = new Ortalama(o / 1500);
    this.hisYumuşak = new Ortalama(o / 9000);
    this.port.onmessage = e => {
      if (e.data.kazanç != null) this.kazanç = e.data.kazanç;
      else this.istekler.push(e.data.midi);
    };
  }

  istekİşle() {
    while (this.istekler.length) {
      const midi = this.istekler.shift();
      if (midi == null) { this.kapı = false; continue; }
      const bağlı = this.kapı || this.zarf > 0.05;
      if (bağlı && midi === this.hedef && this.kapı) continue;
      this.kaymaBağlı = bağlı;
      if (bağlı) {
        this.çıkış = this.şimdi;
        this.kaymaBoy = Math.round(0.07 * sampleRate);
        this.çukurYaşı = 0;
      } else {
        this.çıkış = midi - 0.3;
        this.kaymaBoy = Math.round(0.06 * sampleRate);
        this.atakYaşı = 0;
      }
      this.hedef = midi;
      this.kaymaKonum = 0;
      this.notaYaşı = 0;
      this.titreşim = 4.6 + Math.random() * 0.8;
      this.kapı = true;
    }
  }

  process(_, çıktılar) {
    const ç = çıktılar[0][0];
    if (!ç) return true;
    this.istekİşle();
    const n = ç.length, o = sampleRate;
    if (!this.kapı && this.zarf <= 0) { ç.fill(0); return true; }
    const hız = this.kapı ? 1 / (0.09 * o) : -1 / (0.16 * o);
    const adım = [2 * Math.PI * 0.37 / o, 2 * Math.PI * 0.83 / o];
    const sonT = (this.notaYaşı + n - 1) / o;
    for (let i = 0; i < n; i++) {
      const p = Math.min(Math.max((this.kaymaKonum + i + 1) / this.kaymaBoy, 0), 1);
      const şekil = this.kaymaBağlı ? 0.5 - 0.5 * Math.cos(Math.PI * p) : 1 - Math.cos(Math.PI / 2 * p);
      let midi = this.çıkış + (this.hedef - this.çıkış) * şekil;
      if (i === n - 1) this.şimdi = midi;
      const t = (this.notaYaşı + i) / o;
      midi += 0.12 * Math.min(Math.max((t - 0.3) / 0.6, 0), 1) * Math.sin(2 * Math.PI * this.titreşim * t);
      const s0 = this.sapma[0] + adım[0] * (i + 1), s1 = this.sapma[1] + adım[1] * (i + 1);
      midi += 0.025 * Math.sin(s0) + 0.02 * Math.sin(s1);
      const f = 440 * Math.pow(2, (midi - 69) / 12);
      this.faz += 2 * Math.PI * f / o;
      const z = Math.min(Math.max(this.zarf + hız * (i + 1), 0), 1);
      let genlik = Math.sin(Math.PI / 2 * z) ** 2;
      const çukur = Math.min(Math.max((this.çukurYaşı + i) / (0.05 * o), 0), 1);
      genlik *= 1 - 0.18 * Math.sin(Math.PI * çukur);
      if (this.kapı && sonT > 0.8) genlik *= 1 - 0.1 * Math.min(Math.max((t - 0.8) / 2.5, 0), 1);
      const atak = Math.min(Math.max(1 - (this.atakYaşı + i) / (0.12 * o), 0), 1) ** 2;
      const nefes = 1 + 0.4 * this.nefes.adım(normal());
      const φ = this.faz;
      const ton = (Math.sin(φ) + 0.22 * Math.sin(2 * φ) + 0.08 * Math.sin(3 * φ) + 0.03 * Math.sin(4 * φ)) * nefes;
      const g = normal();
      const hışıltı = this.hisYumuşak.adım(g - this.hisAlçak.adım(g));
      ç[i] = genlik * (ton + hışıltı * (0.12 + 0.4 * atak)) * this.kazanç;
    }
    this.zarf = Math.min(Math.max(this.zarf + hız * n, 0), 1);
    this.faz %= 2 * Math.PI;
    this.sapma = [(this.sapma[0] + adım[0] * n) % (2 * Math.PI), (this.sapma[1] + adım[1] * n) % (2 * Math.PI)];
    this.kaymaKonum += n;
    this.notaYaşı += n;
    this.çukurYaşı += n;
    this.atakYaşı += n;
    return true;
  }
}

registerProcessor("ney", NeyIslemci);
