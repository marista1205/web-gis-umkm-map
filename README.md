# UMKM MAP — Web GIS Pemetaan UMKM Kota Surabaya

Project praktikum GIS: editing, layout, dan export peta digital ke JPG/PDF.

## Teknologi
- HTML5, CSS3, JavaScript
- Leaflet.js 1.9.4
- OpenStreetMap (OSM) dan HOT tile
- html2canvas 1.4.1
- jsPDF 2.5.1

## Cara menjalankan
1. Ekstrak folder `UMKM-MAP-Surabaya`.
2. Buka folder tersebut di Visual Studio Code.
3. Jalankan `index.html` menggunakan ekstensi **Live Server** (klik kanan > Open with Live Server).
4. Pastikan internet aktif karena Leaflet, tile peta, html2canvas, dan jsPDF dimuat dari CDN.
5. Isi nama dan NIM pada bagian Layout & Export sebelum membuat hasil akhir.

## Fitur
- Peta interaktif Surabaya dan pilihan basemap OpenStreetMap/HOT.
- Marker kategori Kuliner, Minuman, dan Sentra UMKM.
- Pencarian dan filter kategori.
- Tambah lokasi dengan klik peta, edit, dan hapus marker.
- Popup berisi nama, alamat, kategori, kecamatan, deskripsi, dan koordinat.
- Polyline rute penghubung dan Polygon area ilustrasi.
- Layout kartografi: judul, legenda, arah utara, sumber data, identitas pembuat, tanggal, dan informasi koordinat/proyeksi.
- Export JPG dan PDF A4 Landscape.

## Catatan penting data
Dataset awal berisi contoh lokasi sentra kuliner/UMKM yang dihimpun dari direktori publik dan hasil pencarian tempat. Koordinat awal dalam aplikasi merupakan titik pendekatan untuk demo, bukan hasil survei atau geocoding resmi. Verifikasi koordinat, nama, alamat, dan status usaha sebelum dipakai sebagai hasil penelitian. Polygon yang tersedia adalah area ilustrasi, bukan batas administrasi resmi. Polyline adalah garis penghubung visual, bukan rute jalan hasil analisis jaringan.

## Catatan export
Export menggunakan html2canvas dengan `useCORS`. Sebagian tile peta eksternal dapat membatasi rendering lintas-origin (CORS), sehingga gambar tile mungkin tidak ikut tertangkap di beberapa browser/kondisi. Jika export gagal:
- pastikan peta sudah selesai dimuat dan internet aktif;
- coba ulangi export;
- gunakan Print browser (Ctrl+P) sebagai alternatif sementara;
- untuk hasil final, ikuti ketentuan atribusi OpenStreetMap dan jangan menghapus kredit sumber data.

## Kustomisasi data
Edit array `initialLocations` pada `js/script.js`. Setiap item memiliki:
`id, name, address, district, category, lat, lng, desc`.
Kategori yang digunakan: `Kuliner`, `Minuman`, `Sentra UMKM`.

## Output pengumpulan
- Source code: folder project ini.
- Screenshot: ambil screenshot tampilan peta dan layout setelah aplikasi dijalankan.
- JPG: tombol Export JPG menghasilkan `Map.jpg`.
- PDF: tombol Export PDF menghasilkan `Map.pdf`.
- Dokumentasi: gunakan template `DOKUMENTASI.md`, isi identitas dan tambahkan screenshot.
- Demo URL: deploy folder ini ke GitHub Pages atau Netlify.

## Referensi
- Leaflet: https://leafletjs.com/
- OpenStreetMap: https://www.openstreetmap.org/copyright
- html2canvas: https://html2canvas.hertzen.com/
- jsPDF: https://github.com/parallax/jsPDF
