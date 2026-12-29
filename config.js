// Tüm sayfalar bu ayarları kullanır. Apps Script'i yeniden dağıtırsan sadece API_URL'yi güncelle.
const API_URL = 'https://script.google.com/macros/s/AKfycby5AyOHZXXcEUFbIX2qxFSv2oyW-b8_GuEEgHsMsc-MIec6Tht5zVLdjOXaPon9IKE/exec';
const INSTAGRAM = 'https://www.instagram.com/ddvector/';
// Ücretsiz araçlar (araclar.html). Yeni araç eklemek için bir satır ekle.
const TOOLS = [
  { ad: 'Plaka Anahtarlık', acik: 'Plakanı yaz, ölçüleri ayarla, 3D baskıya hazır STL al.', url: 'plaka.html' },
  { ad: 'Logo Anahtarlık', acik: 'Logodan anahtarlık modeli.', url: 'logo.html' },
  { ad: '3D Anahtarlık Fabrikası', acik: 'Parametrik anahtarlık tasarla, STL indir.', url: 'anahtarlik3d.html' },
  { ad: 'Baskı Yönü Bulucu', acik: 'STL yükle: en sağlam, en hızlı ya da en az destekli yönü bul.', url: 'yon.html' }
];
