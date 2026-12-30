// Ceza, görev, kaos ve unvan metinleri.
export const TASKS = [
  'Sonraki turu ters elinle oyna.', 'Bir tur boyunca haber spikeri gibi konuş.', 'Solundaki kişiye samimi bir iltifat et.',
  'Telefonundaki son fotoğrafı anlat (göstermek serbest).', 'Bir sonraki tura kadar her cümleni "efendim" ile bitir.', '10 saniye boyunca masada halay başı ol.',
  'Kendini üçüncü şahıs olarak anlat, bir tur boyunca.', 'Gruptan birinin taklidini yap, bilsinler.', 'En sevdiğin şarkının nakaratını mırıldan.',
  'Bir tur boyunca gülmek yasak.', 'Herkese çay kahve servisi sende.', 'Pazarcı gibi bağırarak masadaki bir eşyayı sat.',
  'Sonraki turu ayakta oyna.', 'Son aldığın gereksiz şeyi itiraf et.', 'Dizi finali gibi 5 saniye uzaklara bak.', 'Bir tur boyunca "ben" demek yasak.',
  'Sağındaki sana yeni bir lakap taksın, bir tur geçerli.', 'Annenin seni uyandırma sesini taklit et.', 'Robot gibi yürüyerek odanın ucuna git gel.', 'Masadaki en ciddi kişiyi güldürmek için 10 saniyen var.',
];
export const DRINKS = ['1 yudum al.', '1 yudum al, bahane yok.', 'Şerefe! Yanındakiyle birer yudum.', 'Seçtiğin biriyle birer yudum.', '2 yudum al.', '1 yudum al ve sırayı sal.'];
export const WATER = ['Su molası! Herkes bir bardak su içsin.', 'Bu el ceza su: koca bir bardak.', 'Mola! Su iç, çerez ye, güçlü dön.'];

// kind: genel (her oyun) | puan (puanlı) | sure (geri sayımlı)
export const CHAOS = [
  { kind: 'genel', icon: '🫲', name: 'TERS EL', text: 'Bu turu ters elinle oyna.' },
  { kind: 'genel', icon: '🦩', name: 'FLAMİNGO', text: 'Tur bitene kadar tek ayak üstünde.' },
  { kind: 'genel', icon: '🤐', name: 'SESSİZ TUR', text: 'Konuşan kaybetmiş sayılır.' },
  { kind: 'genel', icon: '😐', name: 'POKER SURATI', text: 'Gülen bir ceza alır.' },
  { kind: 'genel', icon: '📣', name: 'TRİBÜN', text: 'Masa bu tur dikkat dağıtabilir.' },
  { kind: 'genel', icon: '👃', name: 'BURUN MODU', text: 'Ekrana burnunla bas.' },
  { kind: 'puan', icon: '✌️', name: 'ÇİFT PUAN', text: 'Bu tur puanlar iki katı.', id: 'cift' },
  { kind: 'sure', icon: '⏱️', name: '5 SANİYE KISA', text: 'Süreden 5 saniye gitti.', id: 'kisa' },
];

const sn = (v) => `${(v / 1000).toFixed(3)} sn sapma`;
export const TITLES = [
  { icon: '⚡', title: 'Refleks Canavarı', keys: ['refleks'], mode: 'min', show: (v) => `${Math.round(v)} ms` },
  { icon: '💥', title: 'En Çok Patlayan', keys: ['patlama'], mode: 'sum', show: (v) => `${v} patlama` },
  { icon: '⏱️', title: '10 Saniye Ustası', keys: ['klasik:10'], mode: 'min', show: sn },
  { icon: '👉', title: 'En Çok Gösterilen', keys: ['gosterilen'], mode: 'sum', show: (v) => `${v} kez` },
  { icon: '🙈', title: 'Gözü Kapalı Bulan', keys: ['kor'], mode: 'min', show: sn },
  { icon: '🎯', title: 'Çifte Nişancı', keys: ['cift'], mode: 'min', show: sn },
  { icon: '🎰', title: 'Jackpot Avcısı', keys: ['jackpot'], mode: 'max', show: (v) => `${v} seri` },
  { icon: '🥁', title: 'Canlı Metronom', keys: ['ritim'], mode: 'max', show: (v) => `${v} puan` },
  { icon: '🧠', title: 'Beyni Yanmayan', keys: ['stroop'], mode: 'max', show: (v) => `${v} seri` },
  { icon: '🏔️', title: 'Uçurum Kenarı', keys: ['kirmizi:a'], mode: 'min', show: (v) => `sınıra ${(v / 1000).toFixed(3)} sn` },
  { icon: '🗣️', title: 'Lafının Eri', keys: ['ihale+'], mode: 'sum', show: (v) => `${v} ihale` },
  { icon: '🃏', title: 'Blöf Makinesi', keys: ['ihale-'], mode: 'sum', show: (v) => `${v} blöf` },
  { icon: '📡', title: 'Telepat', keys: ['dalga'], mode: 'sum', show: (v) => `${v} puan` },
  { icon: '🧩', title: 'İnsan Sarrafı', keys: ['sira'], mode: 'sum', show: (v) => `${v} kusursuz dizi` },
  { icon: '🐇', title: 'Sabırsız Parmak', keys: ['erken'], mode: 'sum', show: (v) => `${v} erken basış` },
  { icon: '🥔', title: 'Eli Yanmayan', keys: ['devir'], mode: 'sum', show: (v) => `${v} devir` },
  { icon: '🏆', title: 'Gece Modu Şampiyonu', keys: ['sampiyon'], mode: 'sum' },
  { icon: '🧲', title: 'Ceza Mıknatısı', keys: ['ceza'], mode: 'sum', show: (v) => `${v} ceza` },
];
export const FALLBACK_TITLES = ['Gizli Silah', 'Gecenin Gözlemcisi', 'Çerezlerin Efendisi', 'Playlist Bekçisi', 'Manevi Lider', 'Ortamın Neşesi', 'Sessiz Tehlike', 'Yedek Kulübesi Yıldızı', 'Koltuk Fatihi', 'Diplomatik Misyon', 'Sürpriz Final', 'Moral Koçu', 'Buzdolabı Denetçisi', 'Fotoğrafçı', 'Haklı Ama Yorgun', 'Şans Meleği'];
