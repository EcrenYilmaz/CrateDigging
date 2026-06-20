const loginScreen = document.getElementById('login-screen');
const mainApp = document.getElementById('main-app');
const loginBtn = document.getElementById('login-btn');
const generateBtn = document.getElementById('generate-btn');
const bpmInput = document.getElementById('bpm-input');
const genreSelect = document.getElementById('genre-select');
const playlistContainer = document.getElementById('playlist-container');
const playPauseBtn = document.getElementById('play-pause-btn');
const volumeSlider = document.getElementById('volume-slider');
const nowPlaying = document.getElementById('now-playing');

// --- Ekran Geçişi ---
loginBtn.addEventListener('click', () => {
    loginScreen.style.display = 'none';
    mainApp.style.display = 'flex';
});

// --- 1. Bölüm: Sözlü Şarkılar (İlk 5 Şarkı) ---
// Archive.org üzerinden çekilen gerçek sözlü/vokalli şarkılar
// --- 1. Bölüm: Kendi Yerel Şarkılarımız ---
// --- 1. Bölüm: Kendi Yerel Şarkılarımız ---
const vocalTracks = [
    {
        id: 'vocal-1',
        name: 'Şarkı Adı 1',
        artists: [{name: 'Sanatçı 1'}],
        features: { tempo: 120 },
        url: 'http://localhost/CrateDigging/music/1.mp3' // BURADAKİ TIRNAĞI KAPATTIK
    },
    {
        id: 'vocal-2',
        name: 'Şarkı Adı 2',
        artists: [{name: 'Sanatçı 2'}],
        features: { tempo: 125 },
        url: 'http://localhost/CrateDigging/music/2.mp3'
    },
    {
        id: 'vocal-3',
        name: 'Şarkı Adı 3',
        artists: [{name: 'Sanatçı 3'}],
        features: { tempo: 128 },
        url: 'http://localhost/CrateDigging/music/3.mp3'
    },
    {
        id: 'vocal-4',
        name: 'Şarkı Adı 4',
        artists: [{name: 'Sanatçı 4'}],
        features: { tempo: 122 },
        url: 'http://localhost/CrateDigging/music/4.mp3'
    },
    {
        id: 'vocal-5',
        name: 'Şarkı Adı 5',
        artists: [{name: 'Sanatçı 5'}],
        features: { tempo: 126 },
        url: 'http://localhost/CrateDigging/music/5.mp3'
    }
];

// --- 2. Bölüm: Enstrümantal Şarkılar (Kalan 10 Şarkı) ---
const instrumentalTracks = Array.from({length: 10}, (_, i) => ({
    id: `track-${i+6}`,
    name: `Elektronik Melodi ${i+1}`,
    artists: [{name: `DJ SoundHelix`}],
    features: { tempo: 115 + Math.floor(Math.random() * 15) },
    url: `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${i+1}.mp3`
}));

// İki listeyi birleştirip 15 şarkılık ana listemizi oluşturuyoruz
const freeTracks = [...vocalTracks, ...instrumentalTracks];

// Şarkıları kategorilere bölüyoruz
const mockDatabase = {
    "All": freeTracks,
    "Techno": freeTracks.slice(5, 10),  // Sadece SoundHelix'in ilk yarısı
    "House": freeTracks.slice(0, 5)     // Sözlü şarkılar (House kategorisine atadık)
};

// --- Müzik Çalar Kontrolcüsü ---
function playTrack(track) {
    if (window.activeAudio) {
        window.activeAudio.pause();
        window.activeAudio.src = ""; 
        window.activeAudio = null;
    }
    
    // Kullanıcıya şarkının yüklendiğini bildirelim
    nowPlaying.innerText = `⏳ Yükleniyor: ${track.name}... (Lütfen bekleyin)`;
    
    const audio = new Audio(track.url);
    
    // Ses slider'ı HTML'de hatalıysa bile şarkı %100 sesle çalsın diye bir güvenlik önlemi
    let currentVolume = 1;
    if (volumeSlider && volumeSlider.value !== "") {
        currentVolume = parseFloat(volumeSlider.value);
    }
    audio.volume = currentVolume;
    
    // Şarkıyı çalmayı dene ve sonucu ekrana yazdır
    audio.play()
        .then(() => {
            // Şarkı başarıyla başladığında metni güncelle
            nowPlaying.innerText = `Şu An Çalıyor: ${track.name}`;
        })
        .catch(e => {
            console.error("Oynatma hatası:", e);
            nowPlaying.innerText = `❌ Hata: Şarkı çalınamadı! F12'ye basıp konsola bak.`;
        });
    
    audio.addEventListener('play', () => playPauseBtn.innerText = 'Pause');
    audio.addEventListener('pause', () => playPauseBtn.innerText = 'Play');
    
    window.activeAudio = audio;
    updateActiveTrackUI(track.id);
}

// --- Listeyi Ekrana Çizme ---
function renderSetList(setlist) {
    playlistContainer.innerHTML = '';
    
    if (setlist.length === 0) {
        playlistContainer.innerHTML = '<div>Şarkı bulunamadı.</div>';
        return;
    }

    setlist.forEach((track, i) => {
        const div = document.createElement('div');
        div.className = "track-item";
        div.dataset.trackId = track.id; 
        
        // İlk 5 şarkıya (vokalli olanlara) mikrofon ikonu (🎤) ekledik
        const isVocal = track.id.includes('vocal') ? '🎤 ' : '🎵 ';

        div.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <span><b>${i + 1}. ${isVocal}${track.name}</b> - ${track.artists[0].name}</span>
                <span style="background: #eee; padding: 2px 6px; border-radius: 4px; font-size: 12px;">${track.features.tempo} BPM</span>
            </div>
        `;
        
        div.onclick = () => playTrack(track);
        div.style.cursor = "pointer";
        div.style.padding = "12px";
        div.style.borderBottom = "1px solid #ccc";
        div.style.transition = "background 0.2s";
        
        playlistContainer.appendChild(div);
    });
}

// Çalan Şarkıyı Renklendirme
function updateActiveTrackUI(activeId) {
    const items = playlistContainer.querySelectorAll('.track-item');
    items.forEach(item => {
        if (item.dataset.trackId === activeId) {
            item.style.backgroundColor = '#d3f9d8'; 
            item.style.borderLeft = "4px solid #28a745";
        } else {
            item.style.backgroundColor = ''; 
            item.style.borderLeft = "none";
        }
    });
}

// --- Buton Olayları ---
playPauseBtn.onclick = () => window.activeAudio?.paused ? window.activeAudio.play() : window.activeAudio?.pause();

volumeSlider.oninput = (e) => { 
    if(window.activeAudio) window.activeAudio.volume = e.target.value; 
};

// Setlist Oluştur
generateBtn.onclick = () => {
    const tracks = mockDatabase[genreSelect.value] || mockDatabase["All"];
    const targetBpm = parseInt(bpmInput.value) || 126;
    
    const sortedTracks = [...tracks].sort((a, b) => {
        return Math.abs(a.features.tempo - targetBpm) - Math.abs(b.features.tempo - targetBpm);
    });
    
    renderSetList(sortedTracks);
};

// --- Uygulama Açıldığında İlk Listeyi Yükle ---
renderSetList(mockDatabase["All"]);