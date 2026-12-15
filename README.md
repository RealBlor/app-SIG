# WebGIS Sidoarjo - source code

Aplikasi peta interaktif berbasis Leaflet.js 1.9.4 untuk studi kasus
**Transportasi: Analisis Aksesibilitas Fasilitas Publik di Sidoarjo**.

## Menjalankan
```bash
python -m http.server 8000
# buka http://localhost:8000
```
(Perlu server lokal karena layer dimuat via `fetch` dari folder `data/`.)

## Fitur
- Dua peta dasar: OpenStreetMap dan citra satelit Esri.
- 11 layer overlay yang dapat di-toggle: batas kecamatan, fasilitas publik,
  digitasi stasiun, area terlayani, area gap, aksesibilitas MCDM, service area 2 km,
  rute contoh, zona layanan gabungan, jaringan jalan, dan sungai.
- Popup atribut untuk setiap fitur (nama, kategori, radius, kelas, luas, dst.).
- Legenda dinamis mengikuti layer aktif.
- Kotak pencarian fasilitas / stasiun / kelas aksesibilitas.
- Kontrol skala metrik dan tata letak responsif (sidebar collapsible di mobile).

## Data
GeoJSON (WGS84) diekspor dari `hasil_analisis_sidoarjo.gpkg` (UTM 49S) melalui
`_scripts/02_analisis_sidoarjo.py`. Sumber data asli: OpenStreetMap (ODbL),
Esri World Imagery, DEM AWS Terrain Tiles.
