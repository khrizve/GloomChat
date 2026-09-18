// App State
let socket = null;
let currentRoom = null;
let currentUsername = null;
let currentUserAvatar = null;
let isSecureMode = false;
let roomUsers = [];
let typingTimeout = null;
let currentMessageInput = null;

// In-memory message store (replaces DOM __messageData coupling)
const messageStore = new Map();

// DOM Elements
const createRoomBtn = document.getElementById('createRoomBtn');
const joinRoomBtn = document.getElementById('joinRoomBtn');
const createRoomForm = document.getElementById('createRoomForm');
const joinRoomForm = document.getElementById('joinRoomForm');
const chatRoom = document.getElementById('chatRoom');
const notification = document.getElementById('notification');
const notificationText = document.getElementById('notificationText');
const connectionStatus = document.getElementById('connectionStatus');

// Configuration — dynamically derived so the app works on any host/port
const SERVER_URL = window.location.origin;

// Max message length enforced client-side (also validated server-side)
const MAX_MESSAGE_LENGTH = 2000;

// Emoji List
const EMOJIS = [
    '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇',
    '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚',
    '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🥳',
    '🤩', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣',
    '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬',
    '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗',
    '🤔', '🤭', '🤫', '🤥', '😶', '😐', '😑', '😬', '🙄', '😯',
    '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '🤐',
    '🥴', '🤢', '🤮', '🤧', '😷', '🤒', '🤕', '🤑', '🤠', '😈',
    '👋', '🤚', '🖐', '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞',
    '👍', '👎', '👊', '✊', '🤛', '🤜', '🤙', '🫱', '🤟', '👏',
    '🙌', '👐', '🤲', '🤝', '🙏', '💪', '❤️', '🧡', '💛', '💚',
    '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓',
    '💗', '💖', '💘', '💝', '💟', '☮️', '✝️', '☪️', '🕉', '☸️',
    '🔯', '🕎', '💌', '🔔', '🎉', '🎊', '🎈', '🎂', '🎁', '✨'
];

// Avatar List - Using images from assets folder
const AVATARS = [
    { id: 1,  name: 'avatar1',  image: '/assets/avatars/avatar1.png',  color: '#6366f1' },
    { id: 2,  name: 'avatar2',  image: '/assets/avatars/avatar2.png',  color: '#8b5cf6' },
    { id: 3,  name: 'avatar3',  image: '/assets/avatars/avatar3.png',  color: '#10b981' },
    { id: 4,  name: 'avatar4',  image: '/assets/avatars/avatar4.png',  color: '#f59e0b' },
    { id: 5,  name: 'avatar5',  image: '/assets/avatars/avatar5.png',  color: '#ef4444' },
    { id: 6,  name: 'avatar6',  image: '/assets/avatars/avatar6.png',  color: '#ec4899' },
    { id: 7,  name: 'avatar7',  image: '/assets/avatars/avatar7.png',  color: '#06b6d4' },
    { id: 8,  name: 'avatar8',  image: '/assets/avatars/avatar8.png',  color: '#14b8a6' },
    { id: 9,  name: 'avatar9',  image: '/assets/avatars/avatar9.png',  color: '#f97316' },
    { id: 10, name: 'avatar10', image: '/assets/avatars/avatar10.png', color: '#8b5cf6' },
    { id: 11, name: 'avatar11', image: '/assets/avatars/avatar11.png', color: '#3b82f6' },
    { id: 12, name: 'avatar12', image: '/assets/avatars/avatar12.png', color: '#6b7280' },
    { id: 13, name: 'avatar13', image: '/assets/avatars/avatar13.png', color: '#7c3aed' },
    { id: 14, name: 'avatar14', image: '/assets/avatars/avatar14.png', color: '#10b981' },
    { id: 15, name: 'avatar15', image: '/assets/avatars/avatar15.png', color: '#b91c1c' },
    { id: 16, name: 'avatar16', image: '/assets/avatars/avatar16.png', color: '#15803d' },
    { id: 17, name: 'avatar17', image: '/assets/avatars/avatar17.png', color: '#b45309' },
    { id: 18, name: 'avatar18', image: '/assets/avatars/avatar18.png', color: '#f59e0b' },
    { id: 19, name: 'avatar19', image: '/assets/avatars/avatar19.png', color: '#dc2626' },
    { id: 20, name: 'avatar20', image: '/assets/avatars/avatar20.png', color: '#1f2937' }
];

// ─── THEMES ───────────────────────────────────────────────────────────────────
const THEMES = [
    { id: 'default',   label: 'GloomChat',       emoji: '👻', color: '#6366f1', particleType: 'stars' },
    { id: 'midnight',  label: 'Midnight Lounge',  emoji: '🌙', color: '#818cf8', particleType: 'stars' },
    { id: 'cherry',    label: 'Cherry Blossom',   emoji: '🌸', color: '#f472b6', particleType: 'petals' },
    { id: 'ember',     label: 'Ember Room',       emoji: '🔥', color: '#f97316', particleType: 'embers' },
    { id: 'ocean',     label: 'Deep Ocean',       emoji: '🌊', color: '#22d3ee', particleType: 'bubbles' },
    { id: 'library',   label: 'Library Mode',     emoji: '📚', color: '#92400e', particleType: 'dust' },
    { id: 'terminal',  label: 'Terminal/Hacker',  emoji: '💻', color: '#22c55e', particleType: 'matrix' },
    { id: 'zen',       label: 'Zen Garden',       emoji: '☁️', color: '#9ca3af', particleType: 'dust' },
    { id: 'arcade',    label: 'Retro Arcade',     emoji: '🎮', color: '#f0f',    particleType: 'pixels' },
    { id: 'party',     label: 'Party Mode',       emoji: '🎉', color: '#a855f7', particleType: 'confetti' },
    { id: 'synthwave', label: 'Synthwave',        emoji: '🌈', color: '#f72585', particleType: 'stars' },
    { id: 'winter',    label: 'Winter Cabin',     emoji: '❄️', color: '#93c5fd', particleType: 'snow' },
    { id: 'spooky',    label: 'Spooky',           emoji: '🎃', color: '#f97316', particleType: 'ghosts' },
    { id: 'forest',    label: 'Forest Retreat',   emoji: '🌿', color: '#22c55e', particleType: 'leaves' },
];

let currentTheme = localStorage.getItem('gloomTheme') || 'default';

// ─── PARTICLE ENGINE ─────────────────────────────────────────────────────────
let particleCanvas = null;
let particleCtx = null;
let particles = [];
let particleRAF = null;
let currentParticleType = 'none';

function initParticleCanvas() {
    if (particleCanvas) return;
    particleCanvas = document.createElement('canvas');
    particleCanvas.id = 'themeCanvas';
    document.body.insertBefore(particleCanvas, document.body.firstChild);
    particleCtx = particleCanvas.getContext('2d');
    resizeParticleCanvas();
    window.addEventListener('resize', resizeParticleCanvas);
}

function resizeParticleCanvas() {
    if (!particleCanvas) return;
    particleCanvas.width = window.innerWidth;
    particleCanvas.height = window.innerHeight;
}

function stopParticles() {
    if (particleRAF) {
        cancelAnimationFrame(particleRAF);
        particleRAF = null;
    }
    particles = [];
    if (particleCtx && particleCanvas) {
        particleCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
    }
    currentParticleType = 'none';
}

function startParticles(type) {
    stopParticles();
    if (type === 'none' || !type) return;
    currentParticleType = type;
    initParticleCanvas();
    spawnParticles(type);
    animateParticles();
}

function spawnParticles(type) {
    const count = getParticleCount(type);
    for (let i = 0; i < count; i++) {
        particles.push(createParticle(type, true));
    }
}

function getParticleCount(type) {
    const counts = {
        stars: 80, petals: 30, embers: 50, bubbles: 35,
        dust: 40, matrix: 60, pixels: 50, confetti: 60,
        snow: 70, ghosts: 12, leaves: 25
    };
    return counts[type] || 40;
}

function randomBetween(a, b) { return a + Math.random() * (b - a); }

function createParticle(type, randomY = false) {
    const W = particleCanvas.width;
    const H = particleCanvas.height;
    const base = {
        x: Math.random() * W,
        y: randomY ? Math.random() * H : -20,
        opacity: randomBetween(0.3, 1),
        life: 1,
    };

    switch (type) {
        case 'stars':
            return { ...base, size: randomBetween(1, 3), vx: 0, vy: randomBetween(0.1, 0.4), twinkle: Math.random() * Math.PI * 2, color: '#ffffff' };
        case 'petals':
            return { ...base, size: randomBetween(6, 14), vx: randomBetween(-0.5, 0.5), vy: randomBetween(0.5, 1.5), rotation: Math.random() * Math.PI * 2, rotSpeed: randomBetween(-0.03, 0.03), color: `hsl(${randomBetween(320, 360)},80%,${randomBetween(70, 90)}%)`, sway: Math.random() * Math.PI * 2, swaySpeed: randomBetween(0.02, 0.05) };
        case 'embers':
            return { ...base, y: randomY ? Math.random() * H : H + 10, size: randomBetween(2, 5), vx: randomBetween(-0.6, 0.6), vy: randomBetween(-1.5, -0.5), color: `hsl(${randomBetween(15, 40)},100%,${randomBetween(50, 80)}%)`, flicker: Math.random() * Math.PI * 2 };
        case 'bubbles':
            return { ...base, y: randomY ? Math.random() * H : H + 20, size: randomBetween(4, 18), vx: randomBetween(-0.2, 0.2), vy: randomBetween(-0.8, -0.3), color: 'rgba(34,211,238,0.3)', wobble: Math.random() * Math.PI * 2 };
        case 'dust':
            return { ...base, size: randomBetween(1, 3), vx: randomBetween(-0.2, 0.2), vy: randomBetween(0.1, 0.3), opacity: randomBetween(0.1, 0.4), color: '#d97706' };
        case 'matrix':
            return { x: Math.floor(Math.random() * Math.floor(W / 14)) * 14, y: randomY ? Math.random() * H : -20, char: getMatrixChar(), vy: randomBetween(1.5, 4), color: '#22c55e', opacity: randomBetween(0.6, 1), size: 14 };
        case 'pixels':
            return { ...base, size: randomBetween(4, 10), vx: randomBetween(-0.5, 0.5), vy: randomBetween(0.5, 2), color: `hsl(${Math.random() * 360},100%,50%)`, blink: Math.random() * Math.PI * 2 };
        case 'confetti':
            return { ...base, width: randomBetween(6, 12), height: randomBetween(3, 7), vx: randomBetween(-1, 1), vy: randomBetween(1, 3), rotation: Math.random() * Math.PI * 2, rotSpeed: randomBetween(-0.08, 0.08), color: `hsl(${Math.random() * 360},90%,60%)` };
        case 'snow':
            return { ...base, size: randomBetween(2, 6), vx: randomBetween(-0.3, 0.3), vy: randomBetween(0.4, 1.2), sway: Math.random() * Math.PI * 2, swaySpeed: randomBetween(0.01, 0.03), color: 'rgba(255,255,255,0.8)' };
        case 'ghosts':
            return { ...base, y: randomY ? Math.random() * H : H + 50, size: randomBetween(20, 40), vx: randomBetween(-0.3, 0.3), vy: randomBetween(-0.6, -0.2), bobOffset: Math.random() * Math.PI * 2, bobSpeed: randomBetween(0.02, 0.04), opacity: randomBetween(0.1, 0.3) };
        case 'leaves':
            return { ...base, size: randomBetween(8, 16), vx: randomBetween(-0.8, 0.8), vy: randomBetween(0.5, 1.5), rotation: Math.random() * Math.PI * 2, rotSpeed: randomBetween(-0.04, 0.04), color: `hsl(${randomBetween(90, 140)},60%,${randomBetween(30, 55)}%)`, sway: Math.random() * Math.PI * 2, swaySpeed: randomBetween(0.02, 0.04) };
        default:
            return { ...base, size: 3, vx: 0, vy: 0.3, color: '#fff' };
    }
}

function getMatrixChar() {
    const chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモ0123456789ABCDEF';
    return chars[Math.floor(Math.random() * chars.length)];
}

function animateParticles() {
    if (!particleCtx || !particleCanvas) return;
    const W = particleCanvas.width;
    const H = particleCanvas.height;
    particleCtx.clearRect(0, 0, W, H);

    const type = currentParticleType;

    particles.forEach((p, idx) => {
        drawParticle(p, type);
        updateParticle(p, type, W, H);

        // Recycle off-screen particles
        if (p.y > H + 60 || p.y < -60 || p.x < -60 || p.x > W + 60) {
            particles[idx] = createParticle(type, false);
        }
    });

    particleRAF = requestAnimationFrame(animateParticles);
}

function drawParticle(p, type) {
    const ctx = particleCtx;
    ctx.save();
    ctx.globalAlpha = p.opacity;

    switch (type) {
        case 'stars': {
            const twinkle = 0.5 + 0.5 * Math.sin(p.twinkle);
            ctx.fillStyle = p.color;
            ctx.shadowBlur = 6 * twinkle;
            ctx.shadowColor = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * twinkle, 0, Math.PI * 2);
            ctx.fill();
            break;
        }
        case 'petals': {
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size, p.size / 2, 0, 0, Math.PI * 2);
            ctx.fill();
            break;
        }
        case 'embers': {
            const flicker = 0.6 + 0.4 * Math.sin(p.flicker);
            ctx.fillStyle = p.color;
            ctx.shadowBlur = 8;
            ctx.shadowColor = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * flicker, 0, Math.PI * 2);
            ctx.fill();
            break;
        }
        case 'bubbles': {
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = 'rgba(34,211,238,0.05)';
            ctx.fill();
            break;
        }
        case 'dust': {
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            break;
        }
        case 'matrix': {
            ctx.fillStyle = p.color;
            ctx.font = `${p.size}px 'Courier New', monospace`;
            ctx.shadowBlur = 4;
            ctx.shadowColor = p.color;
            ctx.fillText(p.char, p.x, p.y);
            break;
        }
        case 'pixels': {
            const blink = 0.5 + 0.5 * Math.sin(p.blink);
            ctx.fillStyle = p.color;
            ctx.shadowBlur = 6 * blink;
            ctx.shadowColor = p.color;
            ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
            break;
        }
        case 'confetti': {
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
            break;
        }
        case 'snow': {
            ctx.fillStyle = p.color;
            ctx.shadowBlur = 4;
            ctx.shadowColor = '#ffffff';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            break;
        }
        case 'ghosts': {
            ctx.translate(p.x, p.y + Math.sin(p.bobOffset) * 8);
            ctx.fillStyle = `rgba(255,183,77,${p.opacity})`;
            ctx.font = `${p.size}px serif`;
            ctx.textAlign = 'center';
            ctx.fillText('👻', 0, 0);
            break;
        }
        case 'leaves': {
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size, p.size / 3, 0, 0, Math.PI * 2);
            ctx.fill();
            break;
        }
    }
    ctx.restore();
}

function updateParticle(p, type, W, H) {
    switch (type) {
        case 'stars':
            p.y += p.vy;
            p.twinkle += 0.05;
            break;
        case 'petals':
            p.sway += p.swaySpeed;
            p.x += p.vx + Math.sin(p.sway) * 0.4;
            p.y += p.vy;
            p.rotation += p.rotSpeed;
            break;
        case 'embers':
            p.x += p.vx + randomBetween(-0.2, 0.2);
            p.y += p.vy;
            p.flicker += 0.1;
            p.opacity = Math.max(0, p.opacity - 0.002);
            if (p.opacity <= 0) { p.y = H + 5; }
            break;
        case 'bubbles':
            p.wobble += 0.03;
            p.x += p.vx + Math.sin(p.wobble) * 0.3;
            p.y += p.vy;
            break;
        case 'dust':
            p.x += p.vx;
            p.y += p.vy;
            break;
        case 'matrix':
            p.y += p.vy;
            if (Math.random() < 0.05) p.char = getMatrixChar();
            break;
        case 'pixels':
            p.x += p.vx;
            p.y += p.vy;
            p.blink += 0.08;
            break;
        case 'confetti':
            p.x += p.vx;
            p.y += p.vy;
            p.rotation += p.rotSpeed;
            p.vy += 0.02; // slight gravity
            break;
        case 'snow':
            p.sway += p.swaySpeed;
            p.x += p.vx + Math.sin(p.sway) * 0.3;
            p.y += p.vy;
            break;
        case 'ghosts':
            p.x += p.vx;
            p.y += p.vy;
            p.bobOffset += p.bobSpeed;
            break;
        case 'leaves':
            p.sway += p.swaySpeed;
            p.x += p.vx + Math.sin(p.sway) * 0.5;
            p.y += p.vy;
            p.rotation += p.rotSpeed;
            break;
    }
}

// ─── APPLY THEME ──────────────────────────────────────────────────────────────
function applyTheme(themeId, save = true) {
    // Remove all theme classes
    THEMES.forEach(t => document.body.classList.remove(`theme-${t.id}`));

    if (themeId !== 'default') {
        document.body.classList.add(`theme-${themeId}`);
    }

    currentTheme = themeId;
    if (save) localStorage.setItem('gloomTheme', themeId);

    // Start particles for this theme
    const theme = THEMES.find(t => t.id === themeId);
    if (theme) startParticles(theme.particleType);

    // Update active button in panel
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.themeId === themeId);
    });
}

// ─── BUILD THEME PANEL ────────────────────────────────────────────────────────
function buildThemePanel() {
    // Panel (created first so tab click can reference it)
    const panel = document.createElement('div');
    panel.className = 'theme-panel';
    panel.setAttribute('aria-label', 'Theme selector');

    const title = document.createElement('h3');
    title.textContent = '🎨 Choose Your Mood';
    panel.appendChild(title);

    const grid = document.createElement('div');
    grid.className = 'theme-grid';

    THEMES.forEach(theme => {
        const btn = document.createElement('button');
        btn.className = `theme-btn${currentTheme === theme.id ? ' active' : ''}`;
        btn.dataset.themeId = theme.id;
        btn.setAttribute('aria-label', `Apply ${theme.label} theme`);

        const preview = document.createElement('span');
        preview.className = 'theme-preview';
        preview.style.background = theme.color;

        const label = document.createElement('span');
        label.textContent = `${theme.emoji} ${theme.label}`;

        btn.appendChild(preview);
        btn.appendChild(label);

        btn.addEventListener('click', () => {
            applyTheme(theme.id);
        });

        grid.appendChild(btn);
    });

    panel.appendChild(grid);

    // Tab button — placed inside footer anchor
    const tab = document.createElement('button');
    tab.className = 'theme-panel-tab';
    tab.innerHTML = '<i class="fas fa-ghost"></i> Moods';
    tab.setAttribute('aria-label', 'Toggle theme panel');
    tab.setAttribute('aria-expanded', 'false');

    tab.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = panel.classList.toggle('open');
        tab.classList.toggle('active', isOpen);
        tab.setAttribute('aria-expanded', String(isOpen));
    });

    document.body.appendChild(panel);

    // Inject tab into footer anchor if present, else fall back to body
    const anchor = document.getElementById('themeTabAnchor');
    if (anchor) {
        anchor.appendChild(tab);
    } else {
        document.body.appendChild(tab);
    }

    // Close panel on outside click
    document.addEventListener('click', e => {
        if (!panel.contains(e.target) && !tab.contains(e.target)) {
            panel.classList.remove('open');
            tab.classList.remove('active');
            tab.setAttribute('aria-expanded', 'false');
        }
    });
}

// ─── XSS PROTECTION ──────────────────────────────────────────────────────────
function escapeHtml(str) {
    if (typeof str !== 'string') return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// ─── REAL AES ENCRYPTION (CryptoJS) ──────────────────────────────────────────
// We derive a strong key via PBKDF2 so the AES key is never just the 6-char
// room code. A random salt is generated once per session and stored alongside
// the session so rejoins can decrypt historic messages.
let _encryptionSalt = null;

function getOrCreateSalt() {
    // Reuse salt from current session so rejoining users can decrypt
    if (_encryptionSalt) return _encryptionSalt;
    const saved = localStorage.getItem('gloomSalt_' + currentRoom);
    if (saved) { _encryptionSalt = saved; return _encryptionSalt; }
    // Generate a new random 128-bit salt
    const words = CryptoJS.lib.WordArray.random(16);
    _encryptionSalt = words.toString(CryptoJS.enc.Hex);
    localStorage.setItem('gloomSalt_' + currentRoom, _encryptionSalt);
    return _encryptionSalt;
}

function deriveKey(roomCode, salt) {
    return CryptoJS.PBKDF2(roomCode, CryptoJS.enc.Hex.parse(salt), {
        keySize: 256 / 32,
        iterations: 1000
    });
}

function encryptMessage(message) {
    try {
        const salt = getOrCreateSalt();
        const key = deriveKey(currentRoom, salt);
        // Generate a random 128-bit IV per message (required for CBC mode)
        const iv = CryptoJS.lib.WordArray.random(16);
        const cipherText = CryptoJS.AES.encrypt(message, key, {
            iv: iv,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7
        }).toString();
        // Format: salt:ivHex:cipherText
        return salt + ':' + iv.toString(CryptoJS.enc.Hex) + ':' + cipherText;
    } catch (error) {
        console.error('Encryption error:', error);
        throw error;
    }
}

function decryptMessage(encryptedMessage) {
    try {
        // Format: salt:ivHex:cipherText
        const parts = encryptedMessage.split(':');
        if (parts.length < 3) throw new Error('Invalid format');
        const salt = parts[0];
        const ivHex = parts[1];
        const cipherText = parts.slice(2).join(':'); // re-join in case cipherText contains ':'
        const key = deriveKey(currentRoom, salt);
        const iv = CryptoJS.enc.Hex.parse(ivHex);
        const bytes = CryptoJS.AES.decrypt(cipherText, key, {
            iv: iv,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7
        });
        const decrypted = bytes.toString(CryptoJS.enc.Utf8);
        if (!decrypted) throw new Error('Empty decryption result');
        return decrypted;
    } catch (error) {
        console.error('Decryption error:', error);
        return '[Encrypted message — decryption failed]';
    }
}

// ─── INITIALIZE ──────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    initializeAvatars();
    initializeEmojiPicker();
    buildThemePanel();

    // Apply saved theme immediately
    applyTheme(currentTheme, false);

    const savedSession = getSavedSession();
    if (savedSession) {
        autoRejoinRoom(savedSession);
    } else {
        showModeSelection();
    }

    checkServerStatus();
});

// ─── AVATAR PICKER ───────────────────────────────────────────────────────────
function initializeAvatars() {
    initializeAvatarPicker('create');
    initializeAvatarPicker('join');
}

let _avatarOutsideClickBound = false;

function initializeAvatarPicker(formType) {
    const container = document.getElementById(`${formType}AvatarSelector`);
    if (!container) return;

    container.innerHTML = '';

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'avatar-toggle-btn';
    toggleBtn.innerHTML = '<i class="fas fa-smile"></i> Choose Avatar';

    const avatarGridContainer = document.createElement('div');
    avatarGridContainer.className = 'avatar-grid-container';
    avatarGridContainer.style.display = 'none';

    const avatarGrid = document.createElement('div');
    avatarGrid.className = 'avatar-grid';

    AVATARS.forEach((avatar, index) => {
        const avatarOption = document.createElement('div');
        avatarOption.className = `avatar-option ${index === 0 ? 'selected' : ''}`;
        avatarOption.dataset.avatar = avatar.id;
        avatarOption.style.backgroundColor = `${avatar.color}20`;
        avatarOption.style.borderColor = avatar.color;
        avatarOption.setAttribute('role', 'button');
        avatarOption.setAttribute('aria-label', `Select ${avatar.name}`);
        avatarOption.setAttribute('tabindex', '0');

        const avatarImg = document.createElement('img');
        avatarImg.src = avatar.image;
        avatarImg.alt = avatar.name;
        avatarImg.style.width = '50px';
        avatarImg.style.height = '50px';
        avatarImg.style.borderRadius = '50%';
        avatarImg.style.objectFit = 'cover';

        avatarOption.appendChild(avatarImg);
        avatarGrid.appendChild(avatarOption);
    });

    avatarGridContainer.appendChild(avatarGrid);
    container.appendChild(toggleBtn);
    container.appendChild(avatarGridContainer);

    toggleBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();

        const isVisible = avatarGridContainer.style.display === 'block';

        document.querySelectorAll('.avatar-grid-container').forEach(grid => {
            grid.style.display = 'none';
        });
        document.querySelectorAll('.avatar-toggle-btn i').forEach(icon => {
            icon.style.transform = 'rotate(0deg)';
        });

        avatarGridContainer.style.display = isVisible ? 'none' : 'block';

        const icon = this.querySelector('i');
        if (icon) icon.style.transform = isVisible ? 'rotate(0deg)' : 'rotate(90deg)';
    });

    avatarGrid.querySelectorAll('.avatar-option').forEach(option => {
        option.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();

            avatarGrid.querySelectorAll('.avatar-option').forEach(opt => opt.classList.remove('selected'));
            this.classList.add('selected');

            const selectedAvatar = AVATARS.find(a => a.id === parseInt(this.dataset.avatar));
            if (!selectedAvatar) return;

            toggleBtn.innerHTML = '';
            const img = document.createElement('img');
            img.src = selectedAvatar.image;
            img.alt = selectedAvatar.name;
            img.style.cssText = 'width:30px;height:30px;border-radius:50%;object-fit:cover;margin-right:10px;';
            const span = document.createElement('span');
            span.textContent = 'Choose Avatar';
            toggleBtn.appendChild(img);
            toggleBtn.appendChild(span);
        });

        option.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
    });

    if (!_avatarOutsideClickBound) {
        _avatarOutsideClickBound = true;
        document.addEventListener('click', function (e) {
            if (!e.target.closest('.avatar-selector')) {
                document.querySelectorAll('.avatar-grid-container').forEach(grid => {
                    grid.style.display = 'none';
                });
                document.querySelectorAll('.avatar-toggle-btn i').forEach(icon => {
                    icon.style.transform = 'rotate(0deg)';
                });
            }
        });
    }
}

function getSelectedAvatar(selectorId) {
    const selector = document.getElementById(selectorId);
    const selected = selector ? selector.querySelector('.avatar-option.selected') : null;
    if (selected) {
        const avatarId = parseInt(selected.dataset.avatar);
        return AVATARS.find(a => a.id === avatarId) || AVATARS[0];
    }
    return AVATARS[0];
}

// ─── EMOJI PICKER ────────────────────────────────────────────────────────────
function initializeEmojiPicker() {
    if (document.getElementById('emojiPicker')) return;

    const pickerContainer = document.createElement('div');
    pickerContainer.id = 'emojiPicker';
    pickerContainer.className = 'emoji-picker';
    pickerContainer.setAttribute('role', 'dialog');
    pickerContainer.setAttribute('aria-label', 'Emoji picker');

    const header = document.createElement('div');
    header.className = 'emoji-picker-header';

    const title = document.createElement('span');
    title.textContent = 'Emojis';

    const closeBtn = document.createElement('button');
    closeBtn.className = 'emoji-close-btn';
    closeBtn.setAttribute('aria-label', 'Close emoji picker');
    closeBtn.innerHTML = '<i class="fas fa-times"></i>';
    closeBtn.addEventListener('click', toggleEmojiPicker);

    header.appendChild(title);
    header.appendChild(closeBtn);

    const grid = document.createElement('div');
    grid.className = 'emoji-grid';

    EMOJIS.forEach(emoji => {
        const btn = document.createElement('button');
        btn.className = 'emoji-btn';
        btn.type = 'button';
        btn.textContent = emoji;
        btn.setAttribute('aria-label', `Insert ${emoji}`);
        btn.addEventListener('click', () => insertEmoji(emoji));
        grid.appendChild(btn);
    });

    pickerContainer.appendChild(header);
    pickerContainer.appendChild(grid);
    document.body.appendChild(pickerContainer);
}

function toggleEmojiPicker() {
    const picker = document.getElementById('emojiPicker');
    if (!picker) return;
    picker.classList.toggle('active');
    if (picker.classList.contains('active')) {
        currentMessageInput = document.getElementById('messageInput');
    }
}

function insertEmoji(emoji) {
    if (!currentMessageInput) return;
    const start = currentMessageInput.selectionStart;
    const end = currentMessageInput.selectionEnd;
    const text = currentMessageInput.value;
    currentMessageInput.value = text.substring(0, start) + emoji + text.substring(end);
    currentMessageInput.selectionStart = currentMessageInput.selectionEnd = start + emoji.length;
    currentMessageInput.focus();
    currentMessageInput.dispatchEvent(new Event('input', { bubbles: true }));
}

function addEmojiButton() {
    if (document.querySelector('.btn-emoji')) return;
    const messageForm = document.querySelector('.message-form');
    if (!messageForm) return;
    const emojiBtn = document.createElement('button');
    emojiBtn.type = 'button';
    emojiBtn.className = 'btn btn-emoji';
    emojiBtn.setAttribute('aria-label', 'Open emoji picker');
    emojiBtn.innerHTML = '<i class="fas fa-smile"></i>';
    emojiBtn.addEventListener('click', toggleEmojiPicker);
    messageForm.insertBefore(emojiBtn, messageForm.firstChild);
}

// ─── SESSION MANAGEMENT ───────────────────────────────────────────────────────
function saveSession(roomCode, username, avatar, isSecure) {
    const session = { roomCode, username, avatar, isSecure, timestamp: Date.now() };
    localStorage.setItem('chatSession', JSON.stringify(session));
}

function getSavedSession() {
    try {
        const raw = localStorage.getItem('chatSession');
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (Date.now() - parsed.timestamp < 60 * 60 * 1000) return parsed;
    } catch (_) { /* malformed data */ }
    return null;
}

function clearSession() {
    if (currentRoom) localStorage.removeItem('gloomSalt_' + currentRoom);
    _encryptionSalt = null;
    localStorage.removeItem('chatSession');
    sessionStorage.removeItem('chatMessages');
    currentRoom = null;
    currentUsername = null;
    currentUserAvatar = null;
    isSecureMode = false;
    roomUsers = [];
    messageStore.clear();
}

function saveMessages(roomCode, messages) {
    const key = `messages_${roomCode}`;
    sessionStorage.setItem(key, JSON.stringify({ messages: messages.slice(-100), timestamp: Date.now() }));
}

function getSavedMessages(roomCode) {
    try {
        const raw = sessionStorage.getItem(`messages_${roomCode}`);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (Date.now() - parsed.timestamp < 60 * 60 * 1000) return parsed.messages;
    } catch (_) { /* malformed */ }
    return [];
}

// ─── AUTO-REJOIN ──────────────────────────────────────────────────────────────
async function autoRejoinRoom(session) {
    try {
        const response = await fetch(`${SERVER_URL}/api/rooms/${session.roomCode}/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({ username: session.username })
        });
        const data = await response.json();

        if (response.ok) {
            currentUsername = session.username;
            currentUserAvatar = session.avatar;
            isSecureMode = session.isSecure;
            const savedMessages = getSavedMessages(session.roomCode);
            connectToSocket(session.roomCode, session.username, session.avatar, session.isSecure, savedMessages);
        } else {
            currentUsername = null;
            currentUserAvatar = null;
            isSecureMode = false;
            clearSession();
            showModeSelection();
            showNotification('Your previous session has expired', 'info');
        }
    } catch (error) {
        console.error('Auto-rejoin error:', error);
        currentUsername = null;
        currentUserAvatar = null;
        isSecureMode = false;
        clearSession();
        showModeSelection();
    }
}

// ─── SERVER STATUS ────────────────────────────────────────────────────────────
async function checkServerStatus() {
    try {
        const response = await fetch(`${SERVER_URL}/api/health`);
        updateConnectionStatus(response.ok, response.ok ? 'Connected to server' : 'Server error');
    } catch (error) {
        updateConnectionStatus(false, 'Cannot connect to server');
        console.error('Server check failed:', error);
    }
}

let connectionStatusTimeout = null;

function updateConnectionStatus(connected, message) {
    const icon = connectionStatus.querySelector('i');
    const text = connectionStatus.querySelector('span');
    connectionStatus.className = `connection-status ${connected ? 'connected' : 'disconnected'}`;
    icon.className = 'fas fa-circle';
    icon.style.color = connected ? 'var(--success)' : 'var(--danger)';
    text.textContent = message;

    // Auto-hide after 3 seconds (same duration as other notifications)
    if (connectionStatusTimeout) clearTimeout(connectionStatusTimeout);
    connectionStatus.classList.remove('hidden');
    connectionStatusTimeout = setTimeout(() => {
        connectionStatus.classList.add('hidden');
    }, 3000);
}

// ─── EVENT LISTENERS ──────────────────────────────────────────────────────────
function setupEventListeners() {
    createRoomBtn.addEventListener('click', () => {
        hideModeSelection();
        createRoomForm.classList.add('active');
    });

    joinRoomBtn.addEventListener('click', () => {
        hideModeSelection();
        joinRoomForm.classList.add('active');
    });

    document.querySelector('.capacity-selector').addEventListener('click', function (e) {
        const option = e.target.closest('.capacity-option');
        if (!option) return;
        document.querySelectorAll('.capacity-option').forEach(o => o.classList.remove('selected'));
        option.classList.add('selected');
    });

    document.getElementById('createForm').addEventListener('submit', createRoom);
    document.getElementById('joinForm').addEventListener('submit', joinRoom);
    document.getElementById('messageForm').addEventListener('submit', sendMessage);
    document.getElementById('messageInput').addEventListener('input', onTyping);

    ['createUsername', 'joinUsername', 'roomCode'].forEach(id => {
        document.getElementById(id).addEventListener('focus', function () { this.select(); });
    });

    document.addEventListener('click', (e) => {
        const picker = document.getElementById('emojiPicker');
        const emojiBtn = document.querySelector('.btn-emoji');
        if (picker && picker.classList.contains('active')) {
            if (!picker.contains(e.target) && !emojiBtn?.contains(e.target)) {
                picker.classList.remove('active');
            }
        }
    });

    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
            e.preventDefault();
            toggleEmojiPicker();
        }
        if (e.key === 'Escape') {
            const picker = document.getElementById('emojiPicker');
            if (picker) picker.classList.remove('active');
            document.querySelectorAll('.avatar-grid-container').forEach(g => g.style.display = 'none');
        }
    });

    // Sidebar toggle is handled by the inline script in index.html
    // (which also manages the overlay), so no listener is added here.
}

// ─── NAVIGATION HELPERS ───────────────────────────────────────────────────────
function showModeSelection() {
    document.querySelector('.hero').style.display = 'block';
    createRoomForm.classList.remove('active');
    joinRoomForm.classList.remove('active');
    chatRoom.classList.remove('active');
    createRoomBtn.parentElement.style.display = 'grid';
    createRoomBtn.parentElement.classList.add('fade-in');
    updateConnectionStatus(false, 'Not connected');

    // Show footer again when back on main screen
    const footer = document.getElementById('siteFooter');
    if (footer) footer.style.display = '';

    if (socket) {
        socket.disconnect();
        socket = null;
    }
}

function hideModeSelection() {
    createRoomBtn.parentElement.style.display = 'none';
}

function hideHeroSection() {
    document.querySelector('.hero').style.display = 'none';
}

// ─── CREATE ROOM ──────────────────────────────────────────────────────────────
async function createRoom(e) {
    e.preventDefault();

    const username = document.getElementById('createUsername').value.trim();
    const capacity = document.querySelector('.capacity-option.selected').dataset.capacity;
    const isSecure = document.getElementById('secureMode').checked;
    const selectedAvatar = getSelectedAvatar('createAvatarSelector');

    if (!username) return showNotification('Please enter your name', 'error');
    if (username.length > 20) return showNotification('Name must be less than 20 characters', 'error');

    const createBtn = document.getElementById('createBtn');
    const originalText = createBtn.innerHTML;
    createBtn.innerHTML = '<span class="spinner"></span> Creating...';
    createBtn.disabled = true;

    try {
        const response = await fetch(`${SERVER_URL}/api/rooms/create`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({ capacity: parseInt(capacity), isSecure })
        });
        const data = await response.json();

        if (response.ok) {
            currentUsername = username;
            currentUserAvatar = selectedAvatar;
            isSecureMode = isSecure;
            saveSession(data.code, username, selectedAvatar, isSecure);
            connectToSocket(data.code, username, selectedAvatar, isSecure, []);
        } else {
            showNotification(data.error || 'Failed to create room', 'error');
        }
    } catch (error) {
        console.error('Create room error:', error);
        showNotification('Connection error. Please check if server is running.', 'error');
    } finally {
        createBtn.innerHTML = originalText;
        createBtn.disabled = false;
    }
}

// ─── JOIN ROOM ────────────────────────────────────────────────────────────────
async function joinRoom(e) {
    e.preventDefault();

    const username = document.getElementById('joinUsername').value.trim();
    const code = document.getElementById('roomCode').value.trim().toUpperCase();
    const selectedAvatar = getSelectedAvatar('joinAvatarSelector');

    if (!username) return showNotification('Please enter your name', 'error');
    if (!code || code.length !== 6) return showNotification('Please enter a valid 6-character room code', 'error');
    if (username.length > 20) return showNotification('Name must be less than 20 characters', 'error');

    const joinBtn = document.getElementById('joinBtn');
    const originalText = joinBtn.innerHTML;
    joinBtn.innerHTML = '<span class="spinner"></span> Joining...';
    joinBtn.disabled = true;

    try {
        const response = await fetch(`${SERVER_URL}/api/rooms/${code}/join`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({ username })
        });
        const data = await response.json();

        if (response.ok) {
            currentUsername = username;
            currentUserAvatar = selectedAvatar;
            isSecureMode = data.isSecure;
            saveSession(code, username, selectedAvatar, data.isSecure);
            connectToSocket(code, username, selectedAvatar, data.isSecure, []);
        } else {
            showNotification(data.error || 'Failed to join room', 'error');
        }
    } catch (error) {
        console.error('Join room error:', error);
        showNotification('Connection error. Please check if server is running.', 'error');
    } finally {
        joinBtn.innerHTML = originalText;
        joinBtn.disabled = false;
    }
}

// ─── SOCKET CONNECTION ────────────────────────────────────────────────────────
function connectToSocket(roomCode, username, avatar, secure, savedMessages = []) {
    socket = io(SERVER_URL, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000
    });

    socket.on('connect', () => {
        console.log('Socket connected:', socket.id);
        updateConnectionStatus(true, `Connected to room ${roomCode}`);
        socket.emit('join-room', { code: roomCode, username, avatar });
    });

    socket.on('connect_error', (error) => {
        console.error('Connection error:', error);
        updateConnectionStatus(false, 'Connection failed');
        showNotification('Failed to connect to chat server', 'error');
    });

    socket.on('room-joined', (data) => {
        currentRoom = roomCode;
        roomUsers = data.users;

        hideHeroSection();
        createRoomForm.classList.remove('active');
        joinRoomForm.classList.remove('active');
        chatRoom.classList.add('active');

        // Hide footer while in chat room
        const footer = document.getElementById('siteFooter');
        if (footer) footer.style.display = 'none';

        document.getElementById('currentRoomCode').textContent = escapeHtml(roomCode);
        document.getElementById('onlineCount').textContent = data.users.length;

        if (secure) {
            document.getElementById('secureBadge').style.display = 'flex';
        }

        updateUsersList(data.users);
        addEmojiButton();

        const chatBody = document.getElementById('chatBody');
        chatBody.innerHTML = '';
        messageStore.clear();

        if (savedMessages && savedMessages.length > 0) {
            savedMessages.forEach(msg => addMessageToChat(msg, msg.userId === socket.id));
        }

        if (data.messages && data.messages.length > 0) {
            data.messages.forEach(msg => {
                if (!messageStore.has(msg.id)) {
                    addMessageToChat(msg, msg.userId === socket.id);
                }
            });
        }

        if (!savedMessages.length && !data.messages.length) {
            addMessageToChat({
                id: 'welcome-' + Date.now(),
                username: 'Gloom',
                avatar: { image: '/assets/avatars/gloom.png', color: '#6b7280' },
                message: `Welcome ${currentUsername} to room ${roomCode}! Type a message to start chatting.`,
                timestamp: Date.now(),
                isSystem: true
            }, false);
        }

        showNotification(`Joined room ${roomCode} successfully!`, 'success');
        setTimeout(() => document.getElementById('messageInput').focus(), 100);
    });

    socket.on('join-error', (data) => {
        showNotification(data.message, 'error');
        clearSession();
        showModeSelection();
    });

    socket.on('new-message', (message) => {
        addMessageToChat(message, message.userId === socket.id);
        persistMessages();
    });

    socket.on('user-joined', (data) => {
        roomUsers = data.users;
        updateUsersList(roomUsers);
        document.getElementById('onlineCount').textContent = roomUsers.length;
        addMessageToChat({
            id: 'join-' + Date.now() + Math.random(),
            username: 'Gloom',
            avatar: { image: '/assets/avatars/gloom.png', color: '#6b7280' },
            message: `${data.username} joined the room`,
            timestamp: data.timestamp,
            isSystem: true
        }, false);
    });

    socket.on('user-left', (data) => {
        roomUsers = data.users;
        updateUsersList(roomUsers);
        document.getElementById('onlineCount').textContent = roomUsers.length;
        addMessageToChat({
            id: 'leave-' + Date.now() + Math.random(),
            username: 'Gloom',
            avatar: { image: '/assets/avatars/gloom.png', color: '#6b7280' },
            message: `${data.username} left the room`,
            timestamp: data.timestamp,
            isSystem: true
        }, false);
    });

    socket.on('user-typing', (data) => {
        const typingIndicator = document.getElementById('typingIndicator');
        if (data.isTyping && data.username !== currentUsername) {
            typingIndicator.textContent = `${data.username} is typing...`;
            typingIndicator.classList.add('active');
        } else {
            typingIndicator.classList.remove('active');
        }
    });

    socket.on('disconnect', (reason) => {
        updateConnectionStatus(false, 'Disconnected from server');
        if (reason === 'io server disconnect') {
            showNotification('You were disconnected by the server', 'error');
        } else {
            showNotification('Connection lost. Attempting to reconnect...', 'error');
        }
    });

    socket.on('reconnect_failed', () => {
        updateConnectionStatus(false, 'Reconnection failed');
        showNotification('Could not reconnect. Please refresh the page.', 'error');
    });

    socket.on('reconnect', () => {
        updateConnectionStatus(true, 'Reconnected');
        showNotification('Reconnected to server', 'success');
        if (currentRoom && currentUsername && currentUserAvatar) {
            socket.emit('join-room', {
                code: currentRoom,
                username: currentUsername,
                avatar: currentUserAvatar
            });
        }
    });

    socket.on('error', (error) => {
        console.error('Socket error:', error);
        showNotification('Socket error occurred', 'error');
    });
}

// ─── SEND MESSAGE ─────────────────────────────────────────────────────────────
function sendMessage(e) {
    e.preventDefault();

    const input = document.getElementById('messageInput');
    const message = input.value.trim();

    if (!message || !currentRoom || !socket) return;

    if (message.length > MAX_MESSAGE_LENGTH) {
        showNotification(`Message too long (max ${MAX_MESSAGE_LENGTH} characters)`, 'error');
        return;
    }

    let finalMessage = message;
    let isEncrypted = false;

    if (isSecureMode) {
        try {
            finalMessage = encryptMessage(message);
            isEncrypted = true;
        } catch (error) {
            console.error('Encryption error:', error);
            showNotification('Failed to encrypt message', 'error');
            return;
        }
    }

    socket.emit('send-message', { code: currentRoom, message: finalMessage, isEncrypted });

    input.value = '';
    input.focus();

    if (socket) socket.emit('typing', { code: currentRoom, isTyping: false });

    const picker = document.getElementById('emojiPicker');
    if (picker) picker.classList.remove('active');
}

// ─── TYPING INDICATOR ─────────────────────────────────────────────────────────
function onTyping() {
    if (!currentRoom || !socket) return;
    clearTimeout(typingTimeout);
    socket.emit('typing', { code: currentRoom, isTyping: true });
    typingTimeout = setTimeout(() => {
        if (socket) socket.emit('typing', { code: currentRoom, isTyping: false });
    }, 1000);
}

// ─── RENDER MESSAGE ───────────────────────────────────────────────────────────
function addMessageToChat(message, isSentByMe) {
    const chatBody = document.getElementById('chatBody');
    const msgId = message.id || `msg-${Date.now()}-${Math.random()}`;

    messageStore.set(msgId, { ...message });

    const messageElement = document.createElement('div');
    messageElement.className = `message ${isSentByMe ? 'sent' : 'received'}`;
    messageElement.dataset.messageId = msgId;

    let messageContent = message.message;
    const isEncrypted = message.isEncrypted;
    if (isEncrypted) {
        messageContent = decryptMessage(message.message);
    }

    const safeContent = escapeHtml(messageContent).replace(/\n/g, '<br>');

    const time = new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const avatar = message.avatar || { image: '/assets/avatars/default.png', color: '#6366f1' };
    const safeAvatarColor = escapeHtml(avatar.color || '#6366f1');
    const safeAvatarImage = escapeHtml(avatar.image || '');
    const safeUsername = escapeHtml(message.username || 'Unknown');
    const safeTime = escapeHtml(time);

    const avatarEl = document.createElement('div');
    avatarEl.className = 'message-avatar';
    avatarEl.style.border = `2px solid ${safeAvatarColor}`;

    if (safeAvatarImage) {
        const img = document.createElement('img');
        img.src = safeAvatarImage;
        img.alt = 'avatar';
        img.style.cssText = 'width:40px;height:40px;border-radius:50%;object-fit:cover;';
        avatarEl.appendChild(img);
    } else {
        avatarEl.textContent = '👤';
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'message-content-wrapper';

    const header = document.createElement('div');
    header.className = 'message-header';

    const senderSpan = document.createElement('span');
    senderSpan.className = 'message-sender';
    senderSpan.textContent = safeUsername;

    const timeSpan = document.createElement('span');
    timeSpan.className = 'message-time';
    timeSpan.textContent = safeTime;

    header.appendChild(senderSpan);
    header.appendChild(timeSpan);

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.innerHTML = safeContent;

    wrapper.appendChild(header);
    wrapper.appendChild(contentDiv);

    if (isEncrypted) {
        const badge = document.createElement('div');
        badge.className = 'encrypted-badge';
        badge.innerHTML = '<i class="fas fa-lock"></i> Encrypted';
        wrapper.appendChild(badge);
    }

    messageElement.appendChild(avatarEl);
    messageElement.appendChild(wrapper);

    chatBody.appendChild(messageElement);
    chatBody.scrollTop = chatBody.scrollHeight;
}

// ─── PERSIST MESSAGES ─────────────────────────────────────────────────────────
function persistMessages() {
    if (!currentRoom) return;
    const messages = Array.from(messageStore.values()).filter(m => !m.isSystem);
    saveMessages(currentRoom, messages);
}

// ─── USERS LIST ───────────────────────────────────────────────────────────────
function updateUsersList(users) {
    const usersList = document.getElementById('usersList');
    usersList.innerHTML = '';

    if (!users || users.length === 0) {
        const p = document.createElement('p');
        p.style.cssText = 'color:var(--text-secondary);text-align:center;';
        p.textContent = 'No users online';
        usersList.appendChild(p);
        return;
    }

    users.forEach(user => {
        const avatar = user.avatar || { image: '/assets/avatars/default.png', color: '#6366f1' };
        const safeColor = escapeHtml(avatar.color || '#6366f1');
        const safeImage = escapeHtml(avatar.image || '');
        const safeUsername = escapeHtml(user.username || 'Unknown');

        const userElement = document.createElement('div');
        userElement.className = 'user-item';

        const avatarEl = document.createElement('div');
        avatarEl.className = 'user-avatar';
        avatarEl.style.border = `2px solid ${safeColor}40`;

        if (safeImage) {
            const img = document.createElement('img');
            img.src = safeImage;
            img.alt = 'avatar';
            img.style.cssText = `width:40px;height:40px;border-radius:50%;object-fit:cover;border:2px solid ${safeColor}40;`;
            avatarEl.appendChild(img);
        } else {
            avatarEl.textContent = '👤';
        }

        const info = document.createElement('div');
        const nameDiv = document.createElement('div');
        nameDiv.textContent = safeUsername;
        const statusSmall = document.createElement('small');
        statusSmall.style.color = 'var(--text-secondary)';
        statusSmall.textContent = user.username === currentUsername ? 'You' : 'Online';

        info.appendChild(nameDiv);
        info.appendChild(statusSmall);

        userElement.appendChild(avatarEl);
        userElement.appendChild(info);
        usersList.appendChild(userElement);
    });
}

// ─── COPY ROOM CODE ───────────────────────────────────────────────────────────
function copyRoomCode() {
    if (!currentRoom) return;
    navigator.clipboard.writeText(currentRoom).then(() => {
        showNotification('Room code copied to clipboard!', 'success');
    }).catch(() => {
        showNotification('Failed to copy room code', 'error');
    });
}

// ─── LEAVE ROOM ───────────────────────────────────────────────────────────────
function leaveRoom() {
    const overlay = document.getElementById('leaveModalOverlay');
    if (!overlay) return;
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';

    // Wire confirm button (clone to avoid duplicate listeners)
    const confirmBtn = document.getElementById('leaveModalConfirmBtn');
    const freshBtn = confirmBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(freshBtn, confirmBtn);
    freshBtn.addEventListener('click', () => {
        closeleaveModal();
        if (socket) socket.disconnect();
        clearSession();
        showModeSelection();
        showNotification('You left the room', 'info');
        const picker = document.getElementById('emojiPicker');
        if (picker) picker.classList.remove('active');
    });
}

function closeleaveModal() {
    const overlay = document.getElementById('leaveModalOverlay');
    if (overlay) overlay.classList.remove('active');
    document.body.style.overflow = '';
}

// Close leave modal on overlay click
document.addEventListener('DOMContentLoaded', () => {
    const overlay = document.getElementById('leaveModalOverlay');
    if (overlay) {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) closeleaveModal();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeleaveModal();
    });
});

// ─── NOTIFICATIONS ────────────────────────────────────────────────────────────
function showNotification(message, type = 'info') {
    const icon = notification.querySelector('i');
    notificationText.textContent = message;

    const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', info: 'fa-info-circle' };
    icon.className = `fas ${icons[type] || icons.info}`;
    notification.className = `notification ${type} show`;

    setTimeout(() => notification.classList.remove('show'), 3000);
}

// ─── BEFORE UNLOAD ────────────────────────────────────────────────────────────
window.addEventListener('beforeunload', () => {
    if (currentRoom && messageStore.size > 0) {
        persistMessages();
    }
});

// ─── GLOBAL EXPORTS ───────────────────────────────────────────────────────────
window.showModeSelection = showModeSelection;
window.copyRoomCode = copyRoomCode;
window.leaveRoom = leaveRoom;
window.closeleaveModal = closeleaveModal;
window.toggleEmojiPicker = toggleEmojiPicker;
window.insertEmoji = insertEmoji;
// Footer modal handlers defined in index.html inline script; expose stubs here
// so app.js is the single source of truth for window exports.
// The actual implementations live in index.html to keep modal content co-located.
// (No re-declaration needed — they're already in global scope from the inline script.)