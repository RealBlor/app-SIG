/* WebGIS Sidoarjo - Hafiz Briliasnyah (3125600019)
   Peta interaktif: aksesibilitas fasilitas publik, buffer layanan, digitasi stasiun. */
"use strict";

const SIDOARJO_CENTER = [-7.466, 112.735];

// ------------------------------------------------------------------ peta dasar
const map = L.map("map", { zoomControl: false, preferCanvas: true })
  .setView(SIDOARJO_CENTER, 13);

L.control.zoom({ position: "bottomright" }).addTo(map);
L.control.scale({ position: "bottomright", imperial: false }).addTo(map);

const osm = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
});
const esri = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  { maxZoom: 19, attribution: "Imagery &copy; Esri, Maxar, Earthstar Geographics" }
);
osm.addTo(map);

// ------------------------------------------------------------------ definisi layer
const KAT_COLORS = {
  Kesehatan: "#e63946", Pendidikan: "#f4a259", Pemerintahan: "#6a4c93",
  Ekonomi: "#e9c46a", Sosial: "#2a9d8f", Transportasi: "#1d3557"
};
const KELAS_COLORS = {
  "Sangat Rendah": "#d73027", "Rendah": "#fc8d59", "Sedang": "#fee08b", "Tinggi": "#1a9850"
};
const DIG_COLORS = { "Kompleks": "#ffffff", "Bangunan": "#ffd166", "Peron": "#8ecae6", "Parkir": "#b7e4c7" };

const LAYER_DEFS = [
  {
    id: "kecamatan", file: "area_kecamatan.geojson", label: "Batas Kecamatan Sidoarjo", aktif: true,
    style: { color: "#e31a1c", weight: 2, fillOpacity: 0.02 },
    legend: [{ color: "#e31a1c", shape: "line", text: "Batas kecamatan" }],
    popup: f => ({ title: "Kecamatan Sidoarjo", rows: [["Luas", "62,5 km²"], ["Kabupaten", "Sidoarjo, Jawa Timur"]] })
  },
  {
    id: "fasilitas", file: "fasilitas.geojson", label: "Fasilitas Publik (137)", aktif: true,
    pointFn: f => ({ radius: 5, color: "#333", weight: 0.8,
                     fillColor: KAT_COLORS[f.properties.kategori] || "#666", fillOpacity: 0.9 }),
    legend: Object.entries(KAT_COLORS).map(([k, v]) => ({ color: v, shape: "dot", text: k })),
    popup: f => ({
      title: f.properties.nama || "Tanpa nama",
      rows: [["Kategori", f.properties.kategori], ["Jenis", f.properties.jenis],
             ["Operator", f.properties.operator || "-"]]
    }),
    searchName: f => f.properties.nama
  },
  {
    id: "digitasi", file: "digitasi_stasiun.geojson", label: "Digitasi Kompleks Stasiun", aktif: true,
    styleFn: f => ({
      color: "#333", weight: 1.2,
      fillColor: DIG_COLORS[f.properties.jenis] || "#ccc", fillOpacity: 0.45
    }),
    legend: Object.entries(DIG_COLORS).map(([k, v]) => ({ color: v, shape: "box", text: k })),
    popup: f => ({
      title: f.properties.id + " " + f.properties.nama,
      rows: [["Jenis", f.properties.jenis], ["Luas", f.properties.luas_m2 + " m²"],
             ["Ketelitian", "± " + f.properties.ketelitian_m + " m"],
             ["Keterangan", f.properties.ket || "-"]]
    }),
    searchName: f => f.properties.nama
  },
  {
    id: "terlayani", file: "area_terlayani.geojson", label: "Area Terlayani", aktif: false,
    style: { color: "#14532d", weight: 0.8, fillColor: "#2e8b57", fillOpacity: 0.4 },
    legend: [{ color: "#2e8b57", shape: "box", text: "Area terlayani (24,71 km²)" }],
    popup: () => ({ title: "Area terlayani", rows: [["Luas", "24,71 km²"], ["Persentase", "39,5% dari kecamatan"]] })
  },
  {
    id: "gap", file: "area_gap.geojson", label: "Area Gap (Tidak Terlayani)", aktif: false,
    style: { color: "#7f1d1d", weight: 0.8, fillColor: "#e63946", fillOpacity: 0.35 },
    legend: [{ color: "#e63946", shape: "box", text: "Area gap (37,80 km²)" }],
    popup: () => ({ title: "Area gap", rows: [["Luas", "37,80 km²"], ["Keterangan", "Di luar radius layanan fasilitas"]] })
  },
  {
    id: "aksesibilitas", file: "aksesibilitas.geojson", label: "Indeks Aksesibilitas (MCDM)", aktif: false,
    styleFn: f => ({
      color: "#666", weight: 0.2,
      fillColor: KELAS_COLORS[f.properties.kelas] || "#ccc", fillOpacity: 0.7
    }),
    legend: Object.entries(KELAS_COLORS).map(([k, v]) => ({ color: v, shape: "box", text: k })),
    popup: f => ({
      title: "Kelas: " + f.properties.kelas,
      rows: [["Skor", f.properties.skor],
             ["Jarak kesehatan", f.properties.d_kes_m + " m"],
             ["Jarak pendidikan", f.properties.d_pend_m + " m"],
             ["Jarak pemerintahan", f.properties.d_pem_m + " m"],
             ["Jarak transportasi", f.properties.d_tr_m + " m"],
             ["Jarak jalan", f.properties.d_jalan_m + " m"]]
    }),
    searchName: f => "Aksesibilitas " + f.properties.kelas
  },
  {
    id: "service", file: "service_area_2km.geojson", label: "Service Area 2 km (Kesehatan)", aktif: false,
    style: { color: "#1d3557", weight: 0.8, fillColor: "#1d3557", fillOpacity: 0.30 },
    legend: [{ color: "#1d3557", shape: "box", text: "Service area 2 km" }],
    popup: () => ({ title: "Service area 2 km", rows: [["Luas", "16,21 km²"], ["Metode", "Multi-source Dijkstra"]] })
  },
  {
    id: "rute", file: "rute_contoh.geojson", label: "Rute Contoh (Network)", aktif: false,
    style: { color: "#d00000", weight: 4 },
    legend: [{ color: "#d00000", shape: "line", text: "Rute stasiun → RS (1,68 km)" }],
    popup: f => ({ title: "Rute contoh", rows: [["Panjang", (f.properties.panjang_m / 1000).toFixed(2) + " km"]] })
  },
  {
    id: "zona", file: "zona_layanan_fasilitas.geojson", label: "Zona Layanan Gabungan", aktif: false,
    style: { color: "#14532d", weight: 0.5, fillColor: "#2e8b57", fillOpacity: 0.2 },
    legend: [{ color: "#2e8b57", shape: "box", text: "Zona layanan gabungan" }],
    popup: () => ({ title: "Zona layanan gabungan", rows: [["Metode", "Union buffer 6 kategori"]] })
  },
  {
    id: "jalan", file: "jalan.geojson", label: "Jaringan Jalan OSM", aktif: false,
    style: { color: "#555555", weight: 0.8 },
    legend: [{ color: "#555555", shape: "line", text: "Jaringan jalan" }],
    popup: f => ({ title: f.properties.nama || "Jalan", rows: [["Kelas", f.properties.highway]] })
  },
  {
    id: "sungai", file: "sungai.geojson", label: "Sungai", aktif: false,
    style: { color: "#3b8fd4", weight: 1.2 },
    legend: [{ color: "#3b8fd4", shape: "line", text: "Sungai" }],
    popup: f => ({ title: f.properties.nama || "Sungai", rows: [["Jenis", f.properties.waterway]] })
  }
];

// ------------------------------------------------------------------ state
const overlays = {};
const searchIndex = [];

// ------------------------------------------------------------------ legenda dinamis
const legendBox = document.getElementById("legend");

function renderLegenda() {
  const aktif = LAYER_DEFS.filter(def => overlays[def.id] && map.hasLayer(overlays[def.id].layer));
  legendBox.innerHTML = "";
  if (!aktif.length) {
    legendBox.innerHTML = '<p class="note">Aktifkan layer melalui ikon lapisan di kanan atas peta.</p>';
    return;
  }
  aktif.forEach(def => {
    const g = document.createElement("div");
    g.className = "lg-group";
    const t = document.createElement("div");
    t.className = "lg-title";
    t.textContent = def.label;
    g.appendChild(t);
    def.legend.forEach(item => {
      const row = document.createElement("div");
      row.className = "lg-item";
      const sw = document.createElement("span");
      sw.className = "sw" + (item.shape === "line" ? " line" : item.shape === "dot" ? " dot" : "");
      sw.style.background = item.color;
      if (item.shape === "dot") sw.style.borderRadius = "50%";
      const txt = document.createElement("span");
      txt.textContent = item.text;
      row.appendChild(sw); row.appendChild(txt);
      g.appendChild(row);
    });
    legendBox.appendChild(g);
  });
}

// ------------------------------------------------------------------ popup helper
function popupHtml(info) {
  let html = `<div class="popup-title">${info.title || ""}</div><table class="popup-table">`;
  (info.rows || []).forEach(([k, v]) => {
    if (v === undefined || v === null || v === "") return;
    html += `<tr><td>${k}</td><td>: ${v}</td></tr>`;
  });
  return html + "</table>";
}

// ------------------------------------------------------------------ muat layer
async function muatSemua() {
  for (const def of LAYER_DEFS) {
    try {
      const res = await fetch("data/" + def.file);
      if (!res.ok) throw new Error(res.status);
      const gj = await res.json();
      const opts = { onEachFeature: (f, l) => bindPopup(f, l, def) };
      if (def.pointFn) {
        opts.pointToLayer = (f, ll) => L.circleMarker(ll, def.pointFn(f));
      } else if (def.styleFn) {
        opts.style = def.styleFn;
      } else {
        opts.style = def.style;
      }
      if (def.id === "rute") opts.style = { ...opts.style, fill: false };
      const layer = L.geoJSON(gj, opts);
      overlays[def.id] = { layer, def };
      if (def.aktif) layer.addTo(map);
      if (def.searchName) {
        layer.eachLayer(l => {
          const name = def.searchName(l.feature);
          const c = l.getBounds ? l.getBounds().getCenter() : l.getLatLng();
          if (name) searchIndex.push({ label: `${name} (${def.label})`, latlng: c, layer: l, def });
        });
      }
    } catch (err) {
      console.error("Gagal memuat", def.file, err);
    }
  }
  renderLegenda();

  // kontrol layer (toggle)
  const groups = {};
  LAYER_DEFS.forEach(def => {
    if (overlays[def.id]) groups[def.label] = overlays[def.id].layer;
  });
  L.control.layers({ "OpenStreetMap": osm, "Citra Satelit (Esri)": esri }, groups,
    { position: "topright", collapsed: true }).addTo(map);

  map.on("overlayadd overlayremove", renderLegenda);
}

function bindPopup(feature, layer, def) {
  if (!def.popup) return;
  layer.bindPopup(popupHtml(def.popup(feature)), { maxWidth: 320 });
}

// ------------------------------------------------------------------ search
const input = document.getElementById("search");
const results = document.getElementById("search-results");

input.addEventListener("input", () => {
  const q = input.value.trim().toLowerCase();
  results.innerHTML = "";
  if (q.length < 2) return;
  searchIndex
    .filter(it => it.label.toLowerCase().includes(q))
    .slice(0, 8)
    .forEach(it => {
      const li = document.createElement("li");
      li.textContent = it.label;
      li.addEventListener("click", () => {
        map.flyTo(it.latlng, Math.max(map.getZoom(), 15));
        if (it.layer.openPopup) it.layer.openPopup();
        if (window.innerWidth <= 820) document.getElementById("sidebar").classList.remove("open");
        results.innerHTML = "";
        input.value = it.label;
      });
      results.appendChild(li);
    });
});

// ------------------------------------------------------------------ responsive sidebar
document.getElementById("sidebar-toggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

// ------------------------------------------------------------------ start
muatSemua();
