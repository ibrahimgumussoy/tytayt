const tytLessons = ["Türkçe", "Matematik", "Tarih", "Coğrafya", "Felsefe", "Din Kültürü", "Biyoloji", "Fizik", "Kimya"];
const aytLessons = ["Edebiyat", "Tarih", "Coğrafya", "Felsefe", "Din", "Matematik", "Fizik", "Kimya", "Biyoloji"];

let currentTab = 'tyt';

const dateInput = document.getElementById('logDate');
const tytBtn = document.getElementById('tab-tyt');
const aytBtn = document.getElementById('tab-ayt');
const saveBtn = document.getElementById('btnSave');

// Tarih ayarı
const today = new Date().toISOString().split('T')[0];
dateInput.value = today;

// Uygulamayı Başlat
initApp();

function initApp() {
    renderLessons('tyt', tytLessons);
    renderLessons('ayt', aytLessons);
    loadDataForDate(dateInput.value);

    // Event Listener'lar
    tytBtn.addEventListener('click', () => switchTab('tyt'));
    aytBtn.addEventListener('click', () => switchTab('ayt'));
    dateInput.addEventListener('change', (e) => loadDataForDate(e.target.value));
    saveBtn.addEventListener('click', saveData);
}

// Ders Kartlarını Dinamik Oluşturma
function renderLessons(prefix, lessonsList) {
    const targetContainer = document.getElementById(`${prefix}-content`);
    targetContainer.innerHTML = '';

    lessonsList.forEach(lesson => {
        const card = document.createElement('div');
        card.className = 'lesson-card';
        card.innerHTML = `
            <div class="lesson-header">
                <span class="lesson-name">${lesson}</span>
                <span class="lesson-net-badge" id="net-badge-${prefix}-${lesson}">0 Net</span>
            </div>
            <div class="inputs-container">
                <div class="input-box">
                    <label class="lbl-s">Soru</label>
                    <input type="number" id="s-${prefix}-${lesson}" min="0" placeholder="0" class="calc-trigger">
                </div>
                <div class="input-box">
                    <label class="lbl-d">Doğru</label>
                    <input type="number" id="d-${prefix}-${lesson}" min="0" placeholder="0" class="calc-trigger">
                </div>
                <div class="input-box">
                    <label class="lbl-y">Yanlış</label>
                    <input type="number" id="y-${prefix}-${lesson}" min="0" placeholder="0" class="calc-trigger">
                </div>
                <div class="input-box">
                    <label class="lbl-b">Boş</label>
                    <input type="number" id="b-${prefix}-${lesson}" min="0" placeholder="0" class="calc-trigger">
                </div>
            </div>
        `;
        targetContainer.appendChild(card);
    });

    // input event'lerini tüm kutulara bağlama
    targetContainer.querySelectorAll('.calc-trigger').forEach(input => {
        input.addEventListener('input', calculateStats);
    });
}

// Sekme Değişimi
function switchTab(tabName) {
    currentTab = tabName;
    
    tytBtn.classList.remove('active');
    aytBtn.classList.remove('active');
    document.getElementById('tyt-content').classList.remove('active');
    document.getElementById('ayt-content').classList.remove('active');

    if(tabName === 'tyt') {
        tytBtn.classList.add('active');
        document.getElementById('tyt-content').classList.add('active');
    } else {
        aytBtn.classList.add('active');
        document.getElementById('ayt-content').classList.add('active');
    }

    document.getElementById('summaryTitle').innerText = `Bugünün Genel Raporu (${tabName.toUpperCase()})`;
    calculateStats();
}

// Verileri Yükleme
function loadDataForDate(date) {
    const savedData = JSON.parse(localStorage.getItem(`yks-data-${date}`)) || { tyt: {}, ayt: {} };
    
    // TYT Doldur
    tytLessons.forEach(lesson => {
        document.getElementById(`s-tyt-${lesson}`).value = savedData.tyt?.[lesson]?.s !== undefined ? savedData.tyt[lesson].s : '';
        document.getElementById(`d-tyt-${lesson}`).value = savedData.tyt?.[lesson]?.d !== undefined ? savedData.tyt[lesson].d : '';
        document.getElementById(`y-tyt-${lesson}`).value = savedData.tyt?.[lesson]?.y !== undefined ? savedData.tyt[lesson].y : '';
        document.getElementById(`b-tyt-${lesson}`).value = savedData.tyt?.[lesson]?.b !== undefined ? savedData.tyt[lesson].b : '';
    });

    // AYT Doldur
    aytLessons.forEach(lesson => {
        document.getElementById(`s-ayt-${lesson}`).value = savedData.ayt?.[lesson]?.s !== undefined ? savedData.ayt[lesson].s : '';
        document.getElementById(`d-ayt-${lesson}`).value = savedData.ayt?.[lesson]?.d !== undefined ? savedData.ayt[lesson].d : '';
        document.getElementById(`y-ayt-${lesson}`).value = savedData.ayt?.[lesson]?.y !== undefined ? savedData.ayt[lesson].y : '';
        document.getElementById(`b-ayt-${lesson}`).value = savedData.ayt?.[lesson]?.b !== undefined ? savedData.ayt[lesson].b : '';
    });
    
    calculateStats();
}

// İstatistik Hesaplama
function calculateStats() {
    let grandSoru = 0, grandDogru = 0, grandYanlis = 0, grandBos = 0, grandNet = 0;

    ['tyt', 'ayt'].forEach(prefix => {
        const list = prefix === 'tyt' ? tytLessons : aytLessons;
        list.forEach(lesson => {
            const s = parseInt(document.getElementById(`s-${prefix}-${lesson}`).value) || 0;
            const d = parseInt(document.getElementById(`d-${prefix}-${lesson}`).value) || 0;
            const y = parseInt(document.getElementById(`y-${prefix}-${lesson}`).value) || 0;
            const b = parseInt(document.getElementById(`b-${prefix}-${lesson}`).value) || 0;

            const lessonNet = d - (y * 0.25);
            document.getElementById(`net-badge-${prefix}-${lesson}`).innerText = `${lessonNet.toFixed(2).replace('.00', '')} Net`;

            if (prefix === currentTab) {
                grandSoru += s;
                grandDogru += d;
                grandYanlis += y;
                grandBos += b;
                grandNet += lessonNet;
            }
        });
    });

    document.getElementById('totalSoru').innerText = grandSoru;
    document.getElementById('totalDogru').innerText = grandDogru;
    document.getElementById('totalYanlis').innerText = grandYanlis;
    document.getElementById('totalBos').innerText = grandBos;
    document.getElementById('totalNet').innerText = grandNet.toFixed(2).replace('.00', '');
}

// Verileri Kaydetme
function saveData() {
    const date = dateInput.value;
    const yksData = { tyt: {}, ayt: {} };

    tytLessons.forEach(lesson => {
        yksData.tyt[lesson] = {
            s: parseInt(document.getElementById(`s-tyt-${lesson}`).value) || 0,
            d: parseInt(document.getElementById(`d-tyt-${lesson}`).value) || 0,
            y: parseInt(document.getElementById(`y-tyt-${lesson}`).value) || 0,
            b: parseInt(document.getElementById(`b-tyt-${lesson}`).value) || 0
        };
    });

    aytLessons.forEach(lesson => {
        yksData.ayt[lesson] = {
            s: parseInt(document.getElementById(`s-ayt-${lesson}`).value) || 0,
            d: parseInt(document.getElementById(`d-ayt-${lesson}`).value) || 0,
            y: parseInt(document.getElementById(`y-ayt-${lesson}`).value) || 0,
            b: parseInt(document.getElementById(`b-ayt-${lesson}`).value) || 0
        };
    });

    localStorage.setItem(`yks-data-${date}`, JSON.stringify(yksData));
    alert('TYT ve AYT verileriniz başarıyla kaydedildi! 🎯🚀');
}