// Antrean kirim nilai. Hasil disimpan dulu di HP, dihapus hanya setelah server menjawab ok.
const ANTREAN = 'misi-antrean';
let sedangKirim = false;

function bacaAntrean() {
  try { return JSON.parse(localStorage.getItem(ANTREAN)) || []; } catch { return []; }
}

function statusKirim(teks) {
  const el = document.querySelector('#statusKirim');
  if (el) el.textContent = teks;
}

async function kirimAntrean() {
  if (sedangKirim) return;
  if (!REKAP_URL) return statusKirim('Rekap guru belum dipasang. Nilai disimpan di HP ini.');
  sedangKirim = true;
  try {
    let antre;
    while ((antre = bacaAntrean()).length) {
      statusKirim('Mengirim nilai ke guru…');
      // text/plain supaya tidak ada preflight CORS, yang tidak dilayani Apps Script.
      const res = await fetch(REKAP_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(antre[0]) });
      if (!(await res.json()).ok) throw new Error('ditolak');
      localStorage.setItem(ANTREAN, JSON.stringify(bacaAntrean().filter(x => x.id !== antre[0].id)));
    }
    statusKirim('✅ Nilai sudah terkirim ke guru.');
  } catch {
    statusKirim('⏳ Belum terkirim. Akan dicoba lagi saat ada internet.');
  } finally {
    sedangKirim = false;
  }
}

function catatNilai(data) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  localStorage.setItem(ANTREAN, JSON.stringify([...bacaAntrean(), { id, ...data, waktu: new Date().toISOString() }]));
  kirimAntrean();
}

window.addEventListener('online', kirimAntrean);
window.addEventListener('load', kirimAntrean);
