// ========================================================
// 健康記錄 — 設定區
// 要新增/修改習慣或食物資料,只需編輯下面的陣列
// ========================================================

// 每日營養目標 (依使用者個人資料計算)
//  kind: 'range' = 在區間內最佳
//        'min'   = 達標即可,超過 OK
//        'max'   = 不要超過上限
const TARGETS = {
  kcal:      { label: '卡路里', unit: 'kcal', mid: 2100, max: 2200, kind: 'range' },
  protein:   { label: '蛋白質', unit: 'g',    mid: 110,  max: 120,  kind: 'min'   },
  carbs:     { label: '碳水',   unit: 'g',    mid: 250,  max: 270,  kind: 'range' },
  fat:       { label: '脂肪',   unit: 'g',    mid: 62,   max: 70,   kind: 'range' },
  fiber:     { label: '纖維',   unit: 'g',    mid: 34,   max: 38,   kind: 'min'   },
  sugar:     { label: '添加糖', unit: 'g',    mid: 25,   max: 25,   kind: 'max'   },
  potassium: { label: '鉀',     unit: 'mg',   mid: 4000, max: 4700, kind: 'min'   },
  sodium:    { label: '鈉',     unit: 'mg',   mid: 1750, max: 2000, kind: 'max'   }
};
const NUTRIENT_KEYS = Object.keys(TARGETS);

// 常見食物資料庫 (每份大約值,不同品牌會有差異)
const PRESET_FOODS = [
  { name: '香蕉 1根 (118g)',        kcal: 105, protein: 1.3, carbs: 27, fat: 0.4, fiber: 3.1, sugar: 14, potassium: 422, sodium: 1   },
  { name: '茶葉蛋 1顆',             kcal: 78,  protein: 6,   carbs: 0.6,fat: 5,   fiber: 0,   sugar: 0,  potassium: 63,  sodium: 124 },
  { name: '拿鐵咖啡 中杯 (360ml)',  kcal: 150, protein: 8,   carbs: 12, fat: 8,   fiber: 0,   sugar: 12, potassium: 350, sodium: 115 },
  { name: '高蛋白豆漿 1杯 (450ml)', kcal: 180, protein: 14,  carbs: 14, fat: 8,   fiber: 2,   sugar: 8,  potassium: 360, sodium: 90  },
  { name: '鮮蝦水餃 10顆',          kcal: 350, protein: 18,  carbs: 40, fat: 12,  fiber: 2,   sugar: 2,  potassium: 280, sodium: 700 },
  { name: '鵝肉 150g',              kcal: 360, protein: 35,  carbs: 0,  fat: 25,  fiber: 0,   sugar: 0,  potassium: 525, sodium: 105 },
  { name: '白飯 1碗 (150g)',         kcal: 210, protein: 4,   carbs: 46, fat: 0.5, fiber: 0.6, sugar: 0,  potassium: 55,  sodium: 2   },
  { name: '燙青菜 1份 (100g)',       kcal: 50,  protein: 3,   carbs: 6,  fat: 2,   fiber: 3,   sugar: 1,  potassium: 350, sodium: 50  },
  { name: '雞肉飯 1碗',             kcal: 480, protein: 22,  carbs: 65, fat: 14,  fiber: 1.5, sugar: 1,  potassium: 250, sodium: 850 },
  { name: '滷肉飯 1碗',             kcal: 520, protein: 14,  carbs: 70, fat: 20,  fiber: 1,   sugar: 3,  potassium: 200, sodium: 950 },
  { name: '雞胸肉 100g (水煮)',     kcal: 165, protein: 31,  carbs: 0,  fat: 3.6, fiber: 0,   sugar: 0,  potassium: 256, sodium: 74  },
  { name: '牛奶 1杯 (240ml)',        kcal: 150, protein: 8,   carbs: 12, fat: 8,   fiber: 0,   sugar: 12, potassium: 366, sodium: 115 }
];

// 每日習慣 (新增習慣就在這裡加一行)
//  type: 'check'      = 單純打勾
//        'count'      = 計數器,達到 target 算完成
//        'auto-water' = 由喝水追蹤自動判定
//  maxIsGood = true   = 不超過 target 才算達標 (例如:含糖飲料)
const DAILY_HABITS = [
  { id: 'stretch',           label: '伸展 3 次 × 5 分鐘',  type: 'count', target: 3 },
  { id: 'water_goal',        label: '喝水 2000ml',          type: 'auto-water' },
  { id: 'sugar_drink',       label: '含糖飲料 ≤ 1 杯',      type: 'count', target: 1, maxIsGood: true },
  { id: 'healthy_meal',      label: '健康飲食一餐',         type: 'check' },
  { id: 'vitamin_breakfast', label: '維他命 (早餐)',        type: 'check' },
  { id: 'vitamin_lunch',     label: '維他命 (午餐)',        type: 'check' },
  { id: 'screen_time',       label: 'Social/Game < 1 小時', type: 'check' }
];

// 每週習慣
const WEEKLY_HABITS = [
  { id: 'exercise',      label: '運動 30 分鐘',  type: 'count', target: 3 },
  { id: 'call_mom',      label: '打電話給媽媽',  type: 'count', target: 1 },
  { id: 'kids_exercise', label: '陪小孩運動',    type: 'count', target: 2 }
];

const WATER_GOAL = 2000;
const STORAGE_KEY = 'health-tracker-v1';

// ========================================================
// 狀態管理
// ========================================================

let state = loadState();
let currentDate = todayStr();
let currentSlot = null;

function todayStr() {
  return dateToStr(new Date());
}
function dateToStr(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function pad(n) { return String(n).padStart(2, '0'); }

function weekKey(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  const dow = d.getDay() === 0 ? 6 : d.getDay() - 1;
  d.setDate(d.getDate() - dow);
  return dateToStr(d);
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        meals: parsed.meals || {},
        water: parsed.water || {},
        habitsDaily: parsed.habitsDaily || {},
        habitsWeekly: parsed.habitsWeekly || {}
      };
    }
  } catch (e) { console.warn('loadState failed', e); }
  return { meals: {}, water: {}, habitsDaily: {}, habitsWeekly: {} };
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    alert('儲存失敗:' + e.message);
  }
}

function getMeals(date) {
  if (!state.meals[date]) {
    state.meals[date] = { breakfast: [], lunch: [], dinner: [], other: [] };
  }
  return state.meals[date];
}
function getWater(date) {
  return state.water[date] || 0;
}
function getDailyHabits(date) {
  if (!state.habitsDaily[date]) state.habitsDaily[date] = {};
  return state.habitsDaily[date];
}
function getWeeklyHabits(date) {
  const wk = weekKey(date);
  if (!state.habitsWeekly[wk]) state.habitsWeekly[wk] = {};
  return state.habitsWeekly[wk];
}

// ========================================================
// 渲染
// ========================================================

function totalsForDate(date) {
  const t = {};
  NUTRIENT_KEYS.forEach(k => t[k] = 0);
  const meals = getMeals(date);
  ['breakfast', 'lunch', 'dinner', 'other'].forEach(slot => {
    meals[slot].forEach(item => {
      NUTRIENT_KEYS.forEach(k => { t[k] += Number(item[k]) || 0; });
    });
  });
  return t;
}

function kcalForSlot(date, slot) {
  return getMeals(date)[slot].reduce((s, it) => s + (Number(it.kcal) || 0), 0);
}

function formatNum(n) {
  return n >= 100 ? Math.round(n) : Math.round(n * 10) / 10;
}

function renderTargets() {
  const totals = totalsForDate(currentDate);
  const grid = document.getElementById('targetsGrid');
  grid.innerHTML = NUTRIENT_KEYS.map(k => {
    const t = TARGETS[k];
    const cur = totals[k];
    const pct = Math.min(100, (cur / t.mid) * 100);
    let cls = '';
    if (t.kind === 'max') {
      if (cur > t.max) cls = 'over';
      else if (cur > t.max * 0.8) cls = 'warn';
    } else if (t.kind === 'range') {
      if (cur > t.max) cls = 'over';
    } else if (t.kind === 'min') {
      if (cur > 0 && cur < t.mid * 0.5) cls = 'warn';
    }
    return `
      <div class="target-card">
        <div class="target-name">${t.label}</div>
        <div class="target-value">${formatNum(cur)} / ${t.mid} <span class="unit">${t.unit}</span></div>
        <div class="target-bar"><div class="target-bar-fill ${cls}" style="width:${pct}%"></div></div>
      </div>
    `;
  }).join('');
}

function renderMeals() {
  const meals = getMeals(currentDate);
  ['breakfast', 'lunch', 'dinner', 'other'].forEach(slot => {
    const ul = document.querySelector(`.meal-items[data-slot="${slot}"]`);
    const items = meals[slot];
    if (items.length === 0) {
      ul.innerHTML = '<li class="empty">尚未記錄</li>';
    } else {
      ul.innerHTML = items.map((item, idx) => `
        <li>
          <span class="item-name">${escapeHtml(item.name)}</span>
          <span class="item-kcal">${formatNum(item.kcal)} kcal</span>
          <button class="item-del" data-slot="${slot}" data-idx="${idx}" aria-label="刪除">✕</button>
        </li>
      `).join('');
    }
    const kcal = kcalForSlot(currentDate, slot);
    document.getElementById('kcal-' + slot).textContent = kcal > 0 ? `· ${formatNum(kcal)} kcal` : '';
  });
  renderTargets();
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function renderWater() {
  const cur = getWater(currentDate);
  document.getElementById('waterAmount').textContent = cur;
  const circ = 2 * Math.PI * 90;
  const pct = Math.min(1, cur / WATER_GOAL);
  document.getElementById('waterRingFill').style.strokeDashoffset = circ * (1 - pct);
}

function renderHabits() {
  const daily = getDailyHabits(currentDate);
  const water = getWater(currentDate);

  document.getElementById('dailyHabits').innerHTML = DAILY_HABITS.map(h => {
    if (h.type === 'auto-water') {
      const done = water >= WATER_GOAL;
      return `
        <li>
          <button class="habit-check ${done ? 'checked' : ''}" disabled>${done ? '✓' : ''}</button>
          <span class="habit-label">${h.label}</span>
          <span class="habit-count-display ${done ? 'done' : ''}">${water} / ${WATER_GOAL}</span>
        </li>
      `;
    }
    if (h.type === 'count') {
      const cur = daily[h.id] || 0;
      const done = h.maxIsGood ? cur <= h.target : cur >= h.target;
      return `
        <li>
          <button class="habit-check ${done ? 'checked' : ''}" disabled>${done ? '✓' : ''}</button>
          <span class="habit-label">${h.label}</span>
          <div class="habit-count">
            <button class="habit-dec" data-habit="${h.id}" data-scope="daily">−</button>
            <span class="habit-count-display ${done ? 'done' : ''}">${cur} / ${h.target}</span>
            <button class="habit-inc" data-habit="${h.id}" data-scope="daily">+</button>
          </div>
        </li>
      `;
    }
    const done = !!daily[h.id];
    return `
      <li>
        <button class="habit-check ${done ? 'checked' : ''}" data-habit="${h.id}" data-scope="daily-check">${done ? '✓' : ''}</button>
        <span class="habit-label">${h.label}</span>
      </li>
    `;
  }).join('');

  const weekly = getWeeklyHabits(currentDate);
  const wkStart = weekKey(currentDate);
  const wkEnd = new Date(wkStart + 'T00:00:00');
  wkEnd.setDate(wkEnd.getDate() + 6);
  document.getElementById('weekLabel').textContent = `本週: ${wkStart} ~ ${dateToStr(wkEnd)}`;

  document.getElementById('weeklyHabits').innerHTML = WEEKLY_HABITS.map(h => {
    const cur = weekly[h.id] || 0;
    const done = cur >= h.target;
    return `
      <li>
        <button class="habit-check ${done ? 'checked' : ''}" disabled>${done ? '✓' : ''}</button>
        <span class="habit-label">${h.label}</span>
        <div class="habit-count">
          <button class="habit-dec" data-habit="${h.id}" data-scope="weekly">−</button>
          <span class="habit-count-display ${done ? 'done' : ''}">${cur} / ${h.target}</span>
          <button class="habit-inc" data-habit="${h.id}" data-scope="weekly">+</button>
        </div>
      </li>
    `;
  }).join('');
}

function renderAll() {
  document.getElementById('datePicker').value = currentDate;
  document.getElementById('todayBtn').style.opacity = currentDate === todayStr() ? '0.5' : '1';
  renderMeals();
  renderWater();
  renderHabits();
}

// ========================================================
// 事件繫結
// ========================================================

// 分頁切換
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));
    document.getElementById('tab-' + btn.dataset.tab).classList.remove('hidden');
    window.scrollTo(0, 0);
  });
});

// 日期切換
function shiftDate(delta) {
  const d = new Date(currentDate + 'T00:00:00');
  d.setDate(d.getDate() + delta);
  currentDate = dateToStr(d);
  renderAll();
}
document.getElementById('prevDay').addEventListener('click', () => shiftDate(-1));
document.getElementById('nextDay').addEventListener('click', () => shiftDate(1));
document.getElementById('datePicker').addEventListener('change', e => {
  if (e.target.value) { currentDate = e.target.value; renderAll(); }
});
document.getElementById('todayBtn').addEventListener('click', () => {
  currentDate = todayStr();
  renderAll();
});

// 新增餐次項目
document.querySelectorAll('.add-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    currentSlot = btn.dataset.slot;
    const titles = { breakfast: '新增早餐', lunch: '新增午餐', dinner: '新增晚餐', other: '新增點心' };
    document.getElementById('modalTitle').textContent = titles[currentSlot] || '選擇食物';
    openFoodModal();
  });
});

// 刪除餐次項目
document.getElementById('tab-meals').addEventListener('click', e => {
  if (e.target.classList.contains('item-del')) {
    const slot = e.target.dataset.slot;
    const idx = +e.target.dataset.idx;
    getMeals(currentDate)[slot].splice(idx, 1);
    saveState();
    renderMeals();
  }
});

// 喝水
document.querySelectorAll('.water-add').forEach(btn => {
  btn.addEventListener('click', () => {
    const amt = +btn.dataset.amount;
    state.water[currentDate] = (state.water[currentDate] || 0) + amt;
    saveState();
    renderWater();
    renderHabits();
  });
});
document.getElementById('waterReset').addEventListener('click', () => {
  if (confirm('確定要重設今日喝水量?')) {
    state.water[currentDate] = 0;
    saveState();
    renderWater();
    renderHabits();
  }
});

// 習慣
document.getElementById('tab-habits').addEventListener('click', e => {
  const habitId = e.target.dataset.habit;
  const scope = e.target.dataset.scope;
  if (!habitId) return;

  if (scope === 'daily-check') {
    const daily = getDailyHabits(currentDate);
    daily[habitId] = !daily[habitId];
    saveState();
    renderHabits();
    return;
  }

  const isInc = e.target.classList.contains('habit-inc');
  const isDec = e.target.classList.contains('habit-dec');
  if (!isInc && !isDec) return;
  const delta = isInc ? 1 : -1;
  const bag = scope === 'daily' ? getDailyHabits(currentDate) : getWeeklyHabits(currentDate);
  bag[habitId] = Math.max(0, (bag[habitId] || 0) + delta);
  saveState();
  renderHabits();
});

// 食物 Modal
function openFoodModal() {
  document.getElementById('foodModal').classList.remove('hidden');
  setModalTab('preset');
  renderPresetList();
  document.getElementById('customForm').reset();
}
function closeFoodModal() {
  document.getElementById('foodModal').classList.add('hidden');
}
function setModalTab(tab) {
  document.querySelectorAll('.modal-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.modalTab === tab);
  });
  document.getElementById('presetList').classList.toggle('hidden', tab !== 'preset');
  document.getElementById('customForm').classList.toggle('hidden', tab !== 'custom');
}
function renderPresetList() {
  document.getElementById('presetList').innerHTML = PRESET_FOODS.map((f, i) => `
    <button class="preset-item" data-idx="${i}">
      <div>
        <div class="preset-item-name">${escapeHtml(f.name)}</div>
        <div class="preset-item-meta">${f.kcal} kcal · P${f.protein} · C${f.carbs} · F${f.fat}</div>
      </div>
      <span class="preset-add">＋</span>
    </button>
  `).join('');
}

document.getElementById('modalClose').addEventListener('click', closeFoodModal);
document.getElementById('foodModal').addEventListener('click', e => {
  if (e.target.id === 'foodModal') closeFoodModal();
});
document.querySelectorAll('.modal-tab').forEach(t => {
  t.addEventListener('click', () => setModalTab(t.dataset.modalTab));
});
document.getElementById('presetList').addEventListener('click', e => {
  const btn = e.target.closest('.preset-item');
  if (!btn) return;
  const food = PRESET_FOODS[+btn.dataset.idx];
  addFood(currentSlot, food);
  closeFoodModal();
});
document.getElementById('customForm').addEventListener('submit', e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const food = { name: String(fd.get('name')).trim() };
  if (!food.name) return;
  NUTRIENT_KEYS.forEach(k => { food[k] = Number(fd.get(k)) || 0; });
  addFood(currentSlot, food);
  e.target.reset();
  closeFoodModal();
});

function addFood(slot, food) {
  getMeals(currentDate)[slot].push({ ...food });
  saveState();
  renderMeals();
}

// 設定 — 匯出 / 匯入 / 清除
document.getElementById('exportBtn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `health-backup-${todayStr()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

document.getElementById('importFile').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      const data = JSON.parse(ev.target.result);
      if (!data || typeof data !== 'object') throw new Error('格式錯誤');
      if (confirm('確定要用這份備份覆蓋目前所有資料?')) {
        state = {
          meals: data.meals || {},
          water: data.water || {},
          habitsDaily: data.habitsDaily || {},
          habitsWeekly: data.habitsWeekly || {}
        };
        saveState();
        renderAll();
        alert('匯入完成');
      }
    } catch (err) {
      alert('檔案格式錯誤:' + err.message);
    }
    e.target.value = '';
  };
  reader.readAsText(file);
});

document.getElementById('clearBtn').addEventListener('click', () => {
  if (!confirm('真的要清除所有資料?此動作無法復原')) return;
  if (!confirm('再次確認 — 所有飲食、喝水、習慣紀錄都會消失')) return;
  localStorage.removeItem(STORAGE_KEY);
  state = { meals: {}, water: {}, habitsDaily: {}, habitsWeekly: {} };
  renderAll();
  alert('已清除');
});

// Init
renderAll();
