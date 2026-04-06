const cp1 = document.getElementById('cp1');
const txt1 = document.getElementById('txt1');
const cp2 = document.getElementById('cp2');
const txt2 = document.getElementById('txt2');
const stepsInput = document.getElementById('steps');
const resultContainer = document.getElementById('result');
const toast = document.getElementById('toast');
function debounce(func, delay) {
    let timer;
    return function(...args) {
        clearTimeout(timer);
        timer = setTimeout(() => func.apply(this, args), delay);
    };
}
function parseToRgb(input) {
    if (!input || typeof input !== 'string') return null;
    const str = input.trim();
    let match = str.match(/^#?([0-9A-F]{3}|[0-9A-F]{6})$/i);
    if (match) {
        let hex = match[1];
        if (hex.length === 3) {
            hex = hex.split('').map(c => c + c).join('');
        }
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);
        return { r, g, b };
    }
    match = str.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i);
    if (match) {
        let r = parseInt(match[1]);
        let g = parseInt(match[2]);
        let b = parseInt(match[3]);
        if (isNaN(r) || isNaN(g) || isNaN(b)) return null;
        r = Math.min(255, Math.max(0, r));
        g = Math.min(255, Math.max(0, g));
        b = Math.min(255, Math.max(0, b));
        return { r, g, b };
    }
    return null;
}
// 將 RGB 轉為 HEX 字串 (大寫)
function rgbToHex(r, g, b) {
    return "#" + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
}
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        toast.innerText = `✅ 已複製 ${text}`;
        toast.style.opacity = '1';
        setTimeout(() => toast.style.opacity = '0', 1500);
    }).catch(() => {
        alert(`無法自動複製，請手動選取 ${text}`);
    });
}
function renderRow(hex, rgb) {
    const row = document.createElement('div');
    row.className = 'color-row';
    row.setAttribute('role', 'listitem');
    row.setAttribute('aria-label', `顏色 ${hex}，點擊複製色碼`);

    row.innerHTML = `
        <div class="color-box" style="background: ${hex};" aria-hidden="true"></div>
        <div class="info">
            <span class="hex-val" aria-label="十六進位碼">${hex}</span>
            <span class="rgb-val" aria-label="RGB 值">${rgb}</span>
        </div>
    `;
    row.setAttribute('role', 'button');
    row.setAttribute('tabindex', '0');
    row.addEventListener('click', () => copyToClipboard(hex));
    row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            copyToClipboard(hex);
        }
    });
    resultContainer.appendChild(row);
}
// ----- 主要更新邏輯 -----
function update() {
    const color1 = parseToRgb(txt1.value);
    const color2 = parseToRgb(txt2.value);
    if (!color1 || !color2) {
        resultContainer.innerHTML = `
            <div role="alert" style="color: #d32f2f; background: #ffebee; padding: 12px; border-radius: 8px; text-align: center;">
                ❌ 顏色格式錯誤，請輸入 HEX (#RRGGBB) 或 RGB (rgb(r,g,b))
            </div>
        `;
        const preview = document.getElementById('gradientPreview');
        if (preview) preview.style.background = '#e0e0e0';
        return;
    }
    cp1.value = rgbToHex(color1.r, color1.g, color1.b);
    cp2.value = rgbToHex(color2.r, color2.g, color2.b);
    const preview = document.getElementById('gradientPreview');
    if (preview) {
        const startRgb = `rgb(${color1.r}, ${color1.g}, ${color1.b})`;
        const endRgb = `rgb(${color2.r}, ${color2.g}, ${color2.b})`;
        preview.style.background = `linear-gradient(90deg, ${startRgb}, ${endRgb})`;
    }
    let steps = parseInt(stepsInput.value);
    if (isNaN(steps)) steps = 2;
    steps = Math.min(50, Math.max(2, steps));
    stepsInput.value = steps;
    resultContainer.innerHTML = '';
    resultContainer.setAttribute('role', 'list');
    // 7. 計算並渲染每個漸層色塊
    for (let i = 0; i < steps; i++) {
        const t = i / (steps - 1);   // 過渡比例 0..1
        const r = Math.round(color1.r + (color2.r - color1.r) * t);
        const g = Math.round(color1.g + (color2.g - color1.g) * t);
        const b = Math.round(color1.b + (color2.b - color1.b) * t);
        
        const hex = rgbToHex(r, g, b);
        const rgbStr = `rgb(${r}, ${g}, ${b})`;
        renderRow(hex, rgbStr);
    }
}
const debouncedUpdate = debounce(update, 200);
[txt1, txt2].forEach(t => t.addEventListener('input', debouncedUpdate));
stepsInput.addEventListener('input', debouncedUpdate);
cp1.addEventListener('input', () => {
    txt1.value = cp1.value.toUpperCase();
    update();
});
cp2.addEventListener('input', () => {
    txt2.value = cp2.value.toUpperCase();
    update();
});
stepsInput.addEventListener('change', function() {
    let val = parseInt(this.value);
    if (isNaN(val)) val = 2;
    val = Math.min(50, Math.max(2, val));
    if (this.value != val) this.value = val;
    update();
});
update();