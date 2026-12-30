export const THEMES = {
  gunluk: { name: 'Günlük Türkiye', icon: '🫖', color: '#ff6b5e' },
  absurt: { name: 'Absürt', icon: '🤡', color: '#ff3fa4' },
  iliski: { name: 'Flört & Red Flag', icon: '🚩', color: '#ff5f7e' },
  sinir: { name: 'Sinir Bozucular', icon: '😤', color: '#ff8a3c' },
  nostalji: { name: '2000\'ler & İnternet', icon: '📼', color: '#2fe0ff' },
  is: { name: 'Okul, İş, Yetişkinlik', icon: '💼', color: '#7fa6ff' },
  suc: { name: 'Suç & Kıyamet', icon: '🧟', color: '#a6f03c' },
  ikilem: { name: 'İkilem & Kaç Para?', icon: '💸', color: '#ffc93c' },
  aile: { name: 'Aile & Tatil', icon: '🏖️', color: '#3df0b0' },
  ozel: { name: 'Özel Deste', icon: '⭐', color: '#ffffff' },
};
export const MODES = {
  karisik: { name: 'Karışık', icon: '🎲', color: '#ffffff', desc: 'Tüm havuz', themes: ['gunluk', 'absurt', 'iliski', 'sinir', 'nostalji', 'is', 'suc', 'ikilem', 'aile'] },
  isinma: { name: 'Isınma', icon: '🫖', color: '#3df0b0', desc: 'Günlük, nostalji, aile', themes: ['gunluk', 'sinir', 'nostalji', 'aile'] },
  kaotik: { name: 'Kaotik', icon: '🤡', color: '#ff3fa4', desc: 'Absürt, suç, ikilem', themes: ['absurt', 'suc', 'ikilem'] },
  gece: { name: 'Gece Yarısı', icon: '🌙', color: '#b08bff', desc: 'İlişki ve hayat çilesi', themes: ['iliski', 'is'] },
  ozel: { name: 'Özel Deste', icon: '⭐', color: '#ffc93c', desc: 'Yalnızca sizin kartlar', themes: [] },
};
