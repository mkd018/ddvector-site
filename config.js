// Tüm sayfalar bu ayarları kullanır. Apps Script'i yeniden dağıtırsan sadece API_URL'yi güncelle.
const API_URL = 'https://script.google.com/macros/s/AKfycbxK4iPYeNZYZphRz4qvbsnwI0A3_8Gh0abrLlTzLndpTdBsGpiOh04I3igakxLq1dzE/exec';
const INSTAGRAM = 'https://www.instagram.com/ddvector/';
// Ücretsiz araçlar (araclar.html). Yeni araç eklemek için bir satır ekle.
const TOOLS = [
  { ad: 'Plaka Anahtarlık', acik: 'Plakanı yaz, ölçüleri ayarla, 3D baskıya hazır STL al.', url: 'https://mkd018.github.io/plaka-anahtarlik/' },
  { ad: 'Logo Anahtarlık', acik: 'Logodan anahtarlık modeli.', url: 'https://mkd018.github.io/logo-anahtarlik/' },
  { ad: '3D Anahtarlık Fabrikası', acik: 'Parametrik anahtarlık tasarla, STL indir.', url: 'https://mkd018.github.io/3d-anahtarlik-fabrikasi/' }
];
