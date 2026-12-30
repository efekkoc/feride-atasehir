{
  // Sahnedeki isimler değişirse burayı ve index.html'deki "perde" ve "program" bölümlerini güncelle.
  const PROGRAM = {
    2: 'DJ, 90’lar ve 2000’ler', 3: 'Nuri Yüceses ile canlı karaoke', 4: 'DJ ve dans şovları',
    5: 'Emre Manzel', 6: 'Zinnur Bargöz', 0: 'DJ ve istekler gecesi',
  };
  const WHATSAPP = '905304000989';
  const YILBASI = '2026-12-31';

  const $ = (id) => document.getElementById(id);
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const bugun = new Date();
  const siradaki = (gun) => { const d = new Date(); d.setDate(d.getDate() + (gun - d.getDay() + 7) % 7); return iso(d); };

  // Gece 04.00'e kadar önceki akşamın programı sürer; önceki gün program yoksa bugüne bakılır
  const gece = new Date(bugun.getTime() - 4 * 3600e3);

  // Yılbaşı geçince ilgili bölümler kendiliğinden kalkar
  const yilbasiVar = iso(gece) <= YILBASI;
  if (!yilbasiVar) {
    document.querySelectorAll('[data-yilbasi]').forEach((e) => e.remove());
    document.querySelector('.not').textContent = 'Tabaklar çizimdir. Mezeler güne göre değişir.';
  }

  const g = PROGRAM[gece.getDay()] ? gece.getDay() : bugun.getDay(), yb = iso(gece) === YILBASI;
  const satir4 = document.querySelector('.hafta [data-g="4"]');
  if (yb || siradaki(4) === YILBASI) { satir4.querySelector('h3').textContent = 'Yılbaşı gecesi'; satir4.querySelector('p').textContent = 'DJ, dans şovları ve çekiliş'; }
  if (PROGRAM[g]) {
    $('bugece').textContent = `Bu akşam: ${yb ? 'Yılbaşı gecesi' : PROGRAM[g]}`; $('bugece').hidden = false;
    const s = document.querySelector(`.hafta [data-g="${g}"]`); s.classList.add('bugun'); s.setAttribute('aria-current', 'date');
    s.querySelector('.gunad').insertAdjacentHTML('beforeend', '<small>Bu akşam</small>');
  } else document.querySelector('.acilis h1').textContent = 'Yarın akşam Feride Ataşehir’deyiz.';

  const tarih = $('tarih'), kisi = $('kisi');
  tarih.min = iso(bugun);
  tarih.value = iso(bugun) <= YILBASI ? YILBASI : siradaki(5);
  const sahne = () => {
    const d = tarih.value ? new Date(tarih.value + 'T12:00') : null;
    const kim = d && PROGRAM[d.getDay()];
    $('sahnede').textContent = tarih.value === YILBASI ? 'O gece yılbaşı programı var.' : kim ? `O gece: ${kim}.` : d ? 'Pazartesi için program görünmüyor, gelmeden arayıp sor.' : '';
  };
  tarih.addEventListener('input', sahne); sahne();
  const say = (n) => { kisi.value = Math.min(60, Math.max(1, +kisi.value + n)); };
  $('eksi').onclick = () => say(-1); $('arti').onclick = () => say(1);
  document.querySelectorAll('[data-gun],[data-tarih]').forEach((a) => a.addEventListener('click', () => { tarih.value = a.dataset.tarih || siradaki(+a.dataset.gun); sahne(); }));

  // Düğme normal bir bağlantı: mesaj, tıklandığı anda formdan yazılır
  const baglanti = () => {
    const gun = tarih.value ? new Date(tarih.value + 'T12:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' }) : '';
    const satir = ['Merhaba, masa ayırtmak istiyorum.', `Ad: ${$('ad').value.trim()}`, `Tarih: ${gun}`, `Kişi: ${kisi.value}`];
    if ($('not').value.trim()) satir.push(`Not: ${$('not').value.trim()}`);
    $('gonder').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(satir.join('\n'))}`;
  };
  $('gonder').addEventListener('click', (e) => { if ($('form').reportValidity()) baglanti(); else e.preventDefault(); });
  $('form').addEventListener('submit', (e) => { e.preventDefault(); $('gonder').click(); });

  // Sayfa başından ayrılınca üst çubuk koyulaşır: arkasından geçen ışıklı harfler menüyü okunmaz yapmasın
  const ust = document.querySelector('.ust');
  const renk = () => ust.classList.toggle('dolu', scrollY > 24);
  addEventListener('scroll', renk, { passive: true }); renk();
}
