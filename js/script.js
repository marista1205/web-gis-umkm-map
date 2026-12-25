
const initialLocations = [
    {id:1,name:"Sentra Wisata Kuliner Embong Sawo",address:"Jl. Embong Sawo No.18, Embong Kaliasin",district:"Genteng",category:"Sentra UMKM",lat:-7.2658,lng:112.7444,desc:"Sentra kuliner/pujasera yang menampung berbagai stan UMKM di pusat Surabaya."},
    {id:2,name:"Sentra Wisata Kuliner Mulyorejo",address:"Jl. Mulyorejo No.184",district:"Mulyorejo",category:"Sentra UMKM",lat:-7.2650,lng:112.7852,desc:"Pusat kuliner dengan berbagai pilihan tenant makanan dan minuman."},
    {id:3,name:"Sentra Wisata Kuliner Wonorejo",address:"Jl. Raya Kendalsari No.70",district:"Rungkut",category:"Sentra UMKM",lat:-7.3090,lng:112.7956,desc:"Sentra kuliner di kawasan Wonorejo, dekat area Kebun Bibit Wonorejo."},
    {id:4,name:"Sentra Wisata Kuliner Jambangan",address:"Jl. Jambangan Kebon Agung No.71A",district:"Jambangan",category:"Sentra UMKM",lat:-7.3280,lng:112.7187,desc:"Pusat kuliner komunitas yang menaungi pedagang dan usaha kecil."},
    {id:5,name:"Sentra UKM dan Kuliner Penjaringan Sari",address:"Jl. Raya Pandugo No.36",district:"Rungkut",category:"Sentra UMKM",lat:-7.3182,lng:112.7892,desc:"Sentra kuliner dengan banyak stan/tenant UMKM di kawasan Pandugo."},
    {id:6,name:"Wisata Kuliner Keputih",address:"Jl. Keputih Tegal No.21",district:"Sukolilo",category:"Kuliner",lat:-7.2877,lng:112.8025,desc:"Sentra kuliner/food court di kawasan Keputih, Sukolilo."},
    {id:7,name:"Jajanan UMKM Genteng Besar",address:"Jl. Genteng Besar No.110",district:"Genteng",category:"Kuliner",lat:-7.2588,lng:112.7380,desc:"Kawasan jajanan kaki lima dan kuliner malam di Genteng Besar."},
    {id:8,name:"Sentra Wisata Kuliner Terminal Kasuari",address:"Jl. Kasuari No.1, Krembangan Selatan",district:"Krembangan",category:"Kuliner",lat:-7.2340,lng:112.7298,desc:"Pujasera dengan beragam pilihan makanan lokal di wilayah Krembangan."},
    {id:9,name:"Otewekopi",address:"Jl. Taman Apsari No.25",district:"Genteng",category:"Minuman",lat:-7.2669,lng:112.7410,desc:"Kedai kopi di kawasan Taman Apsari, pusat Surabaya."}
];

let locations = [...initialLocations];
let markers = {};
let activeFilters = new Set(["Kuliner","Minuman","Sentra UMKM"]);
let addMode = false;
let drawMode = null;
let lineLayer = null;
let areaLayer = null;
let draftPoints = [];

// ===============================
// MEMBUAT PETA
// ===============================

const map = L.map('map', {
    zoomControl: false
}).setView([-7.275,112.755],12);

const layoutMap = L.map('layoutMap', {
    zoomControl: false,
    attributionControl: true,
    scrollWheelZoom: false,
    dragging: false
}).setView([-7.275,112.755],12);

// ===============================
// OPENSTREETMAP
// ===============================

const osmUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

const hotUrl = 'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png';

const tileOptions = {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors'
};

let currentBaseLayer = 'osm';

function setBaseLayer(type) {
    currentBaseLayer = type;

    const url = type === 'hot' ? hotUrl : osmUrl;

    [map, layoutMap].forEach(target => {

        target.eachLayer(layer => {
            if (layer instanceof L.TileLayer) {
                target.removeLayer(layer);
            }
        });

        L.tileLayer(url, tileOptions).addTo(target);
    });
}

setBaseLayer('osm');

// Tombol zoom
L.control.zoom({
    position: 'topright'
}).addTo(map);

// Skala peta
L.control.scale({
    position: 'bottomleft',
    metric: true,
    imperial: false,
    maxWidth: 120
}).addTo(map);

L.control.scale({
    position: 'bottomleft',
    metric: true,
    imperial: false,
    maxWidth: 120
}).addTo(layoutMap);

// Pastikan ukuran peta terbaca dengan benar
setTimeout(() => {
    map.invalidateSize();
    layoutMap.invalidateSize();
}, 500);

// ===============================
// WARNA MARKER
// ===============================

function markerColor(cat) {
    return cat === "Kuliner"
        ? "#ef9b43"
        : cat === "Minuman"
        ? "#4b91d1"
        : "#13845b";
}

function iconFor(cat) {
    return L.divIcon({
        className: "custom-pin",
        html: `
            <div style="
                width:28px;
                height:28px;
                border-radius:50% 50% 50% 0;
                transform:rotate(-45deg);
                background:${markerColor(cat)};
                border:2px solid white;
                box-shadow:0 2px 7px #173a2b55;
                display:grid;
                place-items:center;
            ">
                <span style="
                    transform:rotate(45deg);
                    color:white;
                    font-size:12px;
                    font-weight:bold;
                ">●</span>
            </div>
        `,
        iconSize: [28,34],
        iconAnchor: [14,32],
        popupAnchor: [0,-30]
    });
}

function visibleLocations() {
    return locations.filter(x => activeFilters.has(x.category));
}

// ===============================
// POPUP INFORMASI
// ===============================

function popupHTML(x) {
    return `
        <div class="popup-title">${escapeHtml(x.name)}</div>
        <div>${escapeHtml(x.address)}</div>
        <div>
            <b>${escapeHtml(x.category)}</b> · ${escapeHtml(x.district)}
        </div>
        <p>${escapeHtml(x.desc || "")}</p>
        <div>(${x.lat.toFixed(5)}, ${x.lng.toFixed(5)})</div>
        <div class="popup-actions">
            <button onclick="editLocation(${x.id})">Edit</button>
            <button onclick="deleteLocation(${x.id})">Hapus</button>
        </div>
    `;
}

function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
}

// ===============================
// MENAMPILKAN MARKER
// ===============================

function render() {

    Object.values(markers).forEach(m => {
        map.removeLayer(m);
    });

    markers = {};

    visibleLocations().forEach(x => {

        const marker = L.marker(
            [x.lat, x.lng],
            {icon: iconFor(x.category)}
        ).addTo(map);

        marker.bindPopup(popupHTML(x));

        markers[x.id] = marker;

        const layoutMarker = L.marker(
            [x.lat, x.lng],
            {icon: iconFor(x.category)}
        ).addTo(layoutMap);

        layoutMarker.bindPopup(popupHTML(x));
    });

    const query = document.getElementById('searchInput').value.toLowerCase();

    const list = visibleLocations().filter(x =>
        (x.name + " " + x.district + " " + x.address)
        .toLowerCase().includes(query)
    );

    document.getElementById('locationList').innerHTML =
        list.map(x => `
            <div class="location-item" onclick="focusLocation(${x.id})">
                <div class="loc-symbol" style="color:${markerColor(x.category)}">⌖</div>
                <div class="loc-text">
                    <strong>${escapeHtml(x.name)}</strong>
                    <small>${escapeHtml(x.district)} · ${escapeHtml(x.address)}</small>
                </div>
                <span class="loc-tag">${escapeHtml(x.category)}</span>
            </div>
        `).join('') ||
        '<p style="padding:15px;color:#9aa59f;font-size:11px">Lokasi tidak ditemukan.</p>';

    document.getElementById('visibleCount').textContent = list.length;
    document.getElementById('totalLocations').textContent = locations.length;

    document.getElementById('totalSentra').textContent =
        locations.filter(x => x.category === "Sentra UMKM").length;

    document.getElementById('countKuliner').textContent =
        locations.filter(x => x.category === "Kuliner").length;

    document.getElementById('countMinuman').textContent =
        locations.filter(x => x.category === "Minuman").length;

    document.getElementById('countSentra').textContent =
        locations.filter(x => x.category === "Sentra UMKM").length;
}

// ===============================
// FOKUS LOKASI
// ===============================

function focusLocation(id) {
    const x = locations.find(a => a.id === id);

    if (!x) return;

    map.setView([x.lat, x.lng],16);

    if (markers[id]) {
        markers[id].openPopup();
    }
}

window.focusLocation = focusLocation;

// ===============================
// NOTIFIKASI
// ===============================

function toast(msg) {
    const t = document.getElementById('toast');

    t.textContent = msg;
    t.classList.add('show');

    setTimeout(() => {
        t.classList.remove('show');
    }, 2400);
}

// ===============================
// FORM TAMBAH DAN EDIT
// ===============================

function openModal(x = null, coords = null) {

    document.getElementById('locationForm').reset();

    document.getElementById('locationId').value = x?.id || '';

    document.getElementById('modalTitle').textContent =
        x ? 'Edit lokasi UMKM' : 'Tambah lokasi UMKM';

    document.getElementById('locName').value = x?.name || '';
    document.getElementById('locAddress').value = x?.address || '';
    document.getElementById('locDistrict').value = x?.district || '';
    document.getElementById('locCategory').value = x?.category || 'Kuliner';

    document.getElementById('locLat').value =
        x?.lat ?? coords?.lat ?? -7.275;

    document.getElementById('locLng').value =
        x?.lng ?? coords?.lng ?? 112.755;

    document.getElementById('locDesc').value = x?.desc || '';

    document.getElementById('locationModal').classList.add('show');
}

window.editLocation = id => {
    const x = locations.find(a => a.id === id);

    if (x) openModal(x);
};

window.deleteLocation = id => {

    if (confirm('Hapus lokasi ini?')) {

        locations = locations.filter(x => x.id !== id);

        render();

        toast('Lokasi berhasil dihapus.');
    }
};

document.getElementById('locationForm').addEventListener('submit', e => {

    e.preventDefault();

    const id = Number(document.getElementById('locationId').value);

    const item = {
        id: id || Date.now(),
        name: document.getElementById('locName').value.trim(),
        address: document.getElementById('locAddress').value.trim(),
        district: document.getElementById('locDistrict').value.trim(),
        category: document.getElementById('locCategory').value,
        lat: Number(document.getElementById('locLat').value),
        lng: Number(document.getElementById('locLng').value),
        desc: document.getElementById('locDesc').value.trim()
    };

    if (
        !Number.isFinite(item.lat) ||
        !Number.isFinite(item.lng) ||
        item.lat < -90 ||
        item.lat > 90 ||
        item.lng < -180 ||
        item.lng > 180
    ) {
        toast('Koordinat tidak valid.');
        return;
    }

    if (id) {
        locations = locations.map(x => x.id === id ? item : x);
    } else {
        locations.push(item);
    }

    document.getElementById('locationModal').classList.remove('show');

    render();

    toast(id ? 'Perubahan disimpan.' : 'Lokasi baru ditambahkan.');
});

// ===============================
// TUTUP MODAL
// ===============================

function closeModal() {
    document.getElementById('locationModal').classList.remove('show');
}

document.getElementById('closeModal').onclick = closeModal;
document.getElementById('cancelModal').onclick = closeModal;

// ===============================
// MODE TAMBAH LOKASI
// ===============================

document.getElementById('addModeBtn').onclick = () => {

    addMode = !addMode;

    document.getElementById('addModeBtn').textContent =
        addMode ? '× Batalkan tambah' : '＋ Tambah lokasi';

    map.getContainer().style.cursor =
        addMode ? 'crosshair' : '';

    toast(
        addMode
        ? 'Klik pada peta untuk menentukan titik lokasi.'
        : 'Mode tambah dibatalkan.'
    );
};

// ===============================
// MENGGAMBAR PETA
// ===============================

map.on('click', e => {

    if (addMode) {

        addMode = false;

        document.getElementById('addModeBtn').textContent = '＋ Tambah lokasi';

        map.getContainer().style.cursor = '';

        openModal(null,e.latlng);

        return;
    }

    if (drawMode) {

        draftPoints.push(e.latlng);

        L.circleMarker(e.latlng,{
            radius:5,
            color:'#13845b'
        }).addTo(map);

        if (drawMode === 'line' && draftPoints.length >= 2) {

            if (lineLayer) map.removeLayer(lineLayer);

            lineLayer = L.polyline(draftPoints,{
                color:'#e58b35',
                weight:4,
                dashArray:'8 6'
            }).addTo(map);

            finishDraw('Garis berhasil dibuat.');

        } else if (drawMode === 'area' && draftPoints.length >= 3) {

            if (areaLayer) map.removeLayer(areaLayer);

            areaLayer = L.polygon(draftPoints,{
                color:'#13845b',
                fillColor:'#48ae7c',
                fillOpacity:.22,
                weight:2
            }).addTo(map);

            finishDraw('Area berhasil dibuat.');
        }
    }
});

function finishDraw(msg) {
    drawMode = null;
    draftPoints = [];
    map.getContainer().style.cursor = '';
    toast(msg);
}

function startDraw(type) {
    drawMode = type;
    draftPoints = [];
    map.getContainer().style.cursor = 'crosshair';

    toast(
        type === 'line'
        ? 'Klik minimal 2 titik pada peta untuk garis.'
        : 'Klik minimal 3 titik pada peta untuk area.'
    );
}

document.getElementById('drawLineBtn').onclick = () => startDraw('line');
document.getElementById('drawAreaBtn').onclick = () => startDraw('area');

// ===============================
// JALUR PENGHUBUNG
// ===============================

document.getElementById('routeBtn').onclick = () => {

    if (lineLayer) {

        map.removeLayer(lineLayer);
        lineLayer = null;

        toast('Garis disembunyikan.');

    } else {

        const pts = visibleLocations()
            .slice(0,5)
            .map(x => [x.lat,x.lng]);

        if (pts.length < 2) {
            toast('Minimal 2 lokasi diperlukan.');
            return;
        }

        lineLayer = L.polyline(pts,{
            color:'#e58b35',
            weight:4,
            dashArray:'8 6'
        }).addTo(map);

        toast('Garis penghubung ditampilkan.');
    }
};

// ===============================
// AREA ILUSTRASI
// ===============================

document.getElementById('areaBtn').onclick = () => {

    if (areaLayer) {

        map.removeLayer(areaLayer);
        areaLayer = null;

        toast('Area disembunyikan.');

    } else {

        const pts = [
            [-7.260,112.735],
            [-7.253,112.751],
            [-7.270,112.761],
            [-7.282,112.747]
        ];

        areaLayer = L.polygon(pts,{
            color:'#13845b',
            fillColor:'#48ae7c',
            fillOpacity:.2
        }).addTo(map);

        toast('Area ilustrasi ditampilkan.');
    }
};

// ===============================
// PILIH BASEMAP
// ===============================

document.getElementById('baseLayer').onchange = e => {

    setBaseLayer(e.target.value === 'hot' ? 'hot' : 'osm');

    setTimeout(() => {
        map.invalidateSize();
        layoutMap.invalidateSize();
    }, 300);

    toast('Tampilan peta berhasil diganti.');
};

// ===============================
// ZOOM SURABAYA
// ===============================

document.getElementById('zoomSurabaya').onclick = () => {

    map.setView([-7.275,112.755],12);

    layoutMap.setView([-7.275,112.755],12);
};

// ===============================
// PENCARIAN
// ===============================

document.getElementById('searchInput').oninput = render;

// ===============================
// FILTER KATEGORI
// ===============================

document.querySelectorAll('.category-filter').forEach(c => {

    c.onchange = () => {

        if (c.checked) {
            activeFilters.add(c.value);
        } else {
            activeFilters.delete(c.value);
        }

        render();
    };
});

// ===============================
// NAVIGASI
// ===============================

document.getElementById('navLayout').onclick = () => {
    document.getElementById('exportSection')
        .scrollIntoView({behavior:'smooth'});
};

document.getElementById('navMap').onclick = () => {
    document.querySelector('.workspace')
        .scrollIntoView({behavior:'smooth'});

    setTimeout(() => map.invalidateSize(),300);
};

// ===============================
// IDENTITAS PEMBUAT
// ===============================

document.getElementById('authorInput').oninput = e => {
    document.getElementById('authorLabel').textContent =
        e.target.value || 'Nama Mahasiswa';
};

document.getElementById('nimInput').oninput = e => {
    document.getElementById('nimLabel').textContent =
        e.target.value || 'Isi NIM';
};

document.getElementById('exportDate').textContent =
    new Date().toLocaleDateString('id-ID',{
        day:'2-digit',
        month:'long',
        year:'numeric'
    });

// ===============================
// EXPORT JPG DAN PDF
// ===============================

async function captureLayout() {

    if (!window.html2canvas) {
        throw new Error('Library html2canvas belum termuat. Periksa koneksi internet.');
    }

    await new Promise(r => setTimeout(r,1200));

    layoutMap.invalidateSize();

    return await html2canvas(
        document.getElementById('printLayout'),
        {
            scale:2,
            useCORS:true,
            allowTaint:false,
            backgroundColor:'#ffffff',
            logging:false,
            ignoreElements:el =>
                el.classList?.contains('leaflet-control-attribution')
        }
    );
}

document.getElementById('exportJpg').onclick = async () => {

    try {

        toast('Menyiapkan gambar JPG...');

        const canvas = await captureLayout();

        const a = document.createElement('a');

        a.download = 'Map.jpg';
        a.href = canvas.toDataURL('image/jpeg',.95);

        a.click();

        toast('File Map.jpg berhasil dibuat.');

    } catch(e) {

        console.error(e);

        toast('Export gagal. Periksa koneksi dan izin tile peta.');
    }
};

document.getElementById('exportPdf').onclick = async () => {

    try {

        toast('Menyiapkan dokumen PDF...');

        const canvas = await captureLayout();

        const {jsPDF} = window.jspdf;

        const pdf = new jsPDF({
            orientation:'landscape',
            unit:'mm',
            format:'a4'
        });

        const img = canvas.toDataURL('image/jpeg',.95);

        const pageW = 297;
        const pageH = 210;

        const ratio = Math.min(
            (pageW-16)/canvas.width,
            (pageH-16)/canvas.height
        );

        const w = canvas.width * ratio;
        const h = canvas.height * ratio;

        pdf.addImage(
            img,
            'JPEG',
            (pageW-w)/2,
            (pageH-h)/2,
            w,
            h
        );

        pdf.save('Map.pdf');

        toast('File Map.pdf berhasil dibuat.');

    } catch(e) {

        console.error(e);

        toast('Export PDF gagal. Periksa koneksi dan izin tile peta.');
    }
};

// ===============================
// JALANKAN APLIKASI
// ===============================

render();

setTimeout(() => {
    map.invalidateSize();
    layoutMap.invalidateSize();
}, 500);
