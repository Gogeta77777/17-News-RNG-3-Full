// ==================== GAME CONSTANTS ====================
const taglines = [
  'The third installment',
  'Back for more',
  'For the community',
  'For Ellerslie School',
  'For 17 News',
  'The Threequel'
];
const PROFILE_AVATARS = ['🙂', '😎', '🦊', '🐼', '🐸', '🐱', '🐧', '🦉', '🐲', '⭐', '🎓', '🎄'];
let currentTaglineIndex = 0;
let taglineTimer = null;
let taglineRun = 0;
let profilePicturePickerBypass = false;

const rarityOptions = [
  { key: '17-news', name: '17 News', reward: 150, chance: 19.35, color: '#0f172a' },
  { key: '17-news-reborn', name: '17 News Reborn', reward: 300, chance: 20, color: '#38bdf8' },
  { key: 'the-daily-ellerslilian', name: 'The Daily Ellerslilian', reward: 2000, chance: 2.5, color: '#a16207' },
  { key: 'daniel-poole', name: 'Daniel Poole', reward: 1600, chance: 4, color: '#166534' },
  { key: 'dominik-procter', name: 'Dominik Procter', reward: 1800, chance: 3, color: '#0d9488' },
  { key: 'gabe-muir', name: 'Gabe Muir', reward: 2200, chance: 2, color: '#115e59' },
  { key: 'inesh-jayasinghe', name: 'Inesh Jayasinghe', reward: 2500, chance: 1.5, color: '#7c3aed' },
  { key: 'leo-thacker', name: 'Leo Thacker', reward: 3000, chance: 0.8, color: '#2dd4bf' },
  { key: 'sam-whitworth', name: 'Sam Whitworth', reward: 3300, chance: 0.7, color: '#ea580c' },
  { key: 'john-tan', name: 'John Tan', reward: 3600, chance: 0.6, color: '#f87171' },
  { key: 'rison-pandigama', name: 'Rison Pandigama', reward: 4200, chance: 0.4, color: '#c084fc' },
  { key: 'atticus-lok', name: 'Atticus Lok', reward: 5000, chance: 0.3, color: '#ddd6fe' },
  { key: 'baxter-walter', name: 'Baxter Walter', reward: 6000, chance: 0.2, color: '#facc15' },
  { key: 'pod-1', name: 'Pod 1', reward: 800, chance: 10, color: '#38bdf8' },
  { key: 'pod-2', name: 'Pod 2', reward: 800, chance: 10, color: '#22c55e' },
  { key: 'year-7', name: 'Year 7', reward: 900, chance: 7.5, color: '#005f73' },
  { key: 'year-8', name: 'Year 8', reward: 1200, chance: 6, color: '#6d597a' },
  { key: 'william-marks', name: 'William marks', reward: 1400, chance: 5, color: '#f97316' },
  { key: 'miharu-sato', name: 'Miharu Sato', reward: 1200, chance: 5.5, color: '#e879f9' },
  { key: 'liam-evans', name: 'Liam Evans', reward: 1400, chance: 5, color: '#0ea5e9' },
  { key: 'aidan-wood', name: 'Aidan Wood', reward: 1400, chance: 5, color: '#84cc16' }
];

const halloweenRarities = [
  { key: 'pumpkin-baxter', name: 'Pumpkin Baxter', reward: 8500, chance: 0.1, color: '#fb923c', glowColor: '#fed7aa', halloweenOnly: true, isGlobal: true },
  { key: 'grim-reaper', name: 'Grim Reaper', reward: 20000, chance: 0.01, color: '#5b21b6', glowColor: '#c4b5fd', halloweenOnly: true, isGlobal: true }
];

const globalOptions = [
  { key: 'mr-fermanski', name: 'Mr Fernanski', reward: 7000, chance: 0.15, color: '#f59e0b', glowColor: '#ef4444', isGlobal: true },
  { key: 'ellerslie-schoolcast', name: 'Ellerslie Schoolcast', reward: 8500, chance: 0.1, color: '#1e3a8a', glowColor: '#38bdf8', isGlobal: true },
  { key: 'the-ceo', name: 'The CEO', reward: 12000, chance: 0.05, color: '#000000', glowColor: '#f8fafc', isGlobal: true },
  { key: 'mrs-joseph-mcglashan', name: 'Mrs Joseph Mcglashan', reward: 10500, chance: 0.07, color: '#16a34a', glowColor: '#4ade80', isGlobal: true },
  { key: 'lord-crinkle', name: 'Lord Crinkle', reward: 15000, chance: 0.03, color: '#e11d48', glowColor: '#fda4af', isGlobal: true },
  { key: 'mr-butler', name: 'Mr Butler', glitchName: 'The Principal', reward: 20000, chance: 0.01, color: '#d946ef', glowColor: '#f0abfc', isGlobal: true },
  { key: 'santa', name: 'Santa', reward: 20000, chance: 0.01, color: '#dc2626', glowColor: '#fef08a', isGlobal: true, christmasOnly: true },
  { key: 'mr-vaughan', name: 'Mr Vaughan', reward: 9500, chance: 0.08, color: '#0ea5e9', glowColor: '#bae6fd', isGlobal: true },
  { key: 'mrs-bradley', name: 'Mrs Bradley', reward: 9500, chance: 0.08, color: '#db2777', glowColor: '#fbcfe8', isGlobal: true },
  { key: 'mrs-croft', name: 'Mrs Croft', reward: 9500, chance: 0.08, color: '#16a34a', glowColor: '#bbf7d0', isGlobal: true },
  { key: 'lord-finn', name: 'Lord Finn', reward: 30000, chance: 0.02, color: '#ff5fd2', glowColor: '#ffc2f1', isGlobal: true },
  { key: 'corrupted-lord-finn', name: 'Corrupted Lord Finn', reward: 50000, chance: 0.005, color: '#ef4444', glowColor: '#c084fc', isGlobal: true, riftOnly: true },
  { key: 'spencer-james-carter', name: 'Spencer James Carter', reward: 28000, chance: 0.055, color: '#38bdf8', glowColor: '#a78bfa', isGlobal: true },
  { key: 'king-baxter', name: 'King Baxter', reward: 14000, chance: 0.125, color: '#b7f34a', glowColor: '#edffb1', isGlobal: true },
  { key: 'lazar-kiwi-games', name: 'Lazar Kiwi Games', reward: 14000, chance: 0.125, color: '#ff8c42', glowColor: '#ffd6b0', isGlobal: true }
];

const diveGlobalOptions = [
  { key: 'fisher-baxter', name: 'Fisher Baxter', reward: 12000, chance: 0.05, color: '#7dd3fc', glowColor: '#dbeafe', diveOnly: true, isGlobal: true },
  { key: 'sharky', name: 'Sharky', reward: 4000, chance: 0.5, color: '#0ea5e9', glowColor: '#7dd3fc', diveOnly: true }
];

const POTIONS = {
  luck: { name: 'Luck Potion I', cost: 5000, multiplier: 2, duration: 120, effect: 'luck', effectKey: 'luck' },
  'luck-ii': { name: 'Luck Potion II', cost: 18000, multiplier: 3, duration: 120, effect: 'luck', effectKey: 'luck' },
  'luck-v': { name: 'Luck Potion V', cost: 0, multiplier: 5, duration: 120, effect: 'luck', effectKey: 'luck', craftOnly: true },
  coin: { name: 'Coin Potion', cost: 10000, multiplier: 2, duration: 120, effect: 'coins', effectKey: 'coin' },
  'coin-ii': { name: 'Coin Potion II', cost: 0, multiplier: 4, maxMultiplier: 99, duration: 120, effect: 'coins', effectKey: 'coin', craftOnly: true },
  'finn-potion': { name: 'Finn Potion', cost: 0, multiplier: 10, luckMultiplier: 99, duration: 120, effect: 'coins and luck', effectKey: 'finn-potion', craftOnly: true },
  speed: { name: 'Speed Potion I', cost: 3500, multiplier: 2, duration: 90, effect: 'speed', effectKey: 'speed' },
};

const ROTATING_SHOP_ITEMS = [
  { name: 'Portal Fragment', cost: 15000, rarity: 'epic' },
  { name: 'Clover Leaf', cost: 500, rarity: 'common' },
  { name: 'Sea Essence', cost: 300000, rarity: 'legendary' },
  { name: 'Molten Rock', cost: 1000, rarity: 'common' },
  { name: 'Ancient Ore', cost: 100000, rarity: 'legendary' },
  { name: 'Light Essence', cost: 100000, rarity: 'mythic' }
];

const TITLES = [
  { id: 'owner', name: '👑 Owner', color: '#fbbf24', requirement: 'admin', description: 'Administrator' },
  { id: 'admin', name: '🛡️ Admin', color: '#fb7185', requirement: 'gift', description: 'Granted by Mr Fernanski; unlocks the Admin Panel' },
  { id: 'birthday-boy', name: '🎂 Birthday Boy', color: '#f472b6', requirement: 'gift', description: 'Granted by Mr Fernanski' },
  { id: 'senior', name: 'Senior', color: '#14b8a6', requirement: 'rarities:year-7:50,year-8:50', description: 'Collect 50 Year 7 and 50 Year 8 rarities' },
  { id: 'the-beginning', name: 'The Beginning', color: '#d8b4fe', requirement: 'rarities:lord-finn:3', description: 'Collect 3 Lord Finn rarities' },
  { id: 'to-the-stars', name: 'To the stars', color: '#22d3ee', requirement: 'spins:1000000', description: 'Complete 1,000,000 rolls' },
  { id: 'worlds-richest', name: "World's Richest", color: '#fbbf24', requirement: 'coins:1000000000000', description: 'Reach 1,000,000,000,000 coins' },
  { id: 'veteran', name: 'Veteran', color: '#2563eb', requirement: 'code:THETHREEQUEL', description: 'Redeem THETHREEQUEL' },
  { id: 'millionaire', name: 'Millionaire', color: '#4ade80', requirement: 'coins:1000000', description: 'Reach 1,000,000 coins' },
  { id: 'portalmancer', name: 'Portalmancer', color: '#a78bfa', requirement: 'portal', description: 'Open the portal gateway' },
  { id: 'locked-in', name: 'Locked In', color: '#22d3ee', requirement: 'spins:1000', description: 'Complete 1,000 rolls' },
  { id: 'endless-frequency', name: 'The Endless Frequency', color: '#60a5fa', requirement: 'spins:5000', description: 'Complete 5,000 rolls' },
  { id: 'potato', name: 'Potato', color: '#8b5a2b', requirement: 'old-potato-sticker', description: 'Find an Old Potato Sticker in a Treasure Chest' },
  { id: 'collector', name: 'Rarity Collector', color: '#34d399', requirement: 'drops:10', description: 'Collect 10 rarity drops' },
  { id: 'global-headliner', name: 'Global Headliner', color: '#ec4899', requirement: 'global:1', description: 'Find a global rarity' },
  { id: 'tidekeeper', name: 'Tidekeeper', color: '#14b8a6', requirement: 'sea-realm', description: 'Permanently unlock Sea Realm' },
  { id: 'blacksmith', name: 'Blacksmith', color: '#b45309', requirement: 'forge-realm', description: 'Permanently unlock Forge Realm' },
  { id: 'halloween-2026', name: 'Halloween 2026', color: '#f97316', requirement: 'halloween-rarity', description: 'Obtain Grim Reaper or Pumpkin Baxter' },
  { id: 'multi-millionaire', name: 'Multi-millionaire', color: '#eab308', requirement: 'coins:10000000', description: 'Have more than 10,000,000 coins' },
  { id: 'willpower', name: 'Willpower', color: '#22c55e', requirement: 'spins:10000', description: 'Complete more than 10,000 rolls' },
  { id: 'this-is-my-year', name: 'This is my year!', color: '#c084fc', requirement: 'spins:26000', description: 'Complete 26,000 rolls' },
  { id: 'billionaire', name: 'Billionaire', color: '#4f46e5', requirement: 'coins:1000000000', description: 'Reach 1,000,000,000 coins' },
  { id: 'teachers-pet', name: 'Teachers pet', color: '#facc15', requirement: 'teacher-rarities', description: 'Obtain Mrs Joseph Mcglashan, Mr Vaughan, Mrs Bradley, and Mrs Croft' },
];

const SILVER_SHINE_TITLE_IDS = new Set(['billionaire', 'this-is-my-year']);

const CODE_REWARDS = {
  'THETHREEQUEL': { title: 'veteran', coins: 0 }
};

// ==================== GAME STATE ====================
let currentUser = null;
let currentHeadlineConfig = { active: false, text: '', label: 'NOTICE', detail: '', color: '#eff6ff', speed: 18 };
let isEnteringDimension = false;
let eventVisualLayer = null;
let cameraShakeTimer = null;
let cameraShakeEndTimer = null;
let diveCooldownTimer = null;
let diveRetryTimer = null;
let diveCollectPending = false;
let autoRollTimer = null;
let riftMoveFrame = null;
let riftLastMoveSentAt = 0;
let riftLastNpcButton = null;
let riftDashUntil = 0;
let riftDashCooldownUntil = 0;
let riftDashDirection = { x: 0, y: 1 };
let riftLastMoveDirection = { x: 0, y: 1 };
const riftHeldKeys = new Set();
const riftState = {
  profile: null,
  shop: [],
  shopCategory: 'weapons',
  quests: [],
  quest: null,
  roster: [],
  partyId: null,
  party: null,
  position: { x: 50, y: 82 },
  mapDestination: null,
  positionSynced: false,
  velocity: { x: 0, y: 0 },
  serverCorrection: null,
  battle: null,
  battlePosition: { x: 50, y: 82 },
  battleHealth: 100,
  abilityCooldownUntil: 0,
  raid: null,
  raidCountdownToken: null,
  lastPatternPulse: 0,
  projectileElements: new Map()
};
let gameState = {
  activeEffects: {},
  diveServerOffset: 0,
  currentDimension: null,
  rotatingShopIndex: 0,
  shopNextRestockAt: 0,
  shopServerOffset: 0,
  shopRotationSlot: null,
  shopRefreshPending: false,
  shopRetryAt: 0,
  dive: null,
  deathSeaUnlocked: false,
  portalFragments: 0,
  seaEssence: 0,
  portalUnlocked: false,
  seaRealmUnlocked: false,
  forgeRealmUnlocked: false,
  riftRealmUnlocked: false,
  autoRollEnabled: false,
  userTitles: [],
  activeTitle: null,
  potionInventory: { luck: 0, 'luck-ii': 0, coin: 0, 'coin-ii': 0, 'finn-potion': 0, speed: 0 },
  itemInventory: { fragments: 0, clovers: 0, essence: 0, molten_rock: 0, ancient_ore: 0, event_controller: 0, old_potato_sticker: 0, empty_vial: 0, treasure_chest: 0, x_ticket: 0, giant_present: 0 }
};

// ==================== TAGLINE CYCLING ====================
function typeText(text, element, speed = 45) {
  clearTimeout(taglineTimer);
  const run = ++taglineRun;
  let index = 0;
  element.classList.add('typing');
  element.textContent = '';

  function typeNextCharacter() {
    if (run !== taglineRun) return;
    if (index < text.length) {
      element.textContent += text.charAt(index);
      index += 1;
      taglineTimer = setTimeout(typeNextCharacter, speed);
      return;
    }

    element.classList.remove('typing');
    taglineTimer = setTimeout(nextTagline, 2200);
  }

  typeNextCharacter();
}

function nextTagline() {
  currentTaglineIndex = (currentTaglineIndex + 1) % taglines.length;
  const taglineElement = document.getElementById('tagline');
  if (taglineElement) {
    typeText(taglines[currentTaglineIndex], taglineElement);
  }
}

function initTagline() {
  currentTaglineIndex = 0;
  const taglineElement = document.getElementById('tagline');
  if (taglineElement) {
    typeText(taglines[currentTaglineIndex], taglineElement);
  }
}

// ==================== UTILITY FUNCTIONS ====================
function formatCoins(amount) {
  return Number(amount).toLocaleString();
}

function formatPlaytime(seconds) {
  const totalMinutes = Math.floor(Math.max(0, Number(seconds) || 0) / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes}m`;
}

function updatePlaytimeDisplay(seconds) {
  const totalSeconds = Math.max(0, Number(seconds) || 0);
  if (currentUser) currentUser.playtime_seconds = totalSeconds;
  const display = document.getElementById('settings-total-playtime');
  if (display) display.textContent = formatPlaytime(totalSeconds);
}
window.updatePlaytimeDisplay = updatePlaytimeDisplay;

function showPopup(message, type = 'success') {
  const popup = document.createElement('div');
  popup.className = 'popup';
  popup.textContent = message;
  if (type === 'error') {
    popup.style.background = 'rgba(239, 68, 68, 0.95)';
  } else if (/^(#|rgb|hsl)/i.test(type)) {
    popup.style.background = type;
  } else {
    popup.style.background = 'rgba(14, 165, 233, 0.95)';
  }
  document.body.appendChild(popup);
  setTimeout(() => popup.remove(), 3000);
}

function showRewardPopup(message) {
  const reward = document.createElement('div');
  reward.className = 'reward-pop';
  reward.textContent = message;
  document.body.appendChild(reward);
  setTimeout(() => reward.remove(), 1100);
}

function setLoading(button, isLoading, text = 'Loading...') {
  if (!button) return;
  if (isLoading && !button.dataset.defaultText) {
    button.dataset.defaultText = button.textContent;
  }
  button.disabled = isLoading;
  button.textContent = isLoading ? text : button.dataset.defaultText || button.textContent;
}

async function handleAPI(url, options = {}) {
  try {
    const body = options.body !== undefined
      ? (typeof options.body === 'string' ? options.body : JSON.stringify(options.body))
      : undefined;

    const response = await fetch(url, {
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      ...options,
      body
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (data.banned) showBanScreen(data.banReason);
      if (data.shutdown) setShutdownScreen(true, data.error);
      if (data.updated) setGameUpdatedScreen(true, data.error);
      return {
        ...data,
        success: false,
        error: data.error || data.message || `Request failed (${response.status})`,
        status: response.status,
        banned: data.banned || false,
        banReason: data.banReason || '',
        shutdown: data.shutdown || false
      };
    }
    return data;
  } catch (error) {
    console.error('API error:', error);
    return { success: false, error: 'Unable to contact server' };
  }
}

// ==================== POTION SYSTEM ====================
function updatePotionDisplay() {
  const container = document.getElementById('potion-effects');
  if (!container) return;

  const activeEffects = gameState.activeEffects || {};
  const cards = [];
  Object.entries(activeEffects).forEach(([type, effect]) => {
    const endTime = Number(effect?.endTime);
    const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
    if (remaining <= 0) {
      delete activeEffects[type];
      return;
    }
    const div = document.createElement('div');
    div.className = 'potion-effect-chip';
    const effectName = type === 'finn-luck' ? 'Finn Luck' : type === 'luck' ? 'Luck' : type === 'deep-luck' ? 'Deep Luck' : type === 'coin' ? 'Coins' : type === 'speed' ? 'Speed' : type;
    const multiplier = Math.max(1, Number(effect.multiplier) || 1);
    const name = document.createElement('strong');
    name.textContent = effectName;
    const value = document.createElement('span');
    value.textContent = `${multiplier}×`;
    const timer = document.createElement('small');
    timer.textContent = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`;
    div.setAttribute('aria-label', `${effectName} multiplier ${multiplier} times, ${timer.textContent} remaining`);
    div.append(name, value, timer);
    cards.push(div);
  });
  container.replaceChildren(...cards);
  container.classList.toggle('hidden', cards.length === 0);
}

function getPotionMultiplier(potionType) {
  const effect = gameState.activeEffects[potionType];
  return effect && Date.now() < effect.endTime ? Math.min(99, Math.max(1, Number(effect.multiplier) || 1)) : 1;
}

// ==================== SHOP SYSTEM ====================
function getRotatingShopItems() {
  return [ROTATING_SHOP_ITEMS[gameState.rotatingShopIndex]];
}

async function loadShopRotation() {
  if (gameState.shopRefreshPending) return;
  gameState.shopRefreshPending = true;
  const response = await handleAPI('/api/shop/rotation');
  const rotation = response.rotation;
  const itemIndex = ROTATING_SHOP_ITEMS.findIndex(item => item.name === rotation?.name);
  if (!response.success || !rotation || itemIndex < 0) {
    gameState.shopRetryAt = Date.now() + 5000;
    gameState.shopRefreshPending = false;
    return;
  }

  const previousSlot = gameState.shopRotationSlot;
  let storedSlot = null;
  try {
    const value = Number(localStorage.getItem('rng3-shop-rotation-slot'));
    if (Number.isSafeInteger(value)) storedSlot = value;
  } catch {}
  gameState.rotatingShopIndex = itemIndex;
  gameState.shopNextRestockAt = Number(rotation.nextRestockAt);
  gameState.shopServerOffset = Number(rotation.serverTime) - Date.now();
  gameState.shopRotationSlot = Number(rotation.slot);
  gameState.shopRetryAt = 0;
  try {
    localStorage.setItem('rng3-shop-rotation-slot', String(gameState.shopRotationSlot));
  } catch {}
  renderRotatingShopItems();

  const rotationChanged = previousSlot !== null
    ? gameState.shopRotationSlot > previousSlot
    : storedSlot !== null && gameState.shopRotationSlot > storedSlot;
  if (rotationChanged && currentUser) showShopRestockNotice(ROTATING_SHOP_ITEMS[itemIndex]);
  gameState.shopRefreshPending = false;
  updateShopTimer();
}

function updateShopTimer() {
  const timer = document.getElementById('shop-timer');
  if (!timer) return;
  if (!gameState.shopNextRestockAt) {
    timer.textContent = 'Syncing';
    if (currentUser && Date.now() >= gameState.shopRetryAt) loadShopRotation();
    return;
  }
  const remainingMilliseconds = Math.max(0, gameState.shopNextRestockAt - (Date.now() + gameState.shopServerOffset));
  const remaining = Math.ceil(remainingMilliseconds / 1000);
  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  timer.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
  if (remainingMilliseconds <= 0 && Date.now() >= gameState.shopRetryAt) loadShopRotation();
}

function showShopRestockNotice(item) {
  document.querySelector('.shop-restock-notice')?.remove();
  const notice = document.createElement('aside');
  notice.className = 'shop-restock-notice';
  notice.setAttribute('role', 'status');
  const kicker = document.createElement('span');
  kicker.textContent = 'SHOP RESTOCKED';
  const detail = document.createElement('strong');
  detail.textContent = `${item.name} is now in stock`;
  const dismiss = document.createElement('button');
  dismiss.type = 'button';
  dismiss.className = 'shop-restock-dismiss';
  dismiss.setAttribute('aria-label', 'Dismiss shop restock notice');
  dismiss.textContent = '×';
  dismiss.addEventListener('click', () => notice.remove());
  notice.append(kicker, detail, dismiss);
  document.body.appendChild(notice);
  setTimeout(() => notice.remove(), 12000);
}

function renderRotatingShopItems() {
  const rotatingDiv = document.getElementById('rotating-items');
  if (!rotatingDiv) return;
  rotatingDiv.innerHTML = '';
  getRotatingShopItems().forEach(item => {
    const card = document.createElement('div');
    card.className = 'shop-item';
    const emoji = item.name.includes('Fragment') ? '🔮' : item.name.includes('Clover') ? '🍀' : item.name.includes('Rock') ? '🌋' : item.name.includes('Ore') ? '⛏️' : '💧';
    const itemKey = { 'Portal Fragment': 'fragments', 'Clover Leaf': 'clovers', 'Sea Essence': 'essence', 'Molten Rock': 'molten_rock', 'Ancient Ore': 'ancient_ore' }[item.name];
    const owned = Number(gameState.itemInventory[itemKey]) || 0;
    const affordable = Boolean(currentUser && Number(currentUser.coins) >= item.cost);
    card.classList.toggle('is-affordable', affordable);
    card.innerHTML = `
      <h4 class="shop-item-name">${emoji} ${item.name}</h4>
      <p class="shop-item-price">🪙 ${formatCoins(item.cost)} coins</p>
      <small class="shop-item-chance">20% chance per restock</small>
      <small class="shop-item-owned">Owned · ${owned}</small>
      <button class="potion-buy-btn shop-item-buy" ${affordable ? '' : 'disabled'}>${affordable ? 'Buy item' : 'Not enough coins'}</button>
    `;
    card.querySelector('.shop-item-buy')?.addEventListener('click', () => {
      buyShopItem(item.name);
    });
    rotatingDiv.appendChild(card);
  });
}

function renderShopGuide() {
  const guide = document.getElementById('rotating-shop-guide-items');
  if (!guide) return;
  guide.innerHTML = '';
  ROTATING_SHOP_ITEMS.forEach(item => {
    const row = document.createElement('div');
    row.className = 'shop-guide-item';
    const name = document.createElement('strong');
    name.textContent = item.name;
    const price = document.createElement('span');
    price.textContent = `${formatCoins(item.cost)} coins · 20% per restock`;
    row.append(name, price);
    guide.appendChild(row);
  });
}

function renderShop() {
  updateShopTimer();
  renderRotatingShopItems();

  const potionsDiv = document.getElementById('potions-list');
  if (potionsDiv) {
    potionsDiv.innerHTML = '';
    Object.entries(POTIONS).filter(([, potion]) => !potion.craftOnly).forEach(([key, potion]) => {
      const card = document.createElement('div');
      card.className = 'potion-card';
      const emoji = key.startsWith('luck') ? '🍀' : key === 'coin' ? '🪙' : '⚡';
      card.innerHTML = `
        <h4>${emoji} ${potion.name}</h4>
        <p>${potion.multiplier}x ${potion.effect} • ${potion.duration}s duration</p>
        <div class="potion-stats">
          <span>⚡ +${potion.multiplier}x ${potion.effect}</span>
          <span>⏱️ ${potion.duration}s active</span>
        </div>
        <div class="potion-cost">${potion.vialCost ? `🧪 ${potion.vialCost} Empty Vial · ` : ''}🪙 ${formatCoins(potion.cost)} coins</div>
        <div class="potion-purchase-controls">
          <button class="potion-buy-btn potion-buy">${potion.vialCost ? 'Craft' : 'Buy Now'}</button>
          <label class="potion-bulk-quantity">Qty<input class="potion-bulk-quantity-input" type="number" min="2" max="99" value="10" aria-label="Bulk quantity for ${potion.name}"></label>
          <button class="potion-buy-btn potion-bulk-buy">Bulk Buy</button>
        </div>
      `;
      card.querySelector('.potion-buy')?.addEventListener('click', () => buyPotion(key));
      card.querySelector('.potion-bulk-buy')?.addEventListener('click', () => {
        buyPotion(key, Number(card.querySelector('.potion-bulk-quantity-input')?.value));
      });
      potionsDiv.appendChild(card);
    });
  }
}

function setupShopViewSwitch() {
  document.querySelectorAll('[data-shop-view]').forEach(button => {
    if (button.dataset.bound) return;
    button.addEventListener('click', () => {
      const selectedView = button.dataset.shopView;
      document.querySelectorAll('[data-shop-view]').forEach(tab => {
        const active = tab.dataset.shopView === selectedView;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-pressed', String(active));
      });
      document.querySelectorAll('[data-shop-panel]').forEach(panel => {
        panel.classList.toggle('hidden', panel.dataset.shopPanel !== selectedView);
      });
    });
    button.dataset.bound = 'true';
  });
}

function buyPotion(potionType, quantity = 1) {
  const potion = POTIONS[potionType];
  if (!potion || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99) {
    showPopup('Choose a quantity from 1 to 99.', 'error');
    return;
  }

  const totalCost = potion.cost * quantity;
  const totalVialCost = (potion.vialCost || 0) * quantity;
  if (!currentUser || currentUser.coins < totalCost) {
    showPopup('Not enough coins!', 'error');
    return;
  }
  if ((Number(currentUser.items?.empty_vial) || 0) < totalVialCost) {
    showPopup(`Requires ${totalVialCost} Empty Vial to craft ${potion.name}.`, 'error');
    return;
  }

  handleAPI('/api/buy-potion', { method: 'POST', body: { potionType, quantity } }).then(response => {
    if (response.success) {
      currentUser = response.user;
      gameState.potionInventory = currentUser.potions || { luck: 0, 'luck-ii': 0, coin: 0, speed: 0 };
      updateUI(currentUser);
      showPopup(`Purchased ${quantity} × ${potion.name}! Added to inventory.`);
    } else {
      showPopup(response.error || 'Purchase failed', 'error');
    }
  });
}

function usePotion(potionType) {
  if (!currentUser || (currentUser.potions?.[potionType] || 0) <= 0) {
    showPopup('No potion available to use.', 'error');
    return;
  }

  handleAPI('/api/use-potion', { method: 'POST', body: { potionType } }).then(response => {
    if (response.success) {
      currentUser = response.user;
      gameState.potionInventory = currentUser.potions || { luck: 0, 'luck-ii': 0, coin: 0, speed: 0 };
      updateUI(currentUser);
      showPopup(potionType === 'coin-ii'
        ? 'Coin Potion II used. Coin effects can now stack up to 9×.'
        : `${POTIONS[potionType].name} used. Matching ${POTIONS[potionType].effect} effects stack.`);
    } else {
      showPopup(response.error || 'Unable to use potion', 'error');
    }
  });
}

function buyShopItem(itemName) {
  const item = ROTATING_SHOP_ITEMS.find(i => i.name === itemName);
  if (!item || !currentUser || currentUser.coins < item.cost) {
    showPopup('Not enough coins!', 'error');
    return;
  }
  
  handleAPI('/api/buy-shop-item', { method: 'POST', body: { itemName } }).then(response => {
    if (response.success) {
      currentUser = response.user;
      gameState.itemInventory = currentUser.items || {};
      updateUI(currentUser);
      renderShop();
      showPopup(`Purchased ${itemName}!`);
    } else {
      if (response.status === 409) loadShopRotation();
      showPopup(response.error || 'Purchase failed', 'error');
    }
  });
}

// ==================== TITLE SYSTEM ====================
function renderTitleName(title) {
  return escapeHtml(title.name);
}

function renderTitles() {
  const listDiv = document.getElementById('titles-list');
  const availDiv = document.getElementById('titles-available');

  if (listDiv) {
    listDiv.innerHTML = gameState.userTitles.length ? '' : '<p style="color: rgba(241,245,249,0.7); text-align: center; padding: 20px;">No titles yet. Complete requirements to unlock.</p>';
    gameState.userTitles.forEach(titleId => {
      const title = TITLES.find(t => t.id === titleId);
      if (!title) return;
      const card = document.createElement('div');
      card.className = 'title-card active';
      card.style.borderColor = title.color;
      card.style.animation = 'titleEntry 0.5s ease-out';
      card.innerHTML = `
        <div class="title-name" style="color: ${title.color}; font-size: 1.15rem;">${renderTitleName(title)}</div>
        <div class="title-status" style="font-size: 0.85rem;">Unlocked</div>
        <div class="title-requirement">Requirement: ${escapeHtml(title.description)}</div>
        ${gameState.activeTitle === titleId ? '<button class="btn" style="font-size:0.8rem; padding:6px;" disabled>(Active)</button>' : '<button class="btn title-equip" style="font-size:0.8rem; padding:6px;">Equip</button>'}
      `;
      card.querySelector('.title-equip')?.addEventListener('click', () => setActiveTitle(titleId));
      listDiv.appendChild(card);
    });
  }

  if (availDiv) {
    availDiv.innerHTML = '';
    TITLES.forEach(title => {
      if (gameState.userTitles.includes(title.id)) return;
      const card = document.createElement('div');
      card.className = 'title-card';
      card.style.borderColor = title.color;
      card.style.opacity = '0.6';
      card.innerHTML = `
        <div class="title-name" style="color: ${title.color};">${renderTitleName(title)}</div>
        <div class="title-status" style="font-size: 0.85rem;">${title.description}</div>
      `;
      availDiv.appendChild(card);
    });
  }
}

let activeInboxFolder = 'inbox';
let inboxRecipientsLoaded = false;
let inboxLoadVersion = 0;

function setInboxUnreadCount(count) {
  const badge = document.getElementById('inbox-tab-badge');
  const button = document.getElementById('open-inbox-btn');
  if (!badge || !button) return;
  const unreadCount = Math.max(0, Number(count) || 0);
  badge.dataset.count = String(unreadCount);
  badge.textContent = unreadCount > 99 ? '99+' : String(unreadCount);
  badge.hidden = unreadCount === 0;
  button.classList.toggle('has-unread', unreadCount > 0);
}

async function loadInboxRecipients() {
  const select = document.getElementById('inbox-recipient');
  if (!select || inboxRecipientsLoaded) return;
  const response = await handleAPI('/api/inbox/recipients');
  if (!response.success) return;
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Select a player';
  select.replaceChildren(placeholder, ...response.usernames.map(username => {
    const option = document.createElement('option');
    option.value = username;
    option.textContent = username;
    return option;
  }));
  inboxRecipientsLoaded = true;
}

function openInboxPanel() {
  const inboxPane = document.getElementById('inbox-tab');
  const button = document.getElementById('open-inbox-btn');
  if (inboxPane?.classList.contains('active') && !inboxPane.classList.contains('hidden')) {
    const inventoryTab = document.querySelector('[data-tab="inventory"]');
    inventoryTab?.click();
    button?.setAttribute('aria-expanded', 'false');
    return;
  }
  document.querySelectorAll('.content-tab').forEach(tab => tab.classList.remove('active'));
  document.querySelectorAll('.tab-pane').forEach(pane => {
    pane.classList.remove('active');
    pane.classList.add('hidden');
  });
  inboxPane?.classList.remove('hidden');
  inboxPane?.classList.add('active');
  button?.setAttribute('aria-expanded', 'true');
  loadInboxRecipients();
  loadInbox('inbox');
}

function renderInboxGiftOptions(giftType) {
  const fieldset = document.getElementById('inbox-gift-fields');
  const keySelect = document.getElementById('inbox-gift-key');
  const amountInput = document.getElementById('inbox-gift-amount');
  if (!fieldset || !keySelect || !amountInput) return;
  fieldset.hidden = giftType === 'none';
  fieldset.classList.toggle('coins-gift', giftType === 'coins');
  const keyLabel = keySelect.closest('label');
  if (keyLabel) keyLabel.hidden = giftType === 'coins';
  const options = giftType === 'item'
    ? [
      ['fragments', 'Portal Fragment'], ['clovers', 'Clover Leaf'], ['essence', 'Sea Essence'],
      ['light_essence', 'Light Essence'], ['finn_energy', 'Finn Energy'],
      ['molten_rock', 'Molten Rock'], ['ancient_ore', 'Ancient Ore'], ['event_controller', 'Event Controller'],
      ['old_potato_sticker', 'Old Potato Sticker'], ['empty_vial', 'Empty Vial'], ['treasure_chest', 'Treasure Chest'],
      ['x_ticket', 'The X Ticket'], ['giant_present', 'Giant Present']
    ]
    : giftType === 'potion'
      ? Object.entries(POTIONS).map(([key, potion]) => [key, potion.name])
      : giftType === 'rarity'
        ? [...new Map([...rarityOptions, ...globalOptions, ...halloweenRarities, ...diveGlobalOptions]
          .filter(rarity => !rarity.isItem)
          .map(rarity => [rarity.key, [rarity.key, rarity.name]])).values()]
        : [];
  keySelect.innerHTML = options.map(([key, name]) => `<option value="${escapeHtml(key)}">${escapeHtml(name)}</option>`).join('');
  keySelect.disabled = giftType === 'coins' || giftType === 'none';
  amountInput.max = giftType === 'coins' ? String(Number.MAX_SAFE_INTEGER) : '99';
  amountInput.value = '1';
}

async function loadInbox(folder = activeInboxFolder) {
  activeInboxFolder = folder === 'sent' ? 'sent' : 'inbox';
  const requestedFolder = activeInboxFolder;
  const loadVersion = ++inboxLoadVersion;
  const response = await handleAPI(`/api/inbox?folder=${requestedFolder}`);
  if (loadVersion !== inboxLoadVersion || requestedFolder !== activeInboxFolder) return;
  if (!response.success) {
    if (response.status !== 401) showPopup(response.error || 'Unable to load inbox.', 'error');
    return;
  }

  if (activeInboxFolder === 'inbox') setInboxUnreadCount(0);
  document.querySelectorAll('[data-inbox-folder]').forEach(button => {
    const active = button.dataset.inboxFolder === activeInboxFolder;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });

  const list = document.getElementById('inbox-list');
  if (!list) return;
  if (!response.messages.length) {
    const emptyState = document.createElement('div');
    emptyState.className = 'inbox-empty';
    emptyState.textContent = requestedFolder === 'sent' ? 'No sent messages yet.' : 'Your inbox is empty.';
    list.replaceChildren(emptyState);
    return;
  }

  const giftNames = {
    fragments: 'Portal Fragment', clovers: 'Clover Leaf', essence: 'Sea Essence', light_essence: 'Light Essence', finn_energy: 'Finn Energy', molten_rock: 'Molten Rock',
    ancient_ore: 'Ancient Ore', event_controller: 'Event Controller', old_potato_sticker: 'Old Potato Sticker',
    empty_vial: 'Empty Vial', treasure_chest: 'Treasure Chest', x_ticket: 'The X Ticket', giant_present: 'Giant Present',
    '17-news': '17 News', '17-news-reborn': '17 News Reborn', 'the-daily-ellerslilian': 'The Daily Ellerslilian',
    'daniel-poole': 'Daniel Poole', 'dominik-procter': 'Dominik Procter', 'gabe-muir': 'Gabe Muir',
    'inesh-jayasinghe': 'Inesh Jayasinghe', 'leo-thacker': 'Leo Thacker', 'sam-whitworth': 'Sam Whitworth',
    'john-tan': 'John Tan', 'rison-pandigama': 'Rison Pandigama', 'atticus-lok': 'Atticus Lok',
    'baxter-walter': 'Baxter Walter', 'mr-fermanski': 'Mr Fernanski', 'ellerslie-schoolcast': 'Ellerslie Schoolcast',
    'the-ceo': 'The CEO', 'mrs-joseph-mcglashan': 'Mrs Joseph Mcglashan', 'fisher-baxter': 'Fisher Baxter',
    sharky: 'Sharky', 'lord-crinkle': 'Lord Crinkle', 'mr-butler': 'Mr Butler', santa: 'Santa'
  };
  const messageCards = document.createDocumentFragment();
  response.messages.forEach(message => {
    const card = document.createElement('article');
    card.className = 'inbox-message-card';
    const otherUser = message.otherUser || (requestedFolder === 'sent' ? message.recipient : message.sender);
    const otherLabel = requestedFolder === 'sent' ? `To ${otherUser}` : `From ${otherUser}`;
    const date = formatChatTimestamp(message.createdAt);
    const hasGift = message.giftType && Number(message.giftAmount) > 0;
    const giftName = message.giftType === 'coins'
      ? `${formatCoins(message.giftAmount)} coins`
      : message.giftType === 'item'
        ? `${message.giftAmount} × ${giftNames[message.giftKey] || message.giftKey}`
        : message.giftType === 'potion'
          ? `${message.giftAmount} × ${POTIONS[message.giftKey]?.name || message.giftKey}`
          : message.giftType === 'rarity'
            ? `${message.giftAmount} × ${giftNames[message.giftKey] || message.giftKey}`
          : '';
    card.innerHTML = `
      <div class="inbox-message-head"><strong>${escapeHtml(otherLabel)}</strong><time>${escapeHtml(date)}</time></div>
      ${message.message ? `<div class="inbox-message-copy">${escapeHtml(message.message)}</div>` : ''}
      ${hasGift ? `<div class="inbox-gift-note">Gift ${message.claimedAt ? 'claimed' : 'waiting to be claimed'}: ${escapeHtml(giftName)}</div>` : ''}
    `;
    if (hasGift && !message.claimedAt && requestedFolder === 'inbox') {
      const claimButton = document.createElement('button');
      claimButton.className = 'btn inbox-claim-button';
      claimButton.type = 'button';
      claimButton.textContent = 'Claim gift';
      claimButton.addEventListener('click', () => claimInboxGift(message.id, claimButton));
      card.appendChild(claimButton);
    }
    messageCards.appendChild(card);
  });
  list.replaceChildren(messageCards);
}

async function claimInboxGift(messageId, button) {
  setLoading(button, true, 'Claiming...');
  const response = await handleAPI(`/api/inbox/${encodeURIComponent(messageId)}/claim`, { method: 'POST' });
  if (!response.success) {
    showPopup(response.error || 'Unable to claim this gift.', 'error');
    setLoading(button, false);
    return;
  }
  currentUser = response.user || currentUser;
  if (currentUser) updateUI(currentUser);
  showPopup('Gift claimed and added to your inventory.');
  const card = button.closest('.inbox-message-card');
  const giftNote = card?.querySelector('.inbox-gift-note');
  if (giftNote) giftNote.textContent = giftNote.textContent.replace('Gift waiting to be claimed:', 'Gift claimed:');
  button.remove();
}

async function refreshInboxBadge() {
  const response = await handleAPI('/api/inbox?folder=inbox&preview=1');
  if (!response.success) return;
  setInboxUnreadCount(response.unreadCount);
}

function formatRecapPlaytime(seconds) {
  const totalMinutes = Math.floor((Number(seconds) || 0) / 60);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  return days ? `${days}d ${hours}h ${minutes}m` : `${Math.floor(totalMinutes / 60)}h ${minutes}m`;
}

function renderPlayerRecap(data) {
  const content = document.getElementById('player-recap-content');
  if (!content) return;
  const stats = data.stats;
  const statCards = [
    ['Total rolls', Number(stats.rolls).toLocaleString()],
    ['Coins', formatCoins(stats.coins)],
    ['Time played', formatRecapPlaytime(stats.playtimeSeconds)],
    ['Rarity drops', Number(stats.rarityDrops).toLocaleString()],
    ['Unique rarities', `${Number(stats.uniqueRarities).toLocaleString()} / ${data.totalRarities}`],
    ['Inventory value', formatCoins(stats.inventoryValue)],
    ['Titles earned', Number(stats.titles).toLocaleString()],
    ['Items owned', Number(stats.items).toLocaleString()],
    ['Potions owned', Number(stats.potions).toLocaleString()]
  ];
  const comparisons = [
    `Top ${stats.topRollsPercent}% of players by rolls`,
    `Top ${stats.topCoinsPercent}% of players by coins`,
    `Top ${stats.topPlaytimePercent}% of players by time played`,
    `Top ${stats.topCollectionPercent}% of players by rarity collection`,
    `Compared with ${Number(data.population).toLocaleString()} player${data.population === 1 ? '' : 's'}`
  ];
  const collectionRows = data.rarities.map(rarity => {
    const owners = Number(rarity.ownersPercent) === 0 ? '<1' : Number(rarity.ownersPercent).toLocaleString();
    return `<div class="recap-rarity-row"><span>${escapeHtml(rarity.name)} ×${Number(rarity.count).toLocaleString()}</span><span>${owners}% of players have this · ${Number(rarity.chance).toLocaleString(undefined, { maximumFractionDigits: 3 })}% roll chance</span></div>`;
  }).join('');
  const itemNames = {
    fragments: 'Portal Fragments', clovers: 'Clover Leaves', essence: 'Sea Essence', light_essence: 'Light Essence',
    finn_energy: 'Finn Energy', molten_rock: 'Molten Rock', ancient_ore: 'Ancient Ore',
    event_controller: 'Event Controllers', old_potato_sticker: 'Old Potato Stickers',
    empty_vial: 'Empty Vials', treasure_chest: 'Treasure Chests', x_ticket: 'X Tickets', giant_present: 'Giant Presents'
  };
  const ownedItems = Object.entries(data.itemInventory)
    .filter(([key, count]) => key !== 'update_9_present_granted' && Number(count) > 0)
    .map(([key, count]) => `<li>${escapeHtml(itemNames[key] || key)}: ${Number(count).toLocaleString()}</li>`)
    .join('') || '<li>None yet</li>';
  const ownedPotions = Object.entries(data.potionInventory)
    .filter(([, count]) => Number(count) > 0)
    .map(([key, count]) => `<li>${escapeHtml(POTIONS[key]?.name || key)}: ${Number(count).toLocaleString()}</li>`)
    .join('') || '<li>None yet</li>';
  const earnedTitles = data.titles.map(titleId => {
    const title = TITLES.find(candidate => candidate.id === titleId);
    return `<li>${escapeHtml(title?.name || titleId)}</li>`;
  }).join('') || '<li>None yet</li>';
  const rarestFinds = data.rarities.slice(0, 5).map(rarity => {
    const percent = Number(rarity.ownersPercent) === 0 ? '<1' : Number(rarity.ownersPercent).toLocaleString();
    return `<div class="recap-comparison">Only ${percent}% of players have ${escapeHtml(rarity.name)} · ${Number(rarity.count).toLocaleString()} owned</div>`;
  }).join('') || '<div class="recap-comparison">Your next rarity discovery is waiting!</div>';
  const accountAge = currentUser?.accountAge && currentUser.accountAge !== '-' ? currentUser.accountAge : 'New player';
  content.className = '';
  content.innerHTML = `
    <div class="recap-summary-grid">${statCards.map(([label, value]) => `<div class="recap-stat"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`).join('')}</div>
    <section class="recap-section"><h3>Your place in the community</h3><div class="recap-compare-grid">${comparisons.map(text => `<div class="recap-comparison">${escapeHtml(text)}</div>`).join('')}</div></section>
    <section class="recap-section"><h3>Your rarest finds</h3><div class="recap-compare-grid">${rarestFinds}</div></section>
    <details class="recap-section"><summary>Full rarity collection (${data.rarities.length})</summary><div class="recap-collection-list">${collectionRows || '<div class="recap-rarity-row">No rarities collected yet.</div>'}</div></details>
    <section class="recap-section"><h3>Your account</h3><div class="recap-comparison">${escapeHtml(currentUser?.username || 'Player')} · Joined ${escapeHtml(accountAge)} · Realms: Portal, Sea, Forge, and Rift</div><div class="recap-assets">
      <div class="recap-section"><h3>Items</h3><ul>${ownedItems}</ul></div>
      <div class="recap-section"><h3>Potions</h3><ul>${ownedPotions}</ul></div>
      <div class="recap-section"><h3>Titles</h3><ul>${earnedTitles}</ul></div>
    </div></section>`;
}

async function openPlayerRecap() {
  const overlay = document.getElementById('player-recap-overlay');
  const content = document.getElementById('player-recap-content');
  if (!overlay || !content) return;
  overlay.classList.remove('hidden');
  content.className = 'recap-loading';
  content.textContent = 'Loading your year...';
  const response = await handleAPI('/api/recap');
  if (!response.success) {
    content.textContent = response.error || 'Unable to load your recap.';
    return;
  }
  renderPlayerRecap(response);
}

function closePlayerRecap() {
  document.getElementById('player-recap-overlay')?.classList.add('hidden');
}

async function handleIncomingInboxMessage(message) {
  const inboxTab = document.getElementById('inbox-tab');
  const inboxIsOpen = inboxTab?.classList.contains('active') && !inboxTab.classList.contains('hidden') && activeInboxFolder === 'inbox';
  if (inboxIsOpen) {
    await loadInbox('inbox');
    return;
  }
  const badge = document.getElementById('inbox-tab-badge');
  const count = (Number(badge?.dataset.count) || 0) + 1;
  setInboxUnreadCount(count);
  showPopup(`New inbox message from ${message?.sender || 'a player'}.`);
}

window.loadInbox = loadInbox;
window.refreshInboxBadge = refreshInboxBadge;
window.handleIncomingInboxMessage = handleIncomingInboxMessage;
window.getCurrentGameUsername = () => currentUser?.username || '';
window.getCurrentGameUser = () => currentUser;
window.refreshCurrentGameUser = async () => {
  const response = await handleAPI('/api/session');
  if (response.success && response.user) {
    updateUI(response.user);
  } else if (currentUser) {
    throw new Error(response.error || 'Unable to refresh player inventory.');
  }
};
window.updateGameUser = user => {
  if (!user) return;
  updateUI(user);
};

async function setActiveTitle(titleId) {
  const title = TITLES.find(t => t.id === titleId);
  if (!title) {
    showPopup('Unable to activate title.', 'error');
    return;
  }
  const response = await handleAPI('/api/set-active-title', { method: 'POST', body: { titleId } });
  if (response.success && response.user) {
    currentUser = response.user;
    gameState.activeTitle = response.user.active_title;
    renderTitles();
    updateUI(currentUser);
    showPopup(`Active title set to ${title.name}`);
  } else {
    showPopup(response.error || 'Unable to set active title', 'error');
  }
}

function checkTitleUnlocks(user) {
  if (!user) return;
  const existing = new Set(gameState.userTitles);
  if (user.is_admin) {
    existing.add('owner');
  }
  if (user.coins >= 1000000) {
    existing.add('millionaire');
  }
  if (user.coins > 10000000) existing.add('multi-millionaire');
  if (user.coins >= 1000000000) existing.add('billionaire');
  if (Number(user.coins) >= 1000000000000) existing.add('worlds-richest');
  if (user.portal_unlocked) {
    existing.add('portalmancer');
  }
  const rarities = user.inventory?.rarities || {};
  const rarityTotal = Object.values(rarities).reduce((sum, count) => sum + (Number(count) || 0), 0);
  if ((Number(user.spins) || 0) >= 1000) existing.add('locked-in');
  if ((Number(user.spins) || 0) >= 5000) existing.add('endless-frequency');
  if ((Number(user.spins) || 0) > 10000) existing.add('willpower');
  if ((Number(user.spins) || 0) >= 26000) existing.add('this-is-my-year');
  if ((Number(user.spins) || 0) >= 1000000) existing.add('to-the-stars');
  if ((Number(rarities['year-7']) || 0) >= 50 && (Number(rarities['year-8']) || 0) >= 50) existing.add('senior');
  if ((Number(rarities['lord-finn']) || 0) >= 3) existing.add('the-beginning');
  if (rarityTotal >= 10) existing.add('collector');
  if ([...globalOptions, ...diveGlobalOptions, ...halloweenRarities].some(rarity => Number(rarities[rarity.key]) > 0)) existing.add('global-headliner');
  if (['mrs-joseph-mcglashan', 'mr-vaughan', 'mrs-bradley', 'mrs-croft'].every(key => Number(rarities[key]) > 0)) existing.add('teachers-pet');
  if ((Number(user.items?.old_potato_sticker) || 0) >= 1) existing.add('potato');
  if (user.sea_realm_unlocked) existing.add('tidekeeper');
  gameState.userTitles = Array.from(existing);
}

// ==================== PORTAL SYSTEM ====================
function setupPortalUI() {
  const lockBtn = document.getElementById('portal-lock');
  if (lockBtn && !lockBtn.dataset.bound) {
    lockBtn.addEventListener('click', event => {
      event.stopPropagation();
      tryUnlockPortal();
    });
    lockBtn.addEventListener('keydown', event => event.stopPropagation());
    lockBtn.dataset.bound = 'true';
  }

  const portalBtn = document.querySelector('.portal-base');
  if (portalBtn && !portalBtn.dataset.bound) {
    portalBtn.addEventListener('click', showDimensions);
    portalBtn.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        showDimensions();
      }
    });
    portalBtn.dataset.bound = 'true';
  }

  const unlockBtn = document.getElementById('unlock-portal-btn');
  if (unlockBtn && !unlockBtn.dataset.bound) {
    unlockBtn.addEventListener('click', tryUnlockPortal);
    unlockBtn.dataset.bound = 'true';
  }

  const realmAction = document.getElementById('sea-realm-action');
  if (realmAction && !realmAction.dataset.bound) {
    realmAction.addEventListener('click', enterOrUnlockSeaRealm);
    realmAction.dataset.bound = 'true';
  }

  const forgeAction = document.getElementById('forge-realm-action');
  if (forgeAction && !forgeAction.dataset.bound) {
    forgeAction.addEventListener('click', enterOrUnlockForgeRealm);
    forgeAction.dataset.bound = 'true';
  }

  const riftAction = document.getElementById('rift-realm-action');
  if (riftAction && !riftAction.dataset.bound) {
    riftAction.addEventListener('click', enterOrUnlockRiftRealm);
    riftAction.dataset.bound = 'true';
  }

  const realmClose = document.getElementById('close-realm-selector');
  if (realmClose && !realmClose.dataset.bound) {
    realmClose.addEventListener('click', closeRealmSelector);
    realmClose.dataset.bound = 'true';
  }

  const realmSelector = document.getElementById('realm-selector');
  if (realmSelector && !realmSelector.dataset.escapeBound) {
    realmSelector.addEventListener('click', event => {
      if (event.target === realmSelector) closeRealmSelector();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !realmSelector.classList.contains('hidden')) closeRealmSelector();
    });
    realmSelector.dataset.escapeBound = 'true';
  }

  const redeemBtn = document.getElementById('redeem-btn');
  if (redeemBtn && !redeemBtn.dataset.bound) {
    redeemBtn.addEventListener('click', redeemCode);
    redeemBtn.dataset.bound = 'true';
  }
}

function tryUnlockPortal() {
  handleAPI('/api/unlock-portal', { method: 'POST' }).then(response => {
    if (response.success) {
      currentUser = response.user;
      gameState.itemInventory = currentUser.items || {};
      gameState.userTitles = currentUser.titles || [];
      gameState.portalUnlocked = true;
      updatePortalUI();

      // Screen fade effect
      const fade = document.createElement('div');
      fade.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:white;z-index:10000;opacity:0;transition:opacity 2s';
      document.body.appendChild(fade);
      setTimeout(() => fade.style.opacity = '1', 100);
      setTimeout(() => fade.style.opacity = '0', 2100);
      setTimeout(() => fade.remove(), 4100);

      showPopup('The Realm Portal is open. Every realm is free to enter.');
    } else {
      showPopup(response.error || 'Failed to unlock portal', 'error');
    }
  });
}

async function showDimensions() {
  renderRealmSelector();
  document.getElementById('realm-selector')?.classList.remove('hidden');
}

function closeRealmSelector() {
  document.getElementById('realm-selector')?.classList.add('hidden');
}

function getNextRiftReleaseTime() {
  return new Date(Date.UTC(2026, 10, 23, 9, 0, 0));
}

function renderRealmSelector() {
  const action = document.getElementById('sea-realm-action');
  const status = document.getElementById('sea-realm-status');
  if (!action || !status) return;
  const unlocked = gameState.seaRealmUnlocked;
  action.textContent = 'ENTER REALM';
  action.disabled = false;
  const cooldownMs = gameState.dive?.remaining === 0 ? Math.max(0, Number(gameState.dive.cooldownUntil) - Date.now()) : 0;
  const cooldownText = cooldownMs ? ` · New dive in ${formatDiveTime(cooldownMs)}` : '';
  status.textContent = `Free access for every player${cooldownText}`;
  const forgeAction = document.getElementById('forge-realm-action');
  const forgeStatus = document.getElementById('forge-realm-status');
  if (forgeAction) {
    forgeAction.textContent = 'ENTER FORGE';
    forgeAction.disabled = false;
  }
  if (forgeStatus) forgeStatus.textContent = 'Free access for every player';

  const riftAction = document.getElementById('rift-realm-action');
  const riftStatus = document.getElementById('rift-realm-status');
  if (riftAction) {
    riftAction.disabled = false;
    riftAction.textContent = 'ENTER RIFT REALM';
  }
  if (riftStatus) riftStatus.textContent = 'Free access for every player';
}

async function enterOrUnlockSeaRealm() {
  if (isEnteringDimension) return;
  const action = document.getElementById('sea-realm-action');
  isEnteringDimension = true;
  if (action) {
    action.disabled = true;
    action.textContent = gameState.seaRealmUnlocked ? 'ENTERING...' : 'UNLOCKING...';
  }
  try {
    if (!gameState.seaRealmUnlocked) {
      const unlock = await handleAPI('/api/realms/sea/unlock', { method: 'POST' });
      if (!unlock.success || !unlock.user) throw new Error(unlock.error || 'Unable to unlock Sea Realm.');
      currentUser = unlock.user;
      updateUI(currentUser);
    }

    const entry = await handleAPI('/api/enter-dimension', { method: 'POST', body: { dimension: 'deep-sea' } });
    if (!entry.success || !entry.user) throw new Error(entry.error || 'Unable to enter Sea Realm.');
    currentUser = entry.user;
    updateUI(currentUser);
    closeRealmSelector();
    enterDeepSea();
  } catch (error) {
    showPopup(error.message, 'error');
    renderRealmSelector();
  } finally {
    isEnteringDimension = false;
    renderRealmSelector();
  }
}

async function enterOrUnlockRiftRealm() {
  if (isEnteringDimension) return;
  isEnteringDimension = true;
  const action = document.getElementById('rift-realm-action');
  if (action) action.disabled = true;
  try {
    if (!gameState.riftRealmUnlocked) {
      const unlock = await handleAPI('/api/realms/rift/unlock', { method: 'POST' });
      if (!unlock.success || !unlock.user) throw new Error(unlock.error || 'Unable to unlock Rift Realm.');
      currentUser = unlock.user;
      updateUI(currentUser);
    }
    const entry = await handleAPI('/api/enter-dimension', { method: 'POST', body: { dimension: 'rift-realm' } });
    if (!entry.success || !entry.user) throw new Error(entry.error || 'Unable to enter Rift Realm.');
    currentUser = entry.user;
    updateUI(currentUser);
    const profileResponse = await handleAPI('/api/rift/profile');
    if (!profileResponse.success || !profileResponse.profile) throw new Error(profileResponse.error || 'Unable to load Rift progression.');
    riftState.profile = profileResponse.profile;
    riftState.shop = profileResponse.shop || [];
    riftState.raid = profileResponse.raid || null;
    riftState.quests = profileResponse.quests || [];
    riftState.quest = profileResponse.quest || null;
    closeRealmSelector();
    enterRiftRealm();
  } catch (error) {
    showPopup(error.message, 'error');
  } finally {
    isEnteringDimension = false;
    renderRealmSelector();
  }
}

function enterRiftRealm() {
  showRealmTransition('Rift Realm', 'enter', 'rift');
  document.body.classList.add('realm-active');
  document.getElementById('game-page')?.classList.add('hidden');
  document.getElementById('rift-realm-screen')?.classList.remove('hidden');
  gameState.currentDimension = 'rift-realm';
  riftState.position = { x: 50, y: 82 };
  riftState.mapDestination = null;
  riftState.positionSynced = false;
  riftState.battle = null;
  riftRenderProfile();
  riftRenderRaid(riftState.raid);
  riftRenderLobby();
  riftBindControls();
  if (!riftMoveFrame) riftMoveFrame = requestAnimationFrame(riftMovementFrame);
  window.emitRiftEvent?.('rift-join');
  window.updatePlayerActivity?.('Exploring the Rift Realm');
}

function exitRiftRealm() {
  if (riftMoveFrame) cancelAnimationFrame(riftMoveFrame);
  riftMoveFrame = null;
  riftHeldKeys.clear();
  riftDashUntil = 0;
  riftDashCooldownUntil = 0;
  window.emitRiftEvent?.('rift-leave');
  document.getElementById('rift-realm-screen')?.classList.add('hidden');
  document.body.classList.remove('realm-active');
  document.getElementById('rift-boss-arena')?.classList.add('hidden');
  document.getElementById('rift-result')?.classList.add('hidden');
  document.getElementById('game-page')?.classList.remove('hidden');
  gameState.currentDimension = null;
  riftState.battle = null;
  riftState.velocity = { x: 0, y: 0 };
  riftState.serverCorrection = null;
  window.updatePlayerActivity?.('At the RNG console');
  showRealmTransition('Rift Realm', 'leave', 'rift');
}

async function riftRefreshProfile() {
  const response = await handleAPI('/api/rift/profile');
  if (!response.success || !response.profile) throw new Error(response.error || 'Unable to refresh Rift progression.');
  riftState.profile = response.profile;
  riftState.shop = response.shop || riftState.shop;
  riftState.raid = response.raid || riftState.raid;
  riftState.quests = response.quests || riftState.quests;
  riftState.quest = response.quest || null;
  if (response.user) updateUI(response.user);
  riftRenderProfile();
  riftRenderRaid(riftState.raid);
  return response.profile;
}

function riftRenderProfile() {
  const profile = riftState.profile;
  if (!profile) return;
  const previousLevelXp = Math.max(0, (profile.level - 1) ** 2 * 150);
  const levelXp = Math.max(1, profile.nextLevelXp - previousLevelXp);
  const progress = Math.max(0, Math.min(100, ((profile.xp - previousLevelXp) / levelXp) * 100));
  const levelLabel = document.getElementById('rift-level-label');
  const profileLevel = document.getElementById('rift-profile-level');
  const xpFill = document.getElementById('rift-xp-fill');
  const xpLabel = document.getElementById('rift-xp-label');
  const coins = document.getElementById('rift-coin-count');
  const chests = document.getElementById('rift-chest-count');
  const stats = document.getElementById('rift-stats');
  const points = document.getElementById('rift-points-label');
  const chestButton = document.getElementById('rift-open-chest');
  if (levelLabel) levelLabel.textContent = `LEVEL ${profile.level}`;
  if (profileLevel) profileLevel.textContent = `Rift Level ${profile.level}`;
  if (xpFill) xpFill.style.width = `${progress}%`;
  if (xpLabel) xpLabel.textContent = `${profile.xp} / ${profile.nextLevelXp} XP`;
  if (coins) coins.textContent = `${profile.shards} Rift Shards`;
  if (chests) chests.textContent = `${profile.chests} Rift Chest${profile.chests === 1 ? '' : 's'}`;
  const hudShards = document.getElementById('rift-hud-shards');
  const hudChests = document.getElementById('rift-hud-chests');
  const convertBalance = document.getElementById('rift-convert-balance');
  if (hudShards) hudShards.textContent = `${profile.shards} Shards`;
  if (hudChests) hudChests.textContent = `${profile.chests} Chests`;
  if (convertBalance) convertBalance.textContent = `Available: ${profile.shards} Rift Shards`;
  riftUpdateConvertPreview();
  if (stats) {
    stats.replaceChildren();
    Object.entries(profile.stats).forEach(([name, value]) => {
      const card = document.createElement('span');
      card.className = 'rift-stat';
      const amount = document.createElement('b');
      amount.textContent = String(value);
      card.append(amount, document.createTextNode(name[0].toUpperCase() + name.slice(1)));
      stats.appendChild(card);
    });
  }
  if (points) points.textContent = `${profile.availablePoints} stat point${profile.availablePoints === 1 ? '' : 's'} available`;
  document.querySelectorAll('[data-rift-stat]').forEach(button => {
    button.disabled = profile.availablePoints < 1 || Number(profile.stats[button.dataset.riftStat]) >= 99;
  });
  if (chestButton) {
    chestButton.disabled = profile.chests < 1;
    chestButton.textContent = profile.chests ? `OPEN RIFT CHEST · ${profile.chests}` : 'NO RIFT CHESTS';
  }
  riftRenderQuests();
  const potions = document.getElementById('rift-owned-potions');
  if (potions) {
    potions.replaceChildren();
    const potionLabels = {
      rift_speed: 'Rift Speed',
      rift_luck: 'Rift Luck',
      rift_mixed: 'Rift Mixed',
      speed: 'Speed',
      luck: 'Luck'
    };
    Object.entries(profile.potions || {}).filter(([, count]) => Number(count) > 0).forEach(([key, count]) => {
      const button = document.createElement('button');
      button.className = 'btn';
      button.type = 'button';
      button.dataset.riftPotion = key;
      button.textContent = `USE ${potionLabels[key] || key} · ${count}`;
      potions.appendChild(button);
    });
    if (!potions.children.length) {
      const empty = document.createElement('small');
      empty.textContent = 'No Rift potions yet.';
      potions.appendChild(empty);
    }
  }
  riftRenderShop();
  riftUpdateAbilityButton();
}

function formatRiftCountdown(milliseconds) {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes ? `${minutes}m ${String(seconds).padStart(2, '0')}s` : `${seconds}s`;
}

function riftRenderRaid(raid) {
  riftState.raid = raid || null;
  riftState.raidCountdownToken = null;
  riftUpdateRaidCountdown();
}

function riftUpdateRaidCountdown() {
  const raid = riftState.raid;
  const banner = document.getElementById('rift-raid-banner');
  const status = document.getElementById('rift-raid-status');
  const healthLabel = document.getElementById('rift-raid-health-label');
  const healthFill = document.getElementById('rift-raid-hp-fill');
  const button = document.getElementById('rift-raid-join');
  if (!banner || !status || !button) return;
  const active = Boolean(raid?.active);
  const targetAt = active ? Number(raid.expiresAt) : Number(raid?.nextRaidAt || raid?.startsAt);
  const countdownTarget = Number.isFinite(targetAt) ? targetAt : Date.now() + 60000;
  const seconds = Math.max(0, Math.ceil((countdownTarget - Date.now()) / 1000));
  const survivesTimeout = active && Date.now() >= countdownTarget && Number(raid.maxHp) > 0 && Number(raid.hp) / Number(raid.maxHp) <= 0.5;
  const token = `${active}:${raid?.defeated}:${raid?.expired}:${seconds}:${survivesTimeout}`;
  if (token !== riftState.raidCountdownToken) {
    if (survivesTimeout) status.textContent = 'Titan reached half health · raid stays open until defeated';
    else if (active) status.textContent = `Titan is live · despawns in ${formatRiftCountdown(countdownTarget - Date.now())}`;
    else if (raid?.defeated) status.textContent = `Raid defeated · next arrival in ${formatRiftCountdown(countdownTarget - Date.now())}`;
    else if (raid?.expired) status.textContent = `Raid window closed · next arrival in ${formatRiftCountdown(countdownTarget - Date.now())}`;
    else status.textContent = `Next arrival in ${formatRiftCountdown(countdownTarget - Date.now())} · raid lasts 10 minutes`;
    riftState.raidCountdownToken = token;
  }
  banner.classList.toggle('is-active', active);
  const joined = Boolean(active && riftState.battle?.isRaid);
  button.disabled = !active || joined;
  button.textContent = joined ? 'IN THE RAID' : active ? 'JOIN RAID' : 'RAID SOON';
  if (healthLabel) {
    healthLabel.textContent = active && Number(raid.maxHp) > 0
      ? `${Math.max(0, Math.ceil(raid.hp)).toLocaleString()} / ${Math.ceil(raid.maxHp).toLocaleString()} HP`
      : 'Raid schedule';
  }
  if (healthFill) healthFill.style.width = active && Number(raid.maxHp) > 0 ? `${Math.max(0, Math.min(100, Number(raid.hp) / Number(raid.maxHp) * 100))}%` : '0%';
}

function riftUpdateAbilityButton(now = Date.now()) {
  const button = document.getElementById('rift-ability-button');
  if (!button) return;
  const ability = riftState.shop.find(item => item.key === riftState.profile?.ability);
  const active = Boolean(riftState.battle && riftState.battleHealth > 0 && ability);
  const cooldown = Math.max(0, riftState.abilityCooldownUntil - now);
  button.disabled = !active || cooldown > 0;
  button.textContent = !ability ? 'ABILITY · F' : cooldown > 0
    ? `${ability.name.toUpperCase()} · ${Math.ceil(cooldown / 1000)}s`
    : `${ability.name.toUpperCase()} · F`;
}

function riftUseAbility() {
  if (!riftState.battle || riftState.battleHealth <= 0) return;
  window.emitRiftEvent?.('rift-boss-ability', { battleId: riftState.battle.battleId });
}

function riftRenderShop() {
  const container = document.getElementById('rift-shop-items');
  if (!container) return;
  const tabs = document.getElementById('rift-shop-tabs');
  const ownerTab = tabs?.querySelector('[data-rift-shop-tab="owner"]');
  const adminTab = tabs?.querySelector('[data-rift-shop-tab="admin"]');
  const hasOwnerItems = riftState.shop.some(item => item.ownerOnly);
  const hasAdminItems = riftState.shop.some(item => item.adminOnly);
  ownerTab?.classList.toggle('hidden', !hasOwnerItems);
  adminTab?.classList.toggle('hidden', !hasAdminItems);
  if ((riftState.shopCategory === 'owner' && !hasOwnerItems) || (riftState.shopCategory === 'admin' && !hasAdminItems)) {
    riftState.shopCategory = 'weapons';
  }
  tabs?.querySelectorAll('[data-rift-shop-tab]').forEach(button => {
    const active = button.dataset.riftShopTab === riftState.shopCategory;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
  });
  container.replaceChildren();
  const visibleItems = riftState.shop.filter(item => {
    if (riftState.shopCategory === 'owner') return item.ownerOnly;
    if (riftState.shopCategory === 'admin') return item.adminOnly;
    if (item.ownerOnly || item.adminOnly) return false;
    if (riftState.shopCategory === 'weapons') return item.type === 'weapon';
    if (riftState.shopCategory === 'abilities') return item.type === 'ability';
    return Boolean(item.inventoryKey);
  });
  visibleItems.forEach(item => {
    const row = document.createElement('div');
    row.className = 'rift-shop-item';
    if (item.type === 'weapon') {
      const model = document.createElement('span');
      model.className = `rift-item-model model-${item.model || 'sword'}`;
      model.appendChild(riftCreateWeaponGraphic(item.model || 'sword'));
      row.appendChild(model);
    } else if (item.type === 'ability') {
      const model = document.createElement('span');
      model.className = `rift-item-model is-ability model-${item.model || 'nova'}`;
      const symbols = { shield: '◉', damage: '✦', surge: '⏳', heal: '✚', stasis: '❄', winter: '❄', reality: '∞', expose: '⌁' };
      model.textContent = symbols[item.abilityEffect] || '✧';
      row.appendChild(model);
    } else {
      const model = document.createElement('span');
      model.className = 'rift-item-model is-ability';
      model.textContent = item.inventoryKey?.includes('luck') ? '☘' : '⚗';
      row.appendChild(model);
    }
    const copy = document.createElement('span');
    copy.className = 'rift-shop-item-copy';
    const name = document.createElement('strong');
    name.textContent = item.name;
    const details = document.createElement('small');
    details.textContent = `${item.description || ''}${item.type === 'weapon' || item.type === 'ability' ? ` · ${item.cost} Shards` : ` · ${item.cost} Shards each`}`;
    copy.append(name, details);
    const buy = document.createElement('button');
    buy.className = 'btn';
    buy.type = 'button';
    if (item.type === 'weapon' || item.type === 'ability') {
      const ownedList = item.type === 'weapon' ? riftState.profile?.weapons : riftState.profile?.abilities;
      const equippedKey = item.type === 'weapon' ? riftState.profile?.weapon : riftState.profile?.ability;
      const owned = Array.isArray(ownedList) && ownedList.includes(item.key) || equippedKey === item.key;
      const equipped = equippedKey === item.key;
      buy.textContent = equipped ? 'EQUIPPED' : owned ? 'EQUIP' : 'BUY';
      if (equipped) buy.disabled = true;
      else if (owned) buy.dataset.riftEquip = item.key;
      else buy.dataset.riftBuy = item.key;
    } else {
      buy.dataset.riftBuy = item.key;
      buy.textContent = 'BUY';
    }
    buy.disabled ||= (Number(riftState.profile?.shards) || 0) < Number(item.cost) && buy.dataset.riftBuy !== undefined;
    row.append(copy, buy);
    container.appendChild(row);
  });
  if (!visibleItems.length) {
    const note = document.createElement('p');
    note.className = 'rift-shop-empty';
    note.textContent = riftState.shopCategory === 'owner' ? 'Owner-only equipment.' : 'No items in this section yet.';
    container.appendChild(note);
  }
  if (riftState.shopCategory === 'owner' && hasOwnerItems) {
    const forceRaid = document.createElement('button');
    forceRaid.className = 'btn rift-force-raid-button';
    forceRaid.type = 'button';
    forceRaid.dataset.riftForceRaid = 'true';
    forceRaid.textContent = 'FORCE-START WORLD RAID';
    container.appendChild(forceRaid);
  }
}

const RIFT_WEAPON_SHAPES = {
  riftblade: 'M25 1 31 8 28 20 32 27 26 32 21 28 23 20 19 10Z',
  'prism-edge': 'M24 1 31 11 28 18 35 25 27 32 24 28 20 32 13 24 20 17 17 10Z',
  finnbreaker: 'M24 1 39 12 33 24 31 32 17 32 15 24 9 12Z',
  'rift-spear': 'M24 1 31 13 27 19 27 37 21 37 21 19 17 13Z',
  'void-scythe': 'M25 2C43 2 47 17 34 24 41 13 33 8 25 11 19 14 16 22 13 30L8 28C11 12 17 3 25 2Z',
  'storm-bow': 'M15 2C37 9 38 39 15 46C27 34 29 14 15 2Z',
  'ember-axe': 'M24 7 31 10 43 7 41 21 33 27 29 35 20 30 13 24 6 13 18 15Z',
  'oracle-staff': 'M21 4 27 4 27 42 21 42ZM24 1 30 8 24 15 18 8ZM21 20 14 24 21 28ZM27 20 34 24 27 28Z',
  'twin-shards': 'M15 2 24 17 19 24 12 16ZM33 24 42 40 35 46 28 31Z',
  'star-hammer': 'M14 2 34 2 41 12 34 21 29 24 29 43 21 43 21 24 14 21 7 12Z',
  'abyss-trident': 'M22 18 26 18 26 45 22 45ZM22 2 18 15 13 4 8 6 15 23 33 23 40 6 35 4 30 15 26 2Z',
  'rift-nova': 'M24 1 28 14 40 7 34 20 47 24 34 29 41 41 28 35 24 48 20 35 7 41 14 29 1 24 14 20 8 7 20 14Z',
  singularity: 'M24 2C36 2 44 11 42 23 40 37 29 45 17 41 4 37 2 24 8 14 12 7 18 3 24 2Z M24 11C30 15 32 19 30 25 27 31 22 33 18 29 22 27 24 23 21 19Z',
  'astral-greatsword': 'M24 1 34 9 31 18 36 25 31 32 17 32 12 25 17 18 14 9ZM21 32H27V46H21Z',
  'supernova-edge': 'M24 1 29 12 42 5 36 18 48 24 36 30 42 43 29 36 24 48 19 36 6 43 12 30 0 24 12 18 6 5 19 12Z',
  'owner-void-reaper': 'M28 1C40 5 43 18 34 25 29 29 23 27 19 33L14 30C18 20 27 18 32 20 37 14 33 8 26 7ZM20 29 26 32 17 47 12 44Z',
  'celestial-lance': 'M24 1 31 13 27 18 27 44 21 44 21 18 17 13ZM24 7 25 15 32 20 25 21 24 30 22 21 15 20 22 15Z'
};

function riftCreateWeaponGraphic(model) {
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  svg.setAttribute('viewBox', '0 0 48 48');
  svg.setAttribute('aria-hidden', 'true');
  const blade = document.createElementNS(namespace, 'path');
  blade.setAttribute('class', 'weapon-blade');
  blade.setAttribute('d', RIFT_WEAPON_SHAPES[model] || RIFT_WEAPON_SHAPES.riftblade);
  if (model === 'singularity') blade.setAttribute('fill-rule', 'evenodd');
  svg.appendChild(blade);
  if (!String(model).includes('bow')) {
    const hilt = document.createElementNS(namespace, 'path');
    hilt.setAttribute('class', 'weapon-hilt');
    hilt.setAttribute('d', 'M12 30H36L33 34H15Z');
    const grip = document.createElementNS(namespace, 'path');
    grip.setAttribute('class', 'weapon-grip');
    grip.setAttribute('d', 'M22 33H26V46H22Z');
    svg.append(hilt, grip);
  } else {
    const string = document.createElementNS(namespace, 'path');
    string.setAttribute('class', 'weapon-detail');
    string.setAttribute('d', 'M17 3 30 24 17 45');
    svg.appendChild(string);
  }
  return svg;
}

function riftCreateAvatarWeapon(avatar, player) {
  const weaponKey = player.weapon || (String(player.username || '').toLowerCase() === String(currentUser?.username || '').toLowerCase() ? riftState.profile?.weapon : null);
  const weapon = riftState.shop.find(item => item.key === weaponKey);
  const model = player.weaponModel || weapon?.model;
  if (!model) return;
  const icon = document.createElement('span');
  icon.className = `rift-battle-weapon model-${model}`;
  icon.appendChild(riftCreateWeaponGraphic(model));
  avatar.appendChild(icon);
}

function riftSetAvatarFacing(avatar, deltaX) {
  if (!avatar || Math.abs(deltaX) < 0.001) return;
  avatar.classList.toggle('is-facing-left', deltaX < 0);
  avatar.classList.toggle('is-facing-right', deltaX > 0);
}

function riftCreateAvatar(player, { local = false, x = 50, y = 50 } = {}) {
  const avatar = document.createElement('div');
  avatar.className = `rift-player-avatar${local ? ' is-local' : ''}`;
  avatar.classList.add('is-facing-right');
  avatar.dataset.playerKey = String(player.username || '').toLowerCase();
  avatar.style.left = `${x}%`;
  avatar.style.top = `${y}%`;
  avatar.style.setProperty('--rift-color', player.color || '#7dd3fc');
  const profileAvatar = player.profile?.avatar || '🙂';
  if (isProfileImageData(profileAvatar)) {
    const image = document.createElement('img');
    image.className = 'rift-player-avatar-image';
    image.src = profileAvatar;
    image.alt = '';
    avatar.appendChild(image);
  } else {
    avatar.dataset.avatar = PROFILE_AVATARS.includes(profileAvatar) ? profileAvatar : '🙂';
  }
  avatar.setAttribute('aria-label', `${player.username || 'Player'}${player.title ? `, ${player.title}` : ''}`);
  const label = document.createElement('span');
  label.className = 'rift-player-label';
  label.textContent = player.username || 'Player';
  if (player.title) {
    const title = document.createElement('small');
    title.className = 'rift-player-title';
    title.textContent = player.title;
    label.appendChild(title);
  }
  avatar.appendChild(label);
  riftCreateAvatarWeapon(avatar, player);
  return avatar;
}

function riftRenderLobby() {
  const map = document.getElementById('rift-map');
  const playerLayer = document.getElementById('rift-player-list');
  const roster = document.getElementById('rift-roster');
  if (!map || !playerLayer || !roster) return;
  playerLayer.replaceChildren();
  roster.replaceChildren();
  const currentName = String(currentUser?.username || '').toLowerCase();
  const localPlayer = riftState.roster.find(player => String(player.username).toLowerCase() === currentName) || {
    username: currentUser?.username || 'You',
    title: currentUser?.active_title || '',
    color: currentUser?.active_title === 'owner' ? '#fbbf24' : currentUser?.active_title === 'admin' ? '#fb7185' : '#7dd3fc',
    profile: currentUser?.profile
  };
  const players = riftState.roster.some(player => String(player.username).toLowerCase() === currentName)
    ? riftState.roster
    : [...riftState.roster, { ...localPlayer, x: riftState.position.x, y: riftState.position.y }];
  players.forEach(player => {
    const isLocal = String(player.username).toLowerCase() === currentName;
    const avatar = riftCreateAvatar(player, {
      local: isLocal,
      x: isLocal ? riftState.position.x : Number(player.x) || 50,
      y: isLocal ? riftState.position.y : Number(player.y) || 50
    });
    playerLayer.appendChild(avatar);
    const card = document.createElement('div');
    card.className = 'rift-roster-player';
    card.style.setProperty('--rift-color', player.color || '#7dd3fc');
    const dot = document.createElement('i');
    const name = document.createElement('span');
    name.textContent = `${player.username}${player.title ? ` · ${player.title}` : ''}${isLocal ? ' (You)' : ''}`;
    card.append(dot, name);
    if (!isLocal && riftState.partyId && riftState.party?.leader === currentName) {
      card.title = 'Use the invite field to invite this player.';
    }
    roster.appendChild(card);
  });
  const onlineCount = document.getElementById('rift-online-count');
  if (onlineCount) onlineCount.textContent = `${riftState.roster.length} online`;
  const options = document.getElementById('rift-player-options');
  if (options) {
    options.replaceChildren();
    riftState.roster.filter(player => String(player.username).toLowerCase() !== currentName).forEach(player => {
      const option = document.createElement('option');
      option.value = player.username;
      options.appendChild(option);
    });
  }
}

function riftAppendChatMessage(message) {
  const container = document.getElementById('rift-chat-messages');
  if (!container || !message?.message) return;
  container.querySelector('.rift-chat-empty')?.remove();
  const row = document.createElement('div');
  row.className = 'rift-chat-message';
  const avatar = document.createElement('span');
  avatar.className = 'rift-chat-avatar';
  const playerProfile = message.profile || riftState.roster.find(player => String(player.username).toLowerCase() === String(message.username || '').toLowerCase())?.profile;
  const avatarValue = playerProfile?.avatar || '🙂';
  if (isProfileImageData(avatarValue)) {
    const image = document.createElement('img');
    image.src = avatarValue;
    image.alt = '';
    avatar.appendChild(image);
  } else {
    avatar.textContent = PROFILE_AVATARS.includes(avatarValue) ? avatarValue : '🙂';
  }
  avatar.setAttribute('aria-hidden', 'true');
  const username = document.createElement('strong');
  username.textContent = String(message.username || 'Player');
  if (/^#[0-9a-f]{6}$/i.test(message.color || '')) row.style.setProperty('--rift-chat-color', message.color);
  const content = document.createElement('span');
  content.textContent = String(message.message).slice(0, 180);
  const body = document.createElement('span');
  body.className = 'rift-chat-message-body';
  body.append(username, content);
  const time = document.createElement('time');
  const date = new Date(message.timestamp);
  time.dateTime = Number.isNaN(date.getTime()) ? '' : date.toISOString();
  time.textContent = Number.isNaN(date.getTime()) ? '' : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  row.append(avatar, body, time);
  container.appendChild(row);
  while (container.children.length > 100) container.firstElementChild?.remove();
  container.scrollTop = container.scrollHeight;
}

function riftRenderChatHistory(messages = []) {
  const container = document.getElementById('rift-chat-messages');
  if (!container) return;
  container.replaceChildren();
  messages.slice(-100).forEach(riftAppendChatMessage);
  if (!container.children.length) {
    const empty = document.createElement('p');
    empty.className = 'rift-chat-empty';
    empty.textContent = 'Be the first to say hello in the Rift.';
    container.appendChild(empty);
  }
}

function riftSetParty(partyId, party) {
  if (partyId && riftState.partyId && partyId !== riftState.partyId) return;
  if (party) {
    riftState.partyId = partyId;
    riftState.party = party;
  } else if (!partyId || partyId === riftState.partyId) {
    riftState.partyId = null;
    riftState.party = null;
  }
  const container = document.getElementById('rift-party-members');
  const hudParty = document.getElementById('rift-hud-party');
  const createButton = document.getElementById('rift-party-create');
  const leaveButton = document.getElementById('rift-party-leave');
  const inviteButton = document.getElementById('rift-party-invite');
  const isLeader = Boolean(party && party.leader === String(currentUser?.username || '').toLowerCase());
  if (createButton) createButton.disabled = Boolean(party);
  if (leaveButton) leaveButton.disabled = !party;
  if (inviteButton) inviteButton.disabled = !isLeader || Number(party?.members?.length) >= 4;
  if (hudParty) hudParty.textContent = party?.members?.length ? `${party.members.length} in party` : 'Solo explorer';
  if (!container) return;
  container.replaceChildren();
  if (!riftState.party?.members?.length) {
    container.textContent = 'You are exploring solo.';
    return;
  }
  riftState.party.members.forEach(member => {
    const line = document.createElement('div');
    line.style.color = member.color || '#e2e8f0';
    line.textContent = `${member.username}${riftState.party.leader === String(member.username).toLowerCase() ? ' · PARTY LEADER' : ''}`;
    container.appendChild(line);
  });
}

function riftShowResult(success, message) {
  document.getElementById('rift-boss-arena')?.classList.add('hidden');
  const result = document.getElementById('rift-result');
  if (!result) return;
  document.getElementById('rift-result-kicker').textContent = success ? 'RIFT VICTORY' : 'ENCOUNTER ENDED';
  document.getElementById('rift-result-title').textContent = success ? 'VICTORY' : 'DEFEAT';
  document.getElementById('rift-result-copy').textContent = message;
  result.classList.remove('hidden');
}

function showRiftChestReward(reward) {
  const reveal = document.createElement('div');
  reveal.className = `rift-chest-reveal${reward?.type === 'rarity' ? ' is-rarity' : ''}${reward?.key === 'corrupted-lord-finn' ? ' is-corrupted' : ''}`;
  reveal.setAttribute('role', 'status');
  reveal.setAttribute('aria-live', 'assertive');
  const card = document.createElement('div');
  card.className = 'rift-chest-reveal-card';
  const emblem = document.createElement('span');
  emblem.className = 'rift-chest-reveal-emblem';
  emblem.setAttribute('aria-hidden', 'true');
  emblem.textContent = reward?.key === 'corrupted-lord-finn' ? '◈' : '✦';
  const kicker = document.createElement('span');
  kicker.className = 'rift-kicker';
  kicker.textContent = reward?.key === 'corrupted-lord-finn' ? 'RIFT ONLY · ANOMALY FOUND' : 'RIFT CHEST OPENED';
  const title = document.createElement('strong');
  title.textContent = reward?.name || 'Rift Reward';
  const details = document.createElement('p');
  details.textContent = reward?.type === 'item'
    ? `+${reward.amount || 1} ${reward.name || 'item'}`
    : reward?.type === 'potion'
      ? 'Added to your Rift potion inventory.'
      : reward?.type === 'rarity'
        ? 'A new rarity has been added to your collection.'
        : 'Your reward has been added to your inventory.';
  const close = document.createElement('button');
  close.className = 'btn';
  close.type = 'button';
  close.textContent = 'CONTINUE';
  close.addEventListener('click', () => reveal.remove(), { once: true });
  card.append(emblem, kicker, title, details, close);
  reveal.appendChild(card);
  document.body.appendChild(reveal);
  setTimeout(() => reveal.remove(), 4800);
}

function riftRenderBossState(battle) {
  if (!battle || !riftState.battle || battle.battleId !== riftState.battle.battleId) return;
  riftState.battle = { ...riftState.battle, ...battle };
  const hpFill = document.getElementById('rift-boss-hp-fill');
  const hpLabel = document.getElementById('rift-boss-hp-label');
  const phase = document.getElementById('rift-boss-phase');
  const stateLabel = document.getElementById('rift-boss-state-label');
  const bossName = document.getElementById('rift-boss-name');
  const nameplate = document.getElementById('rift-boss-nameplate');
  const avatar = document.getElementById('rift-boss-avatar');
  const percent = Math.max(0, Math.min(100, battle.hp / battle.maxHp * 100));
  if (hpFill) hpFill.style.width = `${percent}%`;
  if (hpLabel) hpLabel.textContent = battle.isRaid
    ? `${Math.max(0, Math.ceil(battle.hp)).toLocaleString()} / ${Math.ceil(battle.maxHp).toLocaleString()} HP · ${Math.ceil(percent)}%`
    : `${Math.ceil(percent)}%`;
  if (phase) phase.textContent = `PHASE ${battle.phase}`;
  if (bossName) bossName.textContent = battle.name || 'Rift Boss';
  if (nameplate) nameplate.textContent = battle.name || 'RIFT BOSS';
  if (avatar) {
    avatar.style.setProperty('--rift-boss-color', battle.color || '#c4b5fd');
    avatar.textContent = battle.avatar || '✦';
    [...avatar.classList].filter(className => className.startsWith('boss-model-')).forEach(className => avatar.classList.remove(className));
    avatar.classList.add(`boss-model-${String(battle.bossKey || '').replace(/[^a-z0-9-]/gi, '')}`);
  }
  if (battle.isRaid) {
    riftState.raid = { ...riftState.raid, active: true, hp: battle.hp, maxHp: battle.maxHp, expiresAt: battle.expiresAt };
    riftUpdateRaidCountdown();
  }
  if (stateLabel) {
    const labels = { transition: 'PHASE SHIFT', telegraph: 'GET READY', attacking: battle.pattern || 'DODGE', stunned: 'STUNNED · ATTACK NOW' };
    stateLabel.textContent = labels[battle.state] || 'IN BATTLE';
  }
  avatar?.classList.toggle('is-stunned', battle.state === 'stunned');
}

function riftRenderBattlePlayers(players = [], syncLocal = false) {
  const layer = document.getElementById('rift-battle-players');
  if (!layer) return;
  const currentName = String(currentUser?.username || '').toLowerCase();
  const visiblePlayers = new Set();
  players.forEach(player => {
    const isLocal = String(player.username).toLowerCase() === currentName;
    const playerKey = String(player.username || '').toLowerCase();
    visiblePlayers.add(playerKey);
    const position = {
      x: Number(player.x) || 50,
      y: Number(player.y) || 82
    };
    if (isLocal) {
      if (syncLocal) riftState.battlePosition = position;
      if (Number.isFinite(Number(player.health))) {
        riftState.battleHealth = Number(player.health);
        riftState.abilityCooldownUntil = Number(player.abilityCooldownUntil) || 0;
        const health = document.getElementById('rift-player-hp-fill');
        if (health) health.style.width = `${riftState.battleHealth}%`;
        const label = document.getElementById('rift-player-health-label');
        if (label) label.textContent = `HEALTH · ${riftState.battleHealth}%`;
        document.getElementById('rift-attack-button')?.toggleAttribute('disabled', riftState.battleHealth <= 0);
        riftUpdateAbilityButton();
      }
    }
    let avatar = layer.querySelector(`[data-player-key="${CSS.escape(playerKey)}"]`);
    if (!avatar) {
      avatar = riftCreateAvatar(player, { local: isLocal, ...position });
      layer.appendChild(avatar);
    } else if (!isLocal || syncLocal) {
      riftSetAvatarFacing(avatar, position.x - (Number.parseFloat(avatar.style.left) || 50));
      avatar.style.left = `${position.x}%`;
      avatar.style.top = `${position.y}%`;
    }
    avatar.classList.toggle('is-defeated', player.alive === false);
  });
  layer.querySelectorAll('[data-player-key]').forEach(avatar => {
    if (!visiblePlayers.has(avatar.dataset.playerKey)) avatar.remove();
  });
}

function riftHandleAttackPattern(pattern) {
  if (!riftState.battle || !pattern || pattern.battleId !== riftState.battle.battleId || pattern.pulse === riftState.lastPatternPulse) return;
  riftState.lastPatternPulse = pattern.pulse;
  const warning = document.getElementById('rift-arena-warning');
  const name = String(pattern.name || 'RIFT ATTACK').toUpperCase();
  if (warning) warning.textContent = `${name} · DODGE THE PROJECTILES`;
  riftRenderProjectiles(pattern.projectiles || [], false);
}

function riftRenderProjectiles(projectiles = [], removeMissing = true) {
  const layer = document.getElementById('rift-projectile-layer');
  if (!layer) return;
  const visibleIds = new Set();
  projectiles.forEach(projectile => {
    visibleIds.add(projectile.id);
    let element = riftState.projectileElements.get(projectile.id);
    if (!element) {
      element = document.createElement('span');
      element.className = `rift-projectile projectile-${projectile.type || 'orb'}`;
      element.setAttribute('aria-hidden', 'true');
      element.style.setProperty('--projectile-color', projectile.color || '#fb7185');
      layer.appendChild(element);
      riftState.projectileElements.set(projectile.id, element);
    }
    element.style.left = `${projectile.x}%`;
    element.style.top = `${projectile.y}%`;
    element.style.setProperty('--projectile-angle', `${Math.atan2(projectile.vy, projectile.vx) * 180 / Math.PI + 90}deg`);
  });
  if (removeMissing) {
    for (const [id, element] of riftState.projectileElements) {
      if (visibleIds.has(id)) continue;
      element.classList.add('is-impact');
      setTimeout(() => element.remove(), 180);
      riftState.projectileElements.delete(id);
    }
  }
}

function riftClearProjectiles() {
  riftState.projectileElements.forEach(element => element.remove());
  riftState.projectileElements.clear();
}

function riftUpdateConvertPreview() {
  const input = document.getElementById('rift-convert-amount');
  const preview = document.getElementById('rift-convert-preview');
  if (!input || !preview) return;
  const amount = Number(input.value);
  if (!Number.isSafeInteger(amount) || amount < 1 || !Number.isSafeInteger(amount * 100_000_000)) {
    preview.textContent = 'Enter a whole number of at least 1 Shard.';
    return;
  }
  preview.textContent = `${amount.toLocaleString()} Shard${amount === 1 ? '' : 's'} → ${(amount * 100_000_000).toLocaleString()} coins`;
}

const RIFT_NPC_POSITIONS = {
  portal: { x: 50, y: 42, label: 'Challenge Portal' },
  shop: { x: 28, y: 27, label: 'Shard Merchant' },
  exchange: { x: 27, y: 66, label: 'Coin Exchange' },
  profile: { x: 72, y: 27, label: 'Rift Guide' },
  party: { x: 73, y: 66, label: 'Party Beacon' },
  'quest-keeper': { x: 17, y: 49, label: 'Keeper of Moths' },
  'rift-scout': { x: 83, y: 49, label: 'Rift Scout Nera' }
};

function riftCanTalkToNpc(name) {
  const npc = RIFT_NPC_POSITIONS[name];
  const map = document.getElementById('rift-map');
  if (!npc || !map) return false;
  return Math.hypot(riftState.position.x - npc.x, riftState.position.y - npc.y) <= 12;
}

function riftUpdateNpcProximity() {
  const prompt = document.getElementById('rift-interact-prompt');
  if (!prompt || gameState.currentDimension !== 'rift-realm' || riftState.battle) return;
  let nearest = null;
  let nearestDistance = Infinity;
  const map = document.getElementById('rift-map');
  if (!map?.clientWidth || !map?.clientHeight) return;
  Object.entries(RIFT_NPC_POSITIONS).forEach(([name, npc]) => {
    const distance = Math.hypot(riftState.position.x - npc.x, riftState.position.y - npc.y);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = { name, ...npc };
    }
  });
  const inRange = nearest && riftCanTalkToNpc(nearest.name);
  document.querySelectorAll('[data-rift-npc]').forEach(button => {
    button.classList.toggle('is-nearby', Boolean(inRange && button.dataset.riftNpc === nearest.name));
  });
  prompt.classList.toggle('hidden', !inRange);
  if (inRange) prompt.textContent = `E · TALK TO ${nearest.label.toUpperCase()}`;
}

function riftInteractWithNpc(name) {
  if (!riftCanTalkToNpc(name)) {
    const npc = RIFT_NPC_POSITIONS[name];
    showPopup(`Walk closer to the ${npc?.label || 'NPC'} to talk.`, 'error');
    riftUpdateNpcProximity();
    return false;
  }
  riftLastNpcButton = document.querySelector(`[data-rift-npc="${CSS.escape(name)}"]`);
  riftOpenNpcPanel(name);
  return true;
}

function riftOpenNpcPanel(name) {
  const panel = document.getElementById('rift-npc-panel');
  if (!panel || !riftCanTalkToNpc(name)) return;
  const heading = document.getElementById('rift-panel-title');
  const view = name.startsWith('quest-') ? 'quests' : name;
  const titles = {
    profile: 'Rift Guide · Profile',
    portal: 'Rift Challenge Portal',
    party: 'Party Beacon',
    shop: 'Shard Merchant',
    exchange: 'Coin Exchange',
    'quest-keeper': 'Keeper of Moths · Quest Board',
    'rift-scout': 'Rift Scout Nera · Field Report'
  };
  if (heading) heading.textContent = titles[name] || 'Rift menu';
  panel.querySelector('.rift-panel-shell')?.setAttribute('data-view', name);
  panel.querySelectorAll('[data-rift-panel]').forEach(section => {
    section.classList.toggle('hidden', section.dataset.riftPanel !== view);
  });
  panel.classList.remove('hidden');
  document.getElementById('rift-interact-prompt')?.classList.add('hidden');
  if (view === 'quests') {
    riftRenderQuests();
  } else if (name === 'exchange') {
    const balance = document.getElementById('rift-convert-balance');
    if (balance) balance.textContent = `Available: ${riftState.profile?.shards || 0} Rift Shards`;
    document.getElementById('rift-convert-amount')?.focus();
  } else {
    panel.querySelector('.rift-panel-close')?.focus();
  }
}

function riftRenderQuests() {
  const container = document.getElementById('rift-quest-list');
  if (!container) return;
  const npc = document.querySelector('.rift-panel-shell')?.dataset.view;
  const quests = riftState.quests.filter(quest => quest.npc === npc);
  const current = riftState.quest;
  container.replaceChildren();
  quests.forEach(quest => {
    const card = document.createElement('article');
    card.className = 'rift-quest-card';
    const title = document.createElement('strong');
    title.textContent = quest.title;
    const description = document.createElement('p');
    description.textContent = quest.description;
    const reward = document.createElement('small');
    reward.textContent = `Reward · ${quest.shards} Shards · ${quest.xp} XP`;
    const button = document.createElement('button');
    button.className = 'btn';
    button.type = 'button';
    button.dataset.riftQuestAction = current?.id === quest.id && current.status === 'complete'
      ? 'claim'
      : 'accept';
    button.dataset.riftQuestId = quest.id;
    if (current?.id === quest.id && current.status === 'active') {
      button.textContent = 'QUEST ACTIVE';
      button.disabled = true;
    } else if (current?.id === quest.id && current.status === 'complete') {
      button.textContent = 'CLAIM REWARD';
    } else {
      const available = !current || current.status === 'claimed';
      button.textContent = available ? 'ACCEPT QUEST' : 'FINISH CURRENT QUEST FIRST';
      button.disabled = !available;
    }
    card.append(title, description, reward, button);
    container.appendChild(card);
  });
  if (!quests.length) {
    const note = document.createElement('p');
    note.textContent = 'No field assignments from this NPC right now.';
    container.appendChild(note);
  }
}

function riftCloseNpcPanel(restoreFocus = false) {
  document.getElementById('rift-npc-panel')?.classList.add('hidden');
  if (restoreFocus) riftLastNpcButton?.focus();
}

function riftBindControls() {
  if (document.documentElement.dataset.riftControlsBound) return;
  document.documentElement.dataset.riftControlsBound = 'true';
  document.getElementById('rift-exit')?.addEventListener('click', exitRiftRealm);
  document.getElementById('rift-map')?.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.target.closest('button,[role="dialog"]') || riftState.battle) return;
    const map = event.currentTarget;
    const bounds = map.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const destination = {
      x: Math.max(5, Math.min(95, (event.clientX - bounds.left) / bounds.width * 100)),
      y: Math.max(8, Math.min(92, (event.clientY - bounds.top) / bounds.height * 100))
    };
    riftState.mapDestination = destination;
    const marker = document.getElementById('rift-map-destination');
    if (marker) {
      marker.style.left = `${destination.x}%`;
      marker.style.top = `${destination.y}%`;
      marker.classList.remove('hidden');
    }
  });
  document.querySelectorAll('[data-rift-npc]').forEach(button => {
    button.addEventListener('click', () => {
      riftInteractWithNpc(button.dataset.riftNpc);
    });
  });
  document.querySelectorAll('[data-rift-panel-close]').forEach(button => {
    button.addEventListener('click', () => riftCloseNpcPanel(true));
  });
  document.getElementById('rift-convert-amount')?.addEventListener('input', riftUpdateConvertPreview);
  document.getElementById('rift-shop-tabs')?.addEventListener('click', event => {
    const tab = event.target.closest('[data-rift-shop-tab]');
    if (!tab || tab.classList.contains('hidden')) return;
    riftState.shopCategory = tab.dataset.riftShopTab;
    riftRenderShop();
  });
  document.getElementById('rift-raid-join')?.addEventListener('click', () => {
    if (window.emitRiftEvent?.('rift-raid-join')) showPopup('Joining the Riftbound Titan raid…');
  });
  document.getElementById('rift-shop-items')?.addEventListener('click', event => {
    const button = event.target.closest('[data-rift-force-raid]');
    if (button && window.emitRiftEvent?.('rift-raid-force-start')) showPopup('Requesting a forced Rift raid…');
  });
  document.getElementById('rift-chat-form')?.addEventListener('submit', event => {
    event.preventDefault();
    const input = document.getElementById('rift-chat-input');
    const message = input?.value.trim();
    if (!message) return;
    if (window.emitRiftEvent?.('rift-chat-send', { message: message.slice(0, 180) })) input.value = '';
  });
  document.getElementById('rift-quest-list')?.addEventListener('click', async event => {
    const button = event.target.closest('[data-rift-quest-action]');
    if (!button || button.disabled) return;
    button.disabled = true;
    try {
      const response = await handleAPI(`/api/rift/quest/${button.dataset.riftQuestAction}`, {
        method: 'POST',
        body: button.dataset.riftQuestAction === 'accept' ? { questId: button.dataset.riftQuestId } : {}
      });
      if (!response.success || !response.profile) throw new Error(response.error || 'Unable to update Rift quest.');
      riftState.profile = response.profile;
      riftState.quest = response.quest || null;
      if (response.user) updateUI(response.user);
      riftRenderProfile();
      if (response.reward) showPopup(`Quest reward: +${response.reward.shards} Rift Shards and +${response.reward.xp} XP.`, 'success');
    } catch (error) {
      showPopup(error.message, 'error');
    } finally {
      riftRenderQuests();
    }
  });
  document.getElementById('rift-convert-button')?.addEventListener('click', async event => {
    const input = document.getElementById('rift-convert-amount');
    const amount = Number(input?.value);
    if (!Number.isSafeInteger(amount) || amount < 1 || !Number.isSafeInteger(amount * 1_000_000)) {
      showPopup('Enter a valid whole number of Rift Shards to convert.', 'error');
      return;
    }
    const button = event.currentTarget;
    button.disabled = true;
    try {
      const response = await handleAPI('/api/rift/convert', { method: 'POST', body: { shards: amount } });
      if (!response.success || !response.profile || !response.converted) throw new Error(response.error || 'Unable to convert Rift Shards.');
      riftState.profile = response.profile;
      if (response.user) updateUI(response.user);
      riftRenderProfile();
      showPopup(`Converted ${response.converted.shards.toLocaleString()} Rift Shards into ${response.converted.coins.toLocaleString()} coins.`, 'success');
    } catch (error) {
      showPopup(error.message, 'error');
    } finally {
      button.disabled = false;
    }
  });
  document.getElementById('rift-boss-retreat')?.addEventListener('click', () => {
    if (!riftState.battle) return;
    const battleId = riftState.battle.battleId;
    window.emitRiftEvent?.('rift-boss-retreat', { battleId });
    riftState.battle = null;
    riftClearProjectiles();
    riftShowResult(false, 'You left the encounter. Your Rift progress and rewards remain safe.');
  });
  document.getElementById('rift-result-close')?.addEventListener('click', () => {
    document.getElementById('rift-result')?.classList.add('hidden');
    riftState.battle = null;
    riftClearProjectiles();
  });
  document.getElementById('rift-attack-button')?.addEventListener('click', () => {
    if (riftState.battle && riftState.battleHealth > 0) window.emitRiftEvent?.('rift-boss-attack', { battleId: riftState.battle.battleId });
  });
  document.getElementById('rift-dash-button')?.addEventListener('click', riftDash);
  document.getElementById('rift-ability-button')?.addEventListener('click', riftUseAbility);
  document.querySelectorAll('[data-rift-boss]').forEach(button => {
    button.addEventListener('click', () => {
      if (!window.emitRiftEvent?.('rift-boss-start', { bossKey: button.dataset.riftBoss })) return;
      const warning = document.getElementById('rift-arena-warning');
      if (warning) warning.textContent = 'CONNECTING TO RIFT ENCOUNTER…';
    });
  });
  document.getElementById('rift-party-create')?.addEventListener('click', () => window.emitRiftEvent?.('rift-party-create'));
  document.getElementById('rift-party-leave')?.addEventListener('click', () => window.emitRiftEvent?.('rift-party-leave'));
  document.getElementById('rift-party-invite')?.addEventListener('click', () => {
    const input = document.getElementById('rift-invite-player');
    const username = input?.value.trim();
    if (!username) return showPopup('Choose a player in the Rift lobby to invite.', 'error');
    window.emitRiftEvent?.('rift-party-invite', { username });
    if (input) input.value = '';
  });
  document.getElementById('rift-open-chest')?.addEventListener('click', async () => {
    try {
      const response = await handleAPI('/api/rift/chest/open', { method: 'POST', body: {} });
      if (!response.success || !response.profile) throw new Error(response.error || 'Unable to open Rift Chest.');
      riftState.profile = response.profile;
      if (response.user) updateUI(response.user);
      riftRenderProfile();
      showRiftChestReward(response.reward);
    } catch (error) {
      showPopup(error.message, 'error');
    }
  });
  document.getElementById('rift-stats')?.parentElement?.querySelectorAll('[data-rift-stat]').forEach(button => {
    button.addEventListener('click', async () => {
      try {
        const response = await handleAPI('/api/rift/stats/allocate', { method: 'POST', body: { stat: button.dataset.riftStat, amount: 1 } });
        if (!response.success || !response.profile) throw new Error(response.error || 'Unable to allocate stat point.');
        riftState.profile = response.profile;
        if (response.user) updateUI(response.user);
        riftRenderProfile();
      } catch (error) {
        showPopup(error.message, 'error');
      }
    });
  });
  document.getElementById('rift-shop-items')?.addEventListener('click', async event => {
    const button = event.target.closest('[data-rift-buy],[data-rift-equip]');
    if (!button) return;
    try {
      const shouldEquip = Boolean(button.dataset.riftEquip);
      const response = await handleAPI(shouldEquip ? '/api/rift/shop/equip' : '/api/rift/shop/buy', {
        method: 'POST',
        body: { item: button.dataset.riftEquip || button.dataset.riftBuy }
      });
      if (!response.success || !response.profile) throw new Error(response.error || (shouldEquip ? 'Unable to equip this item.' : 'Unable to buy this item.'));
      riftState.profile = response.profile;
      if (response.user) updateUI(response.user);
      riftRenderProfile();
      showPopup(`${shouldEquip ? 'Equipped' : 'Purchased'} ${response.item}.`);
    } catch (error) {
      showPopup(error.message, 'error');
    }
  });
  document.getElementById('rift-owned-potions')?.addEventListener('click', async event => {
    const button = event.target.closest('[data-rift-potion]');
    if (!button) return;
    try {
      const response = await handleAPI('/api/rift/potion/use', { method: 'POST', body: { potion: button.dataset.riftPotion } });
      if (!response.success || !response.profile) throw new Error(response.error || 'Unable to use this potion.');
      riftState.profile = response.profile;
      if (response.user) updateUI(response.user);
      riftRenderProfile();
      showPopup(`${response.profile.buff?.name || 'Rift potion'} active for two minutes.`);
    } catch (error) {
      showPopup(error.message, 'error');
    }
  });
  document.addEventListener('keydown', event => {
    if (gameState.currentDimension !== 'rift-realm') return;
    if (!document.getElementById('rift-npc-panel')?.classList.contains('hidden') && !riftState.battle) {
      if (event.key === 'Escape') riftCloseNpcPanel(true);
      return;
    }
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName)) return;
    if (!document.getElementById('rift-npc-panel')?.classList.contains('hidden')) {
      return;
    }
    const key = event.key.toLowerCase();
    if (key === 'q' && riftState.battle && riftState.battleHealth > 0 && !event.repeat) {
      event.preventDefault();
      riftDash();
      return;
    }
    if (key === 'f' && riftState.battle && riftState.battleHealth > 0 && !event.repeat) {
      event.preventDefault();
      riftUseAbility();
      return;
    }
    if (key === 'e' && !riftState.battle) {
      event.preventDefault();
      const nearest = Object.keys(RIFT_NPC_POSITIONS).find(name => riftCanTalkToNpc(name));
      if (nearest) riftInteractWithNpc(nearest);
      else showPopup('Walk closer to an NPC before talking.', 'error');
      return;
    }
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(key)) {
      event.preventDefault();
      riftHeldKeys.add(key);
    }
    if ((key === ' ' || key === 'enter') && riftState.battle && riftState.battleHealth > 0) {
      event.preventDefault();
      window.emitRiftEvent?.('rift-boss-attack', { battleId: riftState.battle.battleId });
    }
  });
  window.addEventListener('resize', riftUpdateNpcProximity);
  document.addEventListener('keyup', event => riftHeldKeys.delete(event.key.toLowerCase()));
  window.addEventListener('blur', () => riftHeldKeys.clear());
  window.addEventListener('rift:rift-lobby-state', event => {
    riftState.roster = Array.isArray(event.detail) ? event.detail : [];
    if (!riftState.positionSynced) {
      const local = riftState.roster.find(player => String(player.username).toLowerCase() === String(currentUser?.username || '').toLowerCase());
      if (local) riftState.position = { x: Number(local.x) || 50, y: Number(local.y) || 54 };
    }
    riftRenderLobby();
  });
  window.addEventListener('rift:connection-lost', () => {
    riftState.positionSynced = false;
  });
  window.addEventListener('rift:rift-position-correction', event => {
    if (!Number.isFinite(Number(event.detail?.x)) || !Number.isFinite(Number(event.detail?.y))) return;
    if (riftState.battle) return;
    const correction = { x: Number(event.detail.x), y: Number(event.detail.y) };
    const error = Math.hypot(correction.x - riftState.position.x, correction.y - riftState.position.y);
    if (error > 6) {
      riftState.position = correction;
      riftState.velocity = { x: 0, y: 0 };
      riftState.serverCorrection = null;
    } else {
      riftState.serverCorrection = correction;
    }
    riftState.positionSynced = true;
    riftUpdateNpcProximity();
  });
  window.addEventListener('rift:rift-player-moved', event => {
    const username = String(event.detail?.username || '');
    const player = riftState.roster.find(entry => String(entry.username).toLowerCase() === username.toLowerCase());
    if (!player || !Number.isFinite(Number(event.detail?.x)) || !Number.isFinite(Number(event.detail?.y))) return;
    const deltaX = Number(event.detail.x) - player.x;
    player.x = Number(event.detail.x);
    player.y = Number(event.detail.y);
    const key = CSS.escape(username.toLowerCase());
    const avatar = document.querySelector(`#rift-player-list [data-player-key="${key}"]`);
    if (!avatar) return;
    riftSetAvatarFacing(avatar, deltaX);
    avatar.style.left = `${player.x}%`;
    avatar.style.top = `${player.y}%`;
  });
  window.addEventListener('rift:rift-chat-history', event => riftRenderChatHistory(Array.isArray(event.detail) ? event.detail : []));
  window.addEventListener('rift:rift-chat-message', event => riftAppendChatMessage(event.detail));
  window.addEventListener('rift:rift-chat-error', event => showPopup(event.detail?.error || 'Rift chat could not send that message.', 'error'));
  window.addEventListener('rift:rift-raid-state', event => riftRenderRaid(event.detail));
  window.addEventListener('rift:rift-raid-forced', () => showPopup('The Riftbound Titan raid has been summoned.', 'success'));
  window.addEventListener('rift:rift-party-state', event => riftSetParty(event.detail?.partyId, event.detail?.party));
  window.addEventListener('rift:rift-party-invite', event => {
    const invite = event.detail;
    if (window.confirm(`${invite.from} invited you to join their Rift party. Accept?`)) {
      window.emitRiftEvent?.('rift-party-respond', { partyId: invite.partyId, accept: true });
    } else {
      window.emitRiftEvent?.('rift-party-respond', { partyId: invite.partyId, accept: false });
    }
  });
  window.addEventListener('rift:rift-party-invite-sent', event => showPopup(`Party invite sent to ${event.detail?.username}.`));
  window.addEventListener('rift:rift-boss-started', event => {
    const battle = event.detail;
    if (!battle?.battleId) return;
    riftState.battle = battle;
    riftState.mapDestination = null;
    document.getElementById('rift-map-destination')?.classList.add('hidden');
    const localName = String(currentUser?.username || '').toLowerCase();
    const local = battle.party?.find(player => String(player.username).toLowerCase() === localName);
    riftState.battlePosition = { x: Number(local?.x) || 50, y: Number(local?.y) || 82 };
    riftState.battleHealth = 100;
    riftState.abilityCooldownUntil = 0;
    riftState.velocity = { x: 0, y: 0 };
    riftState.serverCorrection = null;
    riftState.lastPatternPulse = 0;
    riftDashUntil = 0;
    riftDashCooldownUntil = 0;
    riftClearProjectiles();
    const health = document.getElementById('rift-player-hp-fill');
    if (health) health.style.width = `${riftState.battleHealth}%`;
    const healthLabel = document.getElementById('rift-player-health-label');
    if (healthLabel) healthLabel.textContent = 'HEALTH · 100%';
    document.getElementById('rift-attack-button')?.removeAttribute('disabled');
    document.getElementById('rift-boss-arena')?.classList.remove('hidden');
    document.getElementById('rift-result')?.classList.add('hidden');
    riftCloseNpcPanel();
    riftRenderBossState(battle);
    document.getElementById('rift-battle-players')?.replaceChildren();
    riftRenderBattlePlayers(battle.party || [], true);
    riftUpdateAbilityButton();
  });
  window.addEventListener('rift:rift-boss-state', event => riftRenderBossState(event.detail));
  window.addEventListener('rift:rift-boss-party-state', event => {
    if (event.detail?.battleId === riftState.battle?.battleId) riftRenderBattlePlayers(event.detail.party || []);
  });
  window.addEventListener('rift:rift-boss-player-moved', event => {
    const player = document.querySelector(`#rift-battle-players [data-player-key="${CSS.escape(String(event.detail?.username || '').toLowerCase())}"]`);
    if (player) {
      const x = Math.max(5, Math.min(95, Number(event.detail.x) || 50));
      riftSetAvatarFacing(player, x - (Number.parseFloat(player.style.left) || 50));
      player.style.left = `${x}%`;
      player.style.top = `${Math.max(5, Math.min(95, Number(event.detail.y) || 82))}%`;
    }
  });
  window.addEventListener('rift:rift-boss-position-correction', event => {
    if (event.detail?.battleId !== riftState.battle?.battleId) return;
    const x = Number(event.detail?.x);
    const y = Number(event.detail?.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const target = riftState.battlePosition;
    if (Math.hypot(target.x - x, target.y - y) > 6) {
      riftState.battlePosition = { x, y };
      riftState.velocity = { x: 0, y: 0 };
      riftState.serverCorrection = null;
    } else {
      riftState.serverCorrection = { x, y };
    }
  });
  window.addEventListener('rift:rift-boss-dashed', event => {
    if (event.detail?.battleId !== riftState.battle?.battleId) return;
    const player = document.querySelector(`#rift-battle-players [data-player-key="${CSS.escape(String(event.detail.username || '').toLowerCase())}"]`);
    if (!player) return;
    player.classList.remove('is-dashing');
    void player.offsetWidth;
    player.classList.add('is-dashing');
    setTimeout(() => player.classList.remove('is-dashing'), Number(event.detail.durationMs) || 320);
  });
  window.addEventListener('rift:rift-boss-pattern', event => riftHandleAttackPattern(event.detail));
  window.addEventListener('rift:rift-boss-projectiles', event => {
    if (event.detail?.battleId !== riftState.battle?.battleId) return;
    riftRenderProjectiles(event.detail.projectiles || []);
  });
  window.addEventListener('rift:rift-player-damaged', event => {
    if (event.detail?.battleId !== riftState.battle?.battleId) return;
    riftState.battleHealth = Math.max(0, Math.min(100, Number(event.detail.health) || 0));
    const projectile = riftState.projectileElements.get(event.detail.projectileId);
    if (projectile) {
      projectile.classList.add('is-impact');
      riftState.projectileElements.delete(event.detail.projectileId);
      setTimeout(() => projectile.remove(), 180);
    }
    const health = document.getElementById('rift-player-hp-fill');
    const warning = document.getElementById('rift-arena-warning');
    if (health) health.style.width = `${riftState.battleHealth}%`;
    const healthLabel = document.getElementById('rift-player-health-label');
    if (healthLabel) healthLabel.textContent = `HEALTH · ${riftState.battleHealth}%`;
    if (warning) warning.textContent = `HIT · ${event.detail.damage || 0} DAMAGE · ${riftState.battleHealth}% HEALTH`;
    const battlefield = document.getElementById('rift-battlefield');
    const localName = String(currentUser?.username || '').toLowerCase();
    const localPlayer = document.querySelector(`#rift-battle-players [data-player-key="${CSS.escape(localName)}"]`);
    if (battlefield) {
      battlefield.classList.remove('is-hit');
      void battlefield.offsetWidth;
      battlefield.classList.add('is-hit');
      setTimeout(() => battlefield.classList.remove('is-hit'), 450);
      const position = riftState.battlePosition || { x: 50, y: 82 };
      const damagePop = document.createElement('span');
      damagePop.className = 'rift-damage-pop';
      damagePop.textContent = `-${event.detail.damage || 0} HEALTH`;
      damagePop.style.left = `${Math.max(5, Math.min(95, Number(position.x) || 50))}%`;
      damagePop.style.top = `${Math.max(5, Math.min(95, Number(position.y) || 82))}%`;
      battlefield.appendChild(damagePop);
      setTimeout(() => damagePop.remove(), 800);
    }
    if (localPlayer) {
      localPlayer.classList.remove('is-hit');
      void localPlayer.offsetWidth;
      localPlayer.classList.add('is-hit');
      setTimeout(() => localPlayer.classList.remove('is-hit'), 400);
    }
  });
  window.addEventListener('rift:rift-player-defeated', event => {
    if (event.detail?.battleId !== riftState.battle?.battleId) return;
    const warning = document.getElementById('rift-arena-warning');
    if (warning) warning.textContent = 'DEFEATED · YOUR PARTY CAN STILL FIGHT';
    document.getElementById('rift-attack-button')?.setAttribute('disabled', 'disabled');
  });
  window.addEventListener('rift:rift-boss-hit', event => {
    const effect = document.getElementById('rift-attack-effect');
    const warning = document.getElementById('rift-arena-warning');
    if (effect) {
      effect.classList.remove('hidden');
      setTimeout(() => effect.classList.add('hidden'), 500);
    }
    if (warning) warning.textContent = `-${event.detail?.damage || 0} DAMAGE · ${event.detail?.hitsRemaining || 0} HITS LEFT`;
  });
  window.addEventListener('rift:rift-boss-ability-used', event => {
    const abilityUse = event.detail;
    if (abilityUse?.battleId !== riftState.battle?.battleId) return;
    const currentName = String(currentUser?.username || '').toLowerCase();
    if (String(abilityUse.username || '').toLowerCase() === currentName) {
      riftState.abilityCooldownUntil = Number(abilityUse.cooldownUntil) || 0;
    }
    const warning = document.getElementById('rift-arena-warning');
    if (warning) warning.textContent = abilityUse.damage
      ? `${String(abilityUse.abilityKey || 'ABILITY').replaceAll('-', ' ').toUpperCase()} · ${Number(abilityUse.damage).toLocaleString()} DAMAGE`
      : `${String(abilityUse.abilityKey || 'ABILITY').replaceAll('-', ' ').toUpperCase()} ACTIVATED`;
    const battlefield = document.getElementById('rift-battlefield');
    if (battlefield) {
      const realityBreak = abilityUse.effect === 'reality';
      const flash = document.createElement('span');
      const presentations = {
        shield: ['AEGIS WARD', 'SHIELD ACTIVE', '#67e8f9', '⬡'],
        damage: ['RIFT NOVA', `-${Number(abilityUse.damage || 0).toLocaleString()} HP`, '#c084fc', '✦'],
        surge: ['CHRONO SURGE', 'THREE STRIKES CHARGED', '#fbbf24', '⌛'],
        heal: ['ECHO MEND', 'PARTY RESTORED', '#4ade80', '✚'],
        stasis: ['STASIS FIELD', 'BOSS INTERRUPTED', '#a5b4fc', '❄'],
        winter: ['WINTER STAR', `-${Number(abilityUse.damage || 0).toLocaleString()} HP · PARTY HEALED`, '#bae6fd', '❄'],
        reality: ['REALITY BREAK', `-${Number(abilityUse.damage || 0).toLocaleString()} HP`, '#fbbf24', '∞'],
        expose: ['RIFT EXPOSED', 'PARTY DAMAGE BOOSTED', '#fb7185', '⌁']
      };
      const [titleText, detailText, color, symbol] = presentations[abilityUse.effect] || ['RIFT ABILITY', 'ABILITY ACTIVATED', '#67e8f9', '✦'];
      flash.className = `rift-ability-flash is-${String(abilityUse.effect || 'unknown')}${realityBreak ? ' is-reality-break' : ''}`;
      flash.style.setProperty('--ability-color', color);
      const emblem = document.createElement('span');
      emblem.className = 'rift-ability-impact-emblem';
      emblem.textContent = symbol;
      const title = document.createElement('strong');
      title.className = realityBreak ? 'rift-reality-break-title' : 'rift-ability-impact-title';
      title.textContent = titleText;
      const detail = document.createElement('span');
      detail.className = realityBreak ? 'rift-reality-break-damage' : 'rift-ability-impact-detail';
      detail.textContent = detailText;
      flash.append(emblem, title, detail);
      battlefield.appendChild(flash);
      setTimeout(() => flash.remove(), realityBreak ? 1900 : 1450);
    }
    riftUpdateAbilityButton();
  });
  window.addEventListener('rift:rift-boss-ended', event => {
    const result = event.detail;
    if (result?.success) {
      void riftRefreshProfile().catch(error => console.error('Rift reward refresh failed:', error));
      riftState.battle = null;
      riftClearProjectiles();
      riftShowResult(true, `${result.bossName} defeated! Your Rift Chest, Rift Shards, and Rift XP have been added to your profile.`);
    } else if (riftState.battle) {
      riftState.battle = null;
      riftClearProjectiles();
      riftShowResult(false, result.expired
        ? 'The ten-minute raid window ended. The Riftbound Titan will return at the next hourly opening.'
        : 'The party was defeated or left the encounter. Regroup and try again.');
    }
  });
  window.addEventListener('rift:rift-boss-retreated', () => {
    riftState.battle = null;
    riftClearProjectiles();
  });
  window.addEventListener('rift:rift-reward', event => {
    const reward = event.detail;
    if (reward?.shards) showPopup(`${reward.bossName} defeated! +${reward.shards} Rift Shards, +${reward.xp} XP, and a Rift Chest.`, 'success');
    void riftRefreshProfile().catch(error => console.error('Rift profile refresh failed:', error));
  });
  window.addEventListener('rift:rift-error', event => {
    const message = event.detail?.error || 'Rift action failed.';
    const warning = document.getElementById('rift-arena-warning');
    if (riftState.battle && warning) warning.textContent = message;
    else showPopup(message, 'error');
  });
}

function riftMovementFrame(timestamp) {
  if (gameState.currentDimension !== 'rift-realm') {
    riftMoveFrame = null;
    return;
  }
  const battlefield = document.getElementById('rift-battlefield');
  const elapsed = Math.min(0.05, Math.max(0, (timestamp - (riftState.lastFrameAt || timestamp)) / 1000));
  riftState.lastFrameAt = timestamp;
  const inputDirection = {
    x: Number(riftHeldKeys.has('d') || riftHeldKeys.has('arrowright')) - Number(riftHeldKeys.has('a') || riftHeldKeys.has('arrowleft')),
    y: Number(riftHeldKeys.has('s') || riftHeldKeys.has('arrowdown')) - Number(riftHeldKeys.has('w') || riftHeldKeys.has('arrowup'))
  };
  const movingInBattle = Boolean(riftState.battle && battlefield && !document.getElementById('rift-boss-arena')?.classList.contains('hidden'));
  if (inputDirection.x || inputDirection.y) riftState.mapDestination = null;
  let walkDirection = inputDirection;
  if (!movingInBattle && riftState.mapDestination) {
    const dx = riftState.mapDestination.x - riftState.position.x;
    const dy = riftState.mapDestination.y - riftState.position.y;
    const distance = Math.hypot(dx, dy);
    if (distance <= 0.8) {
      riftState.mapDestination = null;
      walkDirection = { x: 0, y: 0 };
    } else {
      walkDirection = { x: dx / distance, y: dy / distance };
    }
  }
  const marker = document.getElementById('rift-map-destination');
  marker?.classList.toggle('hidden', !riftState.mapDestination || movingInBattle);
  const dashing = movingInBattle && timestamp < riftDashUntil;
  const direction = dashing ? riftDashDirection : walkDirection;
  if ((walkDirection.x || walkDirection.y) && !dashing) {
    const length = Math.hypot(walkDirection.x, walkDirection.y) || 1;
    riftLastMoveDirection = { x: walkDirection.x / length, y: walkDirection.y / length };
  }
  riftUpdateDashButton(timestamp);
  const target = movingInBattle ? riftState.battlePosition : riftState.position;
  const previousX = target.x;
  const profile = riftState.profile;
  const speedMultiplier = profile?.buff && Number(profile.buff.endsAt) > Date.now() ? Math.min(99, Number(profile.buff.speedMultiplier) || 1) : 1;
  const baseSpeed = Math.min(99, (18 + Math.min(99, Number(profile?.stats?.speed) || 0) * 2.5) * speedMultiplier);
  const alive = !riftState.battle || riftState.battleHealth > 0;
  const magnitude = Math.hypot(direction.x, direction.y) || 1;
  const desiredSpeed = direction.x || direction.y ? Math.min(99, baseSpeed * (dashing ? 3.5 : 1)) : 0;
  const desiredVelocity = alive
    ? { x: direction.x / magnitude * desiredSpeed, y: direction.y / magnitude * desiredSpeed }
    : { x: 0, y: 0 };
  const easing = 1 - Math.exp(-(desiredSpeed > 0 ? 24 : 18) * elapsed);
  riftState.velocity.x += (desiredVelocity.x - riftState.velocity.x) * easing;
  riftState.velocity.y += (desiredVelocity.y - riftState.velocity.y) * easing;
  if (Math.hypot(riftState.velocity.x, riftState.velocity.y) < 0.025) riftState.velocity = { x: 0, y: 0 };
  target.x = Math.max(5, Math.min(95, target.x + riftState.velocity.x * elapsed));
  target.y = Math.max(5, Math.min(95, target.y + riftState.velocity.y * elapsed));
  if (riftState.serverCorrection) {
    const correction = riftState.serverCorrection;
    const correctionBlend = 1 - Math.exp(-10 * elapsed);
    target.x += (correction.x - target.x) * correctionBlend;
    target.y += (correction.y - target.y) * correctionBlend;
    if (Math.hypot(correction.x - target.x, correction.y - target.y) < 0.08) riftState.serverCorrection = null;
  }
  const moving = Math.hypot(riftState.velocity.x, riftState.velocity.y) > 0.01;
  if (!movingInBattle && (moving || riftState.serverCorrection)) riftState.positionSynced = true;
  const layer = movingInBattle ? document.getElementById('rift-battle-players') : document.getElementById('rift-player-list');
  const avatar = layer?.querySelector(`[data-player-key="${CSS.escape(String(currentUser?.username || '').toLowerCase())}"]`);
  if (avatar) {
    riftSetAvatarFacing(avatar, target.x - previousX);
    avatar.style.left = `${target.x}%`;
    avatar.style.top = `${target.y}%`;
  }
  const sendInterval = moving ? 50 : 250;
  if (timestamp - riftLastMoveSentAt >= sendInterval) {
    riftLastMoveSentAt = timestamp;
    window.emitRiftEvent?.(movingInBattle ? 'rift-boss-move' : 'rift-move', {
      ...(movingInBattle ? { battleId: riftState.battle.battleId } : {}),
      x: target.x,
      y: target.y
    });
  }
  if (!movingInBattle) riftUpdateNpcProximity();
  riftUpdateRaidCountdown();
  riftUpdateAbilityButton();
  riftMoveFrame = requestAnimationFrame(riftMovementFrame);
}

function riftDash() {
  if (gameState.currentDimension !== 'rift-realm' || !riftState.battle || riftState.battleHealth <= 0) return;
  const now = performance.now();
  if (now < riftDashCooldownUntil) return;
  const x = Number(riftHeldKeys.has('d') || riftHeldKeys.has('arrowright')) - Number(riftHeldKeys.has('a') || riftHeldKeys.has('arrowleft'));
  const y = Number(riftHeldKeys.has('s') || riftHeldKeys.has('arrowdown')) - Number(riftHeldKeys.has('w') || riftHeldKeys.has('arrowup'));
  const length = Math.hypot(x, y) || 1;
  riftDashDirection = x || y
    ? { x: x / length, y: y / length }
    : riftLastMoveDirection;
  if (!window.emitRiftEvent?.('rift-boss-dash', { battleId: riftState.battle.battleId })) return;
  riftDashUntil = now + 320;
  riftDashCooldownUntil = now + 1600;
}

function riftUpdateDashButton(now = performance.now()) {
  const button = document.getElementById('rift-dash-button');
  if (!button) return;
  const remaining = Math.max(0, riftDashCooldownUntil - now);
  const available = Boolean(riftState.battle && riftState.battleHealth > 0 && remaining <= 0);
  button.disabled = !available;
  button.textContent = available ? 'DASH · Q' : remaining > 0 ? `DASH · Q · ${(remaining / 1000).toFixed(1)}s` : 'DASH · Q';
}

async function enterOrUnlockForgeRealm() {
  if (isEnteringDimension) return;
  const action = document.getElementById('forge-realm-action');
  isEnteringDimension = true;
  if (action) action.disabled = true;
  try {
    if (!gameState.forgeRealmUnlocked) {
      const unlock = await handleAPI('/api/realms/forge/unlock', { method: 'POST' });
      if (!unlock.success || !unlock.user) throw new Error(unlock.error || 'Unable to unlock Forge Realm.');
      currentUser = unlock.user;
      updateUI(currentUser);
    }
    const entry = await handleAPI('/api/enter-dimension', { method: 'POST', body: { dimension: 'forge-realm' } });
    if (!entry.success || !entry.user) throw new Error(entry.error || 'Unable to enter Forge Realm.');
    currentUser = entry.user;
    updateUI(currentUser);
    closeRealmSelector();
    enterForgeRealm();
  } catch (error) {
    showPopup(error.message, 'error');
  } finally {
    isEnteringDimension = false;
    renderRealmSelector();
  }
}

function enterForgeRealm() {
  showRealmTransition('Forge Realm', 'enter', 'forge');
  document.body.classList.add('realm-active');
  document.getElementById('game-page').classList.add('hidden');
  document.getElementById('forge-dimension')?.classList.remove('hidden');
  gameState.currentDimension = 'forge-realm';
  window.updatePlayerActivity?.('At the Forge');
  renderForgeState();
}

function showRealmTransition(realmName, mode = 'enter', realmType = 'portal') {
  const overlay = document.getElementById('realm-transition-overlay');
  if (!overlay) return;
  overlay.classList.remove('hidden');
  overlay.classList.remove('sea-realm', 'forge-realm', 'rift-realm');
  overlay.classList.add(realmType === 'sea' ? 'sea-realm' : realmType === 'rift' ? 'rift-realm' : 'forge-realm');
  overlay.classList.toggle('is-leaving', mode === 'leave');
  overlay.innerHTML = `
    <div class="realm-transition-panel">
      <span class="realm-transition-kicker">${mode === 'enter' ? 'Entering' : 'Leaving'}</span>
      <strong>${realmName}</strong>
    </div>
  `;
  clearTimeout(showRealmTransition.timer);
  showRealmTransition.timer = setTimeout(() => {
    overlay.classList.add('hidden');
    overlay.classList.remove('is-leaving');
  }, 1100);
}

function updateForgeCraftStatus() {
  const items = gameState.itemInventory;
  const potions = currentUser?.potions || {};
  const luckNeedVial = Math.max(0, 1 - (Number(items.empty_vial) || 0));
  const luckNeedPotion = Math.max(0, 3 - (Number(potions.luck) || 0));
  const controllerNeedClovers = Math.max(0, 10 - (Number(items.clovers) || 0));
  const controllerNeedStickers = Math.max(0, 3 - (Number(items.old_potato_sticker) || 0));
  const coinNeedFragments = Math.max(0, 5 - (Number(items.fragments) || 0));
  const coinNeedVials = Math.max(0, 2 - (Number(items.empty_vial) || 0));

  const luckNote = document.getElementById('forge-luck-note');
  if (luckNote) {
    if (luckNeedVial > 0 || luckNeedPotion > 0) {
      const parts = [];
      if (luckNeedVial > 0) parts.push(`${luckNeedVial} more Empty Vial`);
      if (luckNeedPotion > 0) parts.push(`${luckNeedPotion} more Luck Potion I`);
      luckNote.textContent = `Need ${parts.join(' and ')} to craft this.`;
      luckNote.classList.add('needs-more');
    } else {
      luckNote.textContent = 'Ready to forge. This recipe is craftable now.';
      luckNote.classList.remove('needs-more');
    }
  }

  const controllerNote = document.getElementById('forge-controller-note');
  if (controllerNote) {
    if (controllerNeedClovers > 0 || controllerNeedStickers > 0) {
      const parts = [];
      if (controllerNeedClovers > 0) parts.push(`${controllerNeedClovers} more Clover Leaf${controllerNeedClovers > 1 ? 's' : ''}`);
      if (controllerNeedStickers > 0) parts.push(`${controllerNeedStickers} more Old Potato Sticker${controllerNeedStickers > 1 ? 's' : ''}`);
      controllerNote.textContent = `You still need ${parts.join(' and ')} before this works.`;
      controllerNote.classList.add('needs-more');
    } else {
      controllerNote.textContent = 'Ready to forge. You must craft this controller before activating any event.';
      controllerNote.classList.remove('needs-more');
    }
  }

  const coinNote = document.getElementById('forge-coin-ii-note');
  if (coinNote) {
    if (coinNeedFragments > 0 || coinNeedVials > 0) {
      const parts = [];
      if (coinNeedFragments > 0) parts.push(`${coinNeedFragments} more Portal Fragment${coinNeedFragments > 1 ? 's' : ''}`);
      if (coinNeedVials > 0) parts.push(`${coinNeedVials} more Empty Vial${coinNeedVials > 1 ? 's' : ''}`);
      coinNote.textContent = `Need ${parts.join(' and ')} to craft this.`;
      coinNote.classList.add('needs-more');
    } else {
      coinNote.textContent = 'Ready to forge. This recipe is craftable now.';
      coinNote.classList.remove('needs-more');
    }
  }

  const useButton = document.getElementById('use-event-controller');
  if (useButton) {
    useButton.disabled = (Number(items.event_controller) || 0) < 1;
    useButton.title = (Number(items.event_controller) || 0) < 1
      ? 'Craft an Event Controller first before activating events.'
      : 'Activate the chosen event for 2 minutes.';
  }
  const coinButton = document.getElementById('craft-coin-ii');
  if (coinButton) coinButton.disabled = coinNeedFragments > 0 || coinNeedVials > 0;
}

function renderForgeState() {
  const items = gameState.itemInventory;
  const potions = currentUser?.potions || {};
  const refs = {
    'forge-fragments': items.fragments,
    'forge-clovers': items.clovers,
    'forge-stickers': items.old_potato_sticker,
    'forge-vials': items.empty_vial,
    'forge-luck': potions.luck,
    'forge-controllers': items.event_controller
  };
  Object.entries(refs).forEach(([id, count]) => {
    const element = document.getElementById(id);
    if (element) element.textContent = Number(count) || 0;
  });
  const luckButton = document.getElementById('craft-luck-v');
  const controllerButton = document.getElementById('craft-event-controller');
  const coinButton = document.getElementById('craft-coin-ii');
  const luckMissing = (Number(items.empty_vial) || 0) < 1 || (Number(potions.luck) || 0) < 3;
  const controllerMissing = (Number(items.clovers) || 0) < 10 || (Number(items.old_potato_sticker) || 0) < 3;
  if (luckButton) luckButton.disabled = luckMissing;
  if (controllerButton) controllerButton.disabled = controllerMissing;
  if (coinButton) coinButton.disabled = (Number(items.fragments) || 0) < 5 || (Number(items.empty_vial) || 0) < 2;
  updateForgeCraftStatus();
}

let activeForgeMiniGame = null;

function startForgeMiniGame(recipe) {
  const overlay = document.getElementById('forge-mini-game');
  const meter = document.getElementById('forge-mini-fill');
  const status = document.getElementById('forge-mini-status');
  const button = document.getElementById('forge-mini-button');
  const cancel = document.getElementById('forge-mini-cancel');
  if (!overlay || !meter || !status || !button || !cancel) {
    craftForgeRecipeNow(recipe);
    return;
  }

  activeForgeMiniGame = {
    recipe,
    progress: 0,
    target: 10,
    interval: null,
    complete: false
  };

  overlay.classList.remove('hidden');
  meter.style.width = '0%';
  status.textContent = '0.0s / 10.0s';
  button.textContent = 'Click to charge';
  button.onclick = () => {
    if (!activeForgeMiniGame || activeForgeMiniGame.complete) return;
    activeForgeMiniGame.progress = Math.min(activeForgeMiniGame.target, activeForgeMiniGame.progress + 0.55);
    const percent = (activeForgeMiniGame.progress / activeForgeMiniGame.target) * 100;
    meter.style.width = `${percent}%`;
    status.textContent = `${activeForgeMiniGame.progress.toFixed(1)}s / ${activeForgeMiniGame.target.toFixed(1)}s`;
    if (activeForgeMiniGame.progress >= activeForgeMiniGame.target) {
      activeForgeMiniGame.complete = true;
      button.textContent = 'Forge complete';
      setTimeout(() => {
        overlay.classList.add('hidden');
        craftForgeRecipeNow(activeForgeMiniGame.recipe);
      }, 220);
    }
  };

  cancel.onclick = () => {
    overlay.classList.add('hidden');
    activeForgeMiniGame = null;
  };
}

async function craftForgeRecipe(recipe) {
  startForgeMiniGame(recipe);
}

async function craftForgeRecipeNow(recipe) {
  const response = await handleAPI('/api/forge/craft', { method: 'POST', body: { recipe } });
  if (!response.success || !response.user) {
    showPopup(response.error || 'Unable to craft that recipe.', 'error');
    activeForgeMiniGame = null;
    return;
  }
  currentUser = response.user;
  updateUI(currentUser);
  showPopup(recipe === 'luck-v' ? 'Crafted Luck Potion V.' : recipe === 'coin-ii' ? 'Crafted Coin Potion II.' : 'Crafted an Event Controller.');
  activeForgeMiniGame = null;
}

async function useForgeEventController() {
  const eventName = document.getElementById('forge-event-select')?.value;
  const response = await handleAPI('/api/forge/use-event-controller', { method: 'POST', body: { eventName } });
  if (!response.success || !response.user) {
    showPopup(response.error || 'Unable to activate the Event Controller.', 'error');
    return;
  }
  currentUser = response.user;
  updateUI(currentUser);
  showPopup(`${response.event.title} activated for two minutes.`);
}

function enterDeepSea() {
  showRealmTransition('Sea Realm', 'enter', 'sea');
  document.body.classList.add('realm-active');
  document.getElementById('game-page').classList.add('hidden');
  const dsDiv = document.getElementById('deep-sea-dimension');
  dsDiv.classList.remove('hidden');
  gameState.currentDimension = 'deep-sea';
  window.updatePlayerActivity?.('Diving in the Sea Realm');

  // Generate bubbles
  const bubbleContainer = document.querySelector('.bubbles');
  bubbleContainer.innerHTML = '';
  for (let i = 0; i < 10; i++) {
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.style.left = Math.random() * 100 + '%';
    bubble.style.setProperty('--bubble-size', `${6 + Math.random() * 24}px`);
    bubble.style.animationDuration = (Math.random() * 6) + 's';
    bubble.style.animationDelay = Math.random() * 2 + 's';
    bubbleContainer.appendChild(bubble);
  }

  bindDiveControls();
  startDive();
  showPopup('Click the sonar signals to collect them.');
}

function bindDiveControls() {
  if (document.documentElement.dataset.diveControlsBound) return;
  document.getElementById('dive-rescan')?.addEventListener('click', startDive);
  document.documentElement.dataset.diveControlsBound = 'true';
}

async function startDive() {
  const response = await handleAPI('/api/sea/dive/start', { method: 'POST' });
  if (!response.success && response.status === 429 && response.dive) {
    gameState.diveServerOffset = Number(response.serverTime) - Date.now() || 0;
    renderDiveMap(response.dive);
    clearTimeout(diveRetryTimer);
    const retryDelay = Math.max(100, Number(response.retryAfterMs) || Number(response.cooldownUntil) - Number(response.serverTime) + 100);
    diveRetryTimer = setTimeout(() => {
      if (gameState.currentDimension === 'deep-sea') startDive();
    }, retryDelay);
    return;
  }
  if (!response.success || !response.dive) {
    showPopup(response.error || 'Unable to start the dive.', 'error');
    return;
  }
  clearTimeout(diveRetryTimer);
  diveRetryTimer = null;
  gameState.diveServerOffset = Number(response.serverTime) - Date.now() || 0;
  gameState.dive = null;
  renderDiveMap(response.dive);
}

function renderDiveMap(dive) {
  const map = document.getElementById('dive-map');
  if (!map) return;
  const rebuildNodes = !gameState.dive || gameState.dive.nodes.map(node => node.id).join() !== dive.nodes.map(node => node.id).join();
  gameState.dive = dive;
  if (rebuildNodes) {
    map.querySelectorAll('.dive-cache').forEach(node => node.remove());
    dive.nodes.forEach(node => {
      const marker = document.createElement('button');
      marker.type = 'button';
      marker.className = 'dive-cache';
      marker.dataset.nodeId = node.id;
      marker.style.left = `${node.x}%`;
      marker.style.top = `${node.y}%`;
      marker.setAttribute('aria-label', `Collect sonar signal ${node.id.slice(0, 8)}`);
      marker.textContent = '✧';
      marker.addEventListener('click', () => collectDiveSignal(node.id, marker));
      map.appendChild(marker);
    });
  }
  dive.nodes.forEach(node => {
    const marker = map.querySelector(`[data-node-id="${node.id}"]`);
    marker?.classList.toggle('collected', node.collected);
    if (marker) {
      marker.disabled = node.collected;
      marker.textContent = node.collected ? '✓' : '✧';
    }
  });
  const remaining = document.getElementById('dive-remaining');
  const status = document.getElementById('dive-status');
  if (remaining) remaining.textContent = `${dive.remaining} SIGNAL${dive.remaining === 1 ? '' : 'S'} LEFT`;
  if (status) status.textContent = dive.remaining ? 'Click any signal to recover its contents.' : 'All signals recovered. Wait two minutes before your next dive.';
  updateDiveCooldown(dive);
}

function formatDiveTime(milliseconds) {
  const seconds = Math.ceil(Math.max(0, milliseconds) / 1000);
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

function updateDiveCooldown(dive = gameState.dive) {
  const rescan = document.getElementById('dive-rescan');
  const status = document.getElementById('dive-status');
  if (!dive) return;
  const serverNow = Date.now() + (Number(gameState.diveServerOffset) || 0);
  const remainingMs = Math.max(0, Number(dive.cooldownUntil) - serverNow);
  const timeText = formatDiveTime(remainingMs);
  if (rescan) {
    rescan.disabled = dive.remaining > 0 || remainingMs > 0;
    rescan.textContent = dive.remaining > 0 ? 'COLLECT ALL SIGNALS' : remainingMs > 0 ? `NEW DIVE · ${timeText}` : 'NEW DIVE';
  }
  if (dive.remaining === 0 && status) {
    status.textContent = remainingMs > 0
      ? `All signals recovered. Wait two minutes; ${timeText} remaining.`
      : 'All signals recovered. Your next dive is ready.';
  }
  const realmStatus = document.getElementById('sea-realm-status');
  if (realmStatus && gameState.seaRealmUnlocked) {
    const nextDive = dive.remaining === 0
      ? remainingMs > 0 ? ` · New dive in ${timeText}` : ' · New dive is ready'
      : '';
    realmStatus.textContent = `Permanently unlocked · entry is free${nextDive}`;
  }
  clearInterval(diveCooldownTimer);
  diveCooldownTimer = null;
  if (dive.remaining === 0 && remainingMs > 0) {
    diveCooldownTimer = setInterval(() => updateDiveCooldown(), 1000);
  }
}

async function collectDiveSignal(nodeId, marker) {
  if (diveCollectPending || marker.disabled) return;
  diveCollectPending = true;
  marker.disabled = true;
  marker.classList.add('collecting');
  try {
    const response = await handleAPI('/api/sea/dive/collect', { method: 'POST', body: { nodeId } });
    if (!response.success || !response.dive || !response.result) {
      marker.disabled = false;
      marker.classList.remove('collecting');
      showPopup(response.error || 'Unable to collect that signal.', 'error');
      return;
    }
    if (Number.isFinite(Number(response.serverTime))) gameState.diveServerOffset = Number(response.serverTime) - Date.now();
    renderDiveMap(response.dive);
    const result = response.result;
    currentUser = result.user;
    updateUI(currentUser);
    const serialText = result.serialNumber ? ` · Serial #${String(result.serialNumber).padStart(6, '0')}` : '';
    const diveResult = document.getElementById('dive-result');
    diveResult.textContent = `${result.name}${serialText} · ${formatRollChance(result.rollChance)}`;
    animateRarityAlias(diveResult, result, `${serialText} · ${formatRollChance(result.rollChance)}`);
    if (result.itemType === 'potion') showPopup(`Found ${result.name}; added to your potion inventory.`);
    else if (result.key === 'treasure-chest') showPopup(`Treasure Chest recovered! +${formatCoins(result.reward)} coins.`);
    else showPopup(`Recovered ${result.name}${serialText}! +${formatCoins(result.reward)} coins.`, result.color || '#38bdf8');
    if (result.globalRevealToken) {
      handleAPI('/api/announce-global-reveal', { method: 'POST', body: { token: result.globalRevealToken } });
    }
  } finally {
    diveCollectPending = false;
  }
}

function exitDeepSea() {
  clearInterval(diveCooldownTimer);
  diveCooldownTimer = null;
  clearTimeout(diveRetryTimer);
  diveRetryTimer = null;
  showRealmTransition('Sea Realm', 'leave', 'sea');
  document.getElementById('deep-sea-dimension').classList.add('hidden');
  document.getElementById('game-page').classList.remove('hidden');
  gameState.currentDimension = null;
  document.body.classList.remove('realm-active');
  window.updatePlayerActivity?.('At the RNG console');
}

function exitForgeRealm() {
  showRealmTransition('Forge Realm', 'leave', 'forge');
  document.getElementById('forge-dimension')?.classList.add('hidden');
  document.getElementById('game-page').classList.remove('hidden');
  gameState.currentDimension = null;
  document.body.classList.remove('realm-active');
  window.updatePlayerActivity?.('At the RNG console');
}

// ==================== CODE REDEMPTION ====================
function redeemCode() {
  const input = document.getElementById('code-input');
  const code = input.value.trim().toUpperCase();

  if (!code) {
    showPopup('Enter a code!', 'error');
    return;
  }

  // Call backend to redeem code
  handleAPI('/api/redeem-code', { method: 'POST', body: { code } }).then(response => {
    if (response.success) {
      currentUser = response.user;
      gameState.userTitles = currentUser.titles || [];
      const titleName = TITLES.find(t => t.id === response.title)?.name;
      const redemptionMessage = titleName ? `Code redeemed! Title unlocked: ${titleName}` : `Code redeemed! ${response.reward}`;
      const remainingUsesMessage = Number.isInteger(response.usesRemaining)
        ? response.usesRemaining === 0
          ? ' No more uses remain.'
          : ` ${response.usesRemaining} more ${response.usesRemaining === 1 ? 'player can' : 'players can'} use this code.`
        : '';
      showPopup(`${redemptionMessage}${remainingUsesMessage}`);
      input.value = '';
      renderTitles();
      updateUI(currentUser);
    } else {
      showPopup(response.error || 'Invalid code', 'error');
      input.value = '';
    }
  });
}

// ==================== INVENTORY RENDERING ====================
function renderInventory(user) {
  // Rarities sub-tab
  const rarGrid = document.getElementById('inv-rarities-grid');
  if (rarGrid) {
    rarGrid.innerHTML = '';
    const rarities = user.inventory?.rarities || {};
    const hasItems = Object.keys(rarities).length > 0;
    if (!hasItems) {
      rarGrid.innerHTML = '<div style="grid-column:1/-1;color:rgba(241,245,249,0.7);text-align:center; padding: 20px;">🎲 No rare items yet. Roll to collect!</div>';
    } else {
      Object.entries(rarities).forEach(([key, count]) => {
        const rarity = [...rarityOptions, ...globalOptions, ...diveGlobalOptions, ...halloweenRarities].find(r => r.key === key);
        if (!rarity) return;
        const card = document.createElement('div');
        const rarityColor = ['#0f172a', '#000000', '#1e3a8a'].includes(rarity.color.toLowerCase()) ? '#93c5fd' : rarity.color;
        card.className = `inventory-item rarity-card${rarity.isGlobal ? ' global-rarity-card' : ''}`;
        card.style.setProperty('--rarity-color', rarityColor);
        if (rarity.isGlobal) card.style.setProperty('--rarity-glow', rarity.glowColor || rarity.color);
        const serialNumbers = rarity.halloweenOnly ? (user.inventory?.halloweenSerials?.[key] || []) : [];
        const latestSerial = serialNumbers.at(-1);
        const serialLabel = latestSerial
          ? `<span class="rarity-serials">Latest serial: #${String(latestSerial).padStart(6, '0')}</span>`
          : '';
        card.innerHTML = `
          <div class="rarity-card-head">
            <h4><span class="glitch-rarity-name">${escapeHtml(rarity.name)}</span></h4>
            <span class="rarity-count">x${Number(count) || 0}</span>
          </div>
          <span class="rarity-reward">🪙 ${formatCoins(rarity.reward)} per drop</span>
          ${serialLabel}
        `;
        rarGrid.appendChild(card);
        animateRarityAlias(card.querySelector('.glitch-rarity-name'), rarity, '', true);
      });
    }
  }

  // Potions sub-tab
  const potGrid = document.getElementById('inv-potions-grid');
  if (potGrid) {
    potGrid.innerHTML = '';
    const potions = currentUser?.potions || gameState.potionInventory;
    const hasPotions = Object.keys(POTIONS).some(key => (Number(potions[key]) || 0) > 0);
    if (!hasPotions) {
      potGrid.innerHTML = '<div style="grid-column:1/-1;color:rgba(241,245,249,0.7);text-align:center; padding: 20px;">🧪 No potions. Buy some in the shop!</div>';
    } else {
      Object.entries(POTIONS).forEach(([key, potion]) => {
        const count = potions[key] || 0;
        if (count <= 0) return;
        const emoji = key.startsWith('luck') ? '🍀' : key.startsWith('coin') ? '🪙' : '⚡';
        const card = document.createElement('div');
        card.className = 'inventory-item potion-inventory-item';
        card.innerHTML = `
          <div class="potion-inventory-copy">
            <h4>${emoji} ${potion.name}</h4>
            <span>x${count} available</span>
            ${key === 'coin-ii' ? '<small>4× coins · stack cap up to 99×</small>' : key === 'finn-potion' ? '<small>10× coins · 99× luck · respects the 99× cap</small>' : ''}
          </div>
          <button class="btn potion-use" type="button">Use Now</button>
        `;
        card.querySelector('.potion-use')?.addEventListener('click', () => usePotion(key));
        potGrid.appendChild(card);
      });
    }
  }

  // Items sub-tab
  const itemGrid = document.getElementById('inv-items-grid');
  if (itemGrid) {
    itemGrid.innerHTML = '';
    const items = [
      { name: 'Portal Fragments', count: gameState.itemInventory.fragments || 0, emoji: '🔮' },
      { name: 'Clover Leaves', count: gameState.itemInventory.clovers || 0, emoji: '🍀' },
      { name: 'Sea Essence', count: gameState.itemInventory.essence || 0, emoji: '💧' },
        { name: 'Light Essence', count: gameState.itemInventory.light_essence || 0, emoji: '✨' },
      { name: 'Finn Energy', count: gameState.itemInventory.finn_energy || 0, emoji: '⚡' },
      { name: 'Molten Rock', count: gameState.itemInventory.molten_rock || 0, emoji: '🌋' },
      { name: 'Ancient Ore', count: gameState.itemInventory.ancient_ore || 0, emoji: '⛏️' },
      { name: 'Event Controller', count: gameState.itemInventory.event_controller || 0, emoji: '🎛️' },
      { name: 'Treasure Chest', count: gameState.itemInventory.treasure_chest || 0, emoji: '🧰', openChest: true },
      { name: 'Giant Present', count: gameState.itemInventory.giant_present || 0, emoji: '🎁', openGiantPresent: true },
      { name: 'The X Ticket', count: gameState.itemInventory.x_ticket || 0, emoji: '🎟️' },
      { name: 'Old Potato Sticker', count: gameState.itemInventory.old_potato_sticker || 0, emoji: '🏷️' },
      { name: 'Empty Vial', count: gameState.itemInventory.empty_vial || 0, emoji: '🧪' }
    ];
    items.forEach(item => {
      if (item.count > 0) {
        const card = document.createElement('div');
        card.className = 'inventory-item';
        const presentOpensAt = Date.UTC(2026, 11, 25);
        const presentButton = item.openGiantPresent
          ? `<button class="btn open-giant-present" type="button" ${Date.now() < presentOpensAt ? 'disabled title="Opens December 25"' : ''}>${Date.now() < presentOpensAt ? 'Opens Dec 25' : 'Open Present'}</button>`
          : '';
        card.innerHTML = `<div><h4>${item.emoji} ${item.name}</h4><span>${item.count}x available</span></div>${item.openChest ? '<button class="btn open-treasure-chest" type="button">Open</button>' : ''}${presentButton}`;
        card.querySelector('.open-treasure-chest')?.addEventListener('click', openTreasureChest);
        card.querySelector('.open-giant-present')?.addEventListener('click', event => openGiantPresent(event.currentTarget));
        itemGrid.appendChild(card);
      }
    });
    if (items.every(i => i.count === 0)) {
      itemGrid.innerHTML = '<div style="grid-column:1/-1;color:rgba(241,245,249,0.7);text-align:center; padding: 20px;">🛍️ No items yet. Purchase from the shop!</div>';
    }
  }
}

async function openTreasureChest() {
  const response = await handleAPI('/api/sea/open-treasure-chest', { method: 'POST' });
  if (!response.success || !response.user) {
    showPopup(response.error || 'Unable to open the Treasure Chest.', 'error');
    return;
  }
  currentUser = response.user;
  updateUI(currentUser);
  showPopup('Found an Old Potato Sticker and an Empty Vial!');
}

async function openGiantPresent(button) {
  if (button.disabled) return;
  button.disabled = true;
  const response = await handleAPI('/api/items/giant-present/open', { method: 'POST' });
  if (!response.success || !response.user) {
    showPopup(response.error || 'Unable to open the Giant Present.', 'error');
    button.disabled = false;
    return;
  }
  currentUser = response.user;
  updateUI(currentUser);
  showPopup(`Merry Christmas! You received Corrupted Lord Finn, an X Ticket, and ${formatCoins(response.bonusCoins)} coins!`, '#7c3aed');
}

function renderRarityCatalog() {
  const renderRows = (listId, options) => {
    const list = document.getElementById(listId);
    if (!list) return;
    list.innerHTML = '';
    options.sort((left, right) => left.chance - right.chance).forEach((rarity, index) => {
      const row = document.createElement('div');
      const rarityColor = ['#0f172a', '#000000', '#1e3a8a'].includes(rarity.color.toLowerCase()) ? '#93c5fd' : rarity.color;
      row.className = `rarity-catalog-row${rarity.isGlobal ? ' global-catalog-row' : ''}${rarity.diveOnly ? ' dive-only-rarity' : ''}${rarity.halloweenOnly ? ' halloween-rarity' : ''}`;
      row.style.setProperty('--rarity-color', rarityColor);
      if (rarity.isGlobal) row.style.setProperty('--rarity-glow', rarity.glowColor || rarity.color);
      const rarityTag = rarity.riftOnly ? ' RIFT ONLY' : rarity.diveOnly ? ' SEA ONLY' : rarity.halloweenOnly ? ' HALLOWEEN ONLY' : '';
      row.innerHTML = `<span class="rarity-rank">${String(index + 1).padStart(2, '0')}</span><strong><span class="glitch-rarity-name">${escapeHtml(rarity.name)}</span>${rarityTag ? `<small>${rarityTag}</small>` : ''}</strong><span class="rarity-catalog-rate">${rarity.chance}%</span>`;
      list.appendChild(row);
      animateRarityAlias(row.querySelector('.glitch-rarity-name'), rarity, '', true);
    });
  };
  const normalRarities = [...rarityOptions.filter(rarity => !rarity.halloweenOnly), ...globalOptions, ...diveGlobalOptions.filter(rarity => rarity.isGlobal)];
  renderRows('rarity-catalog-list', normalRarities);
  const normalRarityCount = document.getElementById('rarity-catalog-count');
  if (normalRarityCount) normalRarityCount.textContent = `${normalRarities.length} drops · rarest first`;

  const secretCatalog = document.getElementById('secret-index');
  const secretSummary = secretCatalog?.querySelector('summary');
  if (secretCatalog && secretSummary && !secretCatalog.dataset.gateBound) {
    const blockLockedAccess = event => {
      if (gameState.portalUnlocked) return;
      if (event.type === 'keydown' && !['Enter', ' '].includes(event.key)) return;
      event.preventDefault();
      showPopup('Unlock the Portal Gateway to view exclusive rarities.', 'error');
    };
    secretSummary.addEventListener('click', blockLockedAccess);
    secretSummary.addEventListener('keydown', blockLockedAccess);
    secretCatalog.dataset.gateBound = 'true';
  }
  const exclusiveRarities = [...diveGlobalOptions, ...halloweenRarities];
  renderRows('secret-catalog-list', gameState.portalUnlocked ? exclusiveRarities : []);
  if (secretCatalog) secretCatalog.open = false;
  if (secretSummary) {
    secretSummary.setAttribute('aria-disabled', String(!gameState.portalUnlocked));
    secretSummary.querySelector('span').textContent = gameState.portalUnlocked
      ? 'Realm and event rarities · rarest first'
      : 'Locked · unlock Portal Gateway';
  }
}

function isProfileImageData(avatar) {
  return /^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/]+={0,2}$/i.test(String(avatar || ''));
}

function renderProfileAvatarPreview(container, avatar) {
  if (!container) return;
  container.replaceChildren();
  if (isProfileImageData(avatar)) {
    const image = document.createElement('img');
    image.src = avatar;
    image.alt = '';
    image.className = 'profile-avatar-image';
    container.appendChild(image);
  } else {
    container.textContent = PROFILE_AVATARS.includes(avatar) ? avatar : '🙂';
  }
}

async function createProfileAvatarDataUrl(file) {
  if (file.size > 50 * 1024 * 1024) throw new Error('Choose an image smaller than 50 MB.');
  let image;
  let releaseImage = () => image?.close?.();
  try {
    image = await createImageBitmap(file);
  } catch {
    const source = URL.createObjectURL(file);
    image = new Image();
    image.src = source;
    try {
      await image.decode();
      releaseImage = () => URL.revokeObjectURL(source);
    } catch {
      URL.revokeObjectURL(source);
      throw new Error('Choose a valid image file.');
    }
  }
  const imageWidth = image.width || image.naturalWidth;
  const imageHeight = image.height || image.naturalHeight;
  if (!imageWidth || !imageHeight || imageWidth > 16000 || imageHeight > 16000) {
    releaseImage();
    throw new Error('That picture has unsupported dimensions.');
  }
  try {
    const cropSize = Math.min(imageWidth, imageHeight);
    const cropX = (imageWidth - cropSize) / 2;
    const cropY = (imageHeight - cropSize) / 2;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Picture editing is unavailable in this browser.');
    const encode = (size, quality, type) => {
      canvas.width = size;
      canvas.height = size;
      context.drawImage(image, cropX, cropY, cropSize, cropSize, 0, 0, size, size);
      return canvas.toDataURL(type, quality);
    };
    for (const [size, quality] of [[128, 0.78], [112, 0.64], [96, 0.52], [80, 0.42], [64, 0.34], [48, 0.28]]) {
      let avatar = encode(size, quality, 'image/webp');
      if (!avatar.startsWith('data:image/webp;')) avatar = encode(size, quality, 'image/jpeg');
      if (avatar.length <= 32_768 && isProfileImageData(avatar)) return avatar;
    }
    throw new Error('That picture could not be compressed enough. Try a simpler image.');
  } finally {
    releaseImage();
  }
}

// ==================== UI UPDATES ====================
function updateUI(user) {
  currentUser = user;
  window.updateAdminChatVisibility?.();
  gameState.totalRolls = Number(user.spins) || 0;
  if (user.is_admin) setShutdownScreen(false);
  
  // Load game state from user
  gameState.itemInventory = user.items || { fragments: 0, clovers: 0, essence: 0, light_essence: 0, finn_energy: 0, molten_rock: 0, ancient_ore: 0, event_controller: 0, old_potato_sticker: 0, empty_vial: 0, treasure_chest: 0, x_ticket: 0, giant_present: 0 };
  gameState.potionInventory = user.potions || { luck: 0, 'luck-ii': 0, coin: 0, speed: 0 };
  gameState.userTitles = user.titles || [];
  gameState.activeTitle = user.active_title || null;
  gameState.activeEffects = user.active_effects || {};
  gameState.portalUnlocked = true;
  gameState.seaRealmUnlocked = true;
  gameState.forgeRealmUnlocked = true;
  gameState.riftRealmUnlocked = true;
    window.updateGatewayWatch?.();
  
  const usernameDisplay = document.getElementById('game-username');
  usernameDisplay.textContent = user.username;
  usernameDisplay.classList.remove('title-owner', 'title-admin', 'title-birthday-boy', 'title-to-the-stars', 'title-worlds-richest', 'title-billionaire', 'title-this-is-my-year', 'title-silver-shine');
  if (['owner', 'admin', 'birthday-boy', 'to-the-stars', 'worlds-richest', 'billionaire', 'this-is-my-year'].includes(user.active_title)) {
    usernameDisplay.classList.add(`title-${user.active_title}`);
  }
  if (SILVER_SHINE_TITLE_IDS.has(user.active_title)) usernameDisplay.classList.add('title-silver-shine');
  const profileForm = document.getElementById('profile-editor-form');
  if (profileForm) {
    profileForm.elements.avatar.value = user.profile?.avatar || '🙂';
    renderProfileAvatarPreview(document.getElementById('profile-avatar-preview'), user.profile?.avatar || '🙂');
    const avatarFile = document.getElementById('profile-avatar-file');
    if (avatarFile) avatarFile.value = '';
  }
  document.getElementById('game-coins').textContent = `🪙 ${formatCoins(user.coins)} coins`;
  const totalRolls = document.getElementById('settings-total-rolls');
  if (totalRolls) totalRolls.textContent = formatCoins(user.spins || 0);
  updatePlaytimeDisplay(user.playtime_seconds);

  // Show admin button if user is admin
  const adminBtn = document.getElementById('admin-btn');
  if (adminBtn) {
    if (user.is_admin || (user.titles || []).includes('admin')) {
      adminBtn.classList.remove('hidden');
      adminBtn.textContent = user.is_admin ? 'Owner Panel' : 'Admin Panel';
    } else {
      adminBtn.classList.add('hidden');
    }
  }
  document.querySelectorAll('.owner-only-event').forEach(card => card.classList.toggle('hidden', !user.is_admin));

  document.getElementById('reward-display').textContent = `🪙 Reward: 0 coins`;

  checkTitleUnlocks(user);
  renderTitles();
  renderInventory(user);
  renderRarityCatalog();
  if (!gameState.shopNextRestockAt) loadShopRotation();
  renderShop();
  updatePortalUI();
  renderForgeState();
  updatePotionDisplay();
  renderRealmSelector();
  syncCurrentActivity();
  updateAutoRollUI();
}

function updateAutoRollUI() {
  const button = document.getElementById('auto-roll-btn');
  if (!button) return;
  const unlocked = gameState.totalRolls >= 100;
  button.disabled = !unlocked;
  button.textContent = unlocked ? `AUTO ROLL ${gameState.autoRollEnabled ? 'ON' : 'OFF'}` : `AUTO ROLL · ${gameState.totalRolls}/100`;
  button.setAttribute('aria-pressed', String(gameState.autoRollEnabled));
  button.title = unlocked ? 'Toggle automatic rolling' : 'Unlocks after 100 total rolls';
}

function syncCurrentActivity() {
  if (gameState.currentDimension === 'deep-sea') {
    window.updatePlayerActivity?.('Diving in the Sea Realm');
    return;
  }
  if (gameState.currentDimension === 'forge-realm') {
    window.updatePlayerActivity?.('At the Forge');
    return;
  }
  if (gameState.currentDimension === 'rift-realm') {
    window.updatePlayerActivity?.('Exploring the Rift Realm');
    return;
  }
  const activityByTab = {
    inventory: 'Browsing inventory',
    shop: 'Using the shop',
    titles: 'Browsing titles',
    chat: 'In chat',
    settings: 'Viewing settings'
  };
  window.updatePlayerActivity?.(activityByTab[document.querySelector('.content-tab.active')?.dataset.tab] || 'At the RNG console');
}

function updatePortalUI() {
  const portal = document.getElementById('portal-container');
  const lock = document.getElementById('portal-lock');
  const unlockBtn = document.getElementById('unlock-portal-btn');
  const status = document.getElementById('portal-status');
  const fragmentsText = document.getElementById('portal-fragments-needed');

  const fragments = gameState.itemInventory.fragments || 0;
  if (portal) portal.classList.toggle('portal-open', gameState.portalUnlocked);
  if (gameState.portalUnlocked) {
    if (lock) lock.style.display = 'none';
    if (unlockBtn) unlockBtn.style.display = 'none';
    if (status) status.textContent = 'Gateway Online';
    if (fragmentsText) fragmentsText.textContent = gameState.seaRealmUnlocked
      ? gameState.forgeRealmUnlocked ? 'Sea Realm and Forge Realm are permanently unlocked.' : 'Sea Realm unlocked · Forge Realm needs 1 Ancient Ore and 30 Molten Rock.'
      : 'Choose a realm · Sea Realm costs 1 Essence; Forge Realm costs 1 Ancient Ore and 30 Molten Rock.';
  } else {
    if (lock) lock.style.display = fragments < 10 ? 'block' : 'block';
    if (unlockBtn) unlockBtn.style.display = fragments >= 10 ? 'inline-flex' : 'none';
    if (status) status.textContent = fragments >= 10 ? 'Ready to unlock' : 'Locked';
    if (fragmentsText) fragmentsText.textContent = `Requires: 10 Portal Fragments (${fragments}/10)`;
  }
  renderRarityCatalog();
}

// ==================== CHAT SYSTEM ====================
function formatChatTimestamp(timestamp) {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';
  const time = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (date.toDateString() === new Date().toDateString()) return time;
  const day = date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  return `${day} · ${time}`;
}

function addChatMessage(username, message, timestamp, isSystem = false, title = null, titleColor = '#7dd3fc', isGlobalDrop = false, announceGlobalDrop = false, isAnnouncement = false, replyTo = null, messageId = null, attachment = null, containerId = null, profile = null) {
  const chatMessages = document.getElementById(containerId || (isGlobalDrop ? 'global-chat-messages' : 'chat-messages'));
  if (!chatMessages) return;
  
  const msgEl = document.createElement('div');
  const isBroadcast = isSystem && title === 'Broadcast';
  const isWelcomeMessage = isSystem && username === 'System' && message === 'Welcome to RNG 3 chat. Be kind and enjoy the roll!';
  msgEl.className = isAnnouncement ? 'chat-message admin-announcement-message' : isGlobalDrop ? 'chat-message global-drop-message' : isBroadcast ? 'chat-message broadcast-message' : isWelcomeMessage ? 'chat-message system-message welcome-message' : isSystem ? 'chat-message system-message' : 'chat-message';
  if (isGlobalDrop && title === 'OWNER PANEL DROP') msgEl.classList.add('owner-global-drop-message');
  msgEl.dataset.messageId = String(messageId || timestamp);
  if (isGlobalDrop) msgEl.style.setProperty('--drop-glow', titleColor || '#38bdf8');
  
  const time = formatChatTimestamp(timestamp);
  
  if (isSystem && !isGlobalDrop) {
    if (isBroadcast) {
      msgEl.innerHTML = `<span class="broadcast-label">📢 BROADCAST</span><span class="broadcast-message-copy">${escapeHtml(message)}</span><small>${time}</small>`;
    } else if (isWelcomeMessage) {
      msgEl.innerHTML = `<span class="welcome-message-label">✦ CHAT WELCOME</span><span class="welcome-message-copy">${escapeHtml(message)}</span><small>${time}</small>`;
    } else {
      msgEl.innerHTML = `<span class="system-message-icon" aria-hidden="true">⚡</span><span class="system-message-copy">${escapeHtml(message)}</span><small>${time}</small>`;
    }
  } else {
    const titleDefinition = TITLES.find(titleOption => titleOption.id === title || titleOption.name === title);
    if (titleDefinition?.id === 'birthday-boy' && !isGlobalDrop && !isAnnouncement) {
      msgEl.classList.add('birthday-chat-message');
    }
    let displayTitle = titleDefinition?.name || title;
    let displayColor = titleDefinition?.color || (/^#[0-9a-f]{6}$/i.test(titleColor || '') ? titleColor : '#7dd3fc');
    let textShadow = `0 0 8px ${displayColor}`;
    if (title === 'The CEO' || displayColor.toLowerCase() === '#000000') {
      displayColor = '#ffffff';
      textShadow = '0 0 16px rgba(255, 255, 255, 0.85)';
    }
    const titleRequirement = titleDefinition?.description || '';
    const prestigeTitle = titleDefinition && ['owner', 'admin', 'birthday-boy', 'global-headliner', 'halloween-2026', 'multi-millionaire', 'willpower', 'this-is-my-year', 'billionaire', 'senior', 'the-beginning', 'to-the-stars', 'worlds-richest'].includes(titleDefinition.id);
    const wearerTitleClass = ['owner', 'admin', 'birthday-boy', 'to-the-stars', 'worlds-richest', 'billionaire', 'this-is-my-year'].includes(titleDefinition?.id) ? ` title-${titleDefinition.id}` : '';
    const silverShineClass = SILVER_SHINE_TITLE_IDS.has(titleDefinition?.id) ? ' title-silver-shine' : '';
    const specialTitleShine = ['to-the-stars', 'worlds-richest'].includes(titleDefinition?.id) ? ` title-effect-${titleDefinition.id}` : '';
    const avatar = profile?.avatar || '🙂';
    const avatarContent = isProfileImageData(avatar)
      ? `<img src="${escapeHtml(avatar)}" alt="" loading="lazy">`
      : escapeHtml(PROFILE_AVATARS.includes(avatar) ? avatar : '🙂');
    const displayUser = escapeHtml(username);
    const titleLabel = displayTitle ? `<span class="chat-title-badge${prestigeTitle ? ' prestige-title' : ''}${specialTitleShine}" title="${escapeHtml(titleRequirement)}" style="--title-color:${displayColor};"><span class="chat-title-name">${titleDefinition ? renderTitleName(titleDefinition) : escapeHtml(displayTitle)}</span></span>` : '';
    const replyContext = replyTo?.username && replyTo?.message
      ? `<div class="chat-reply-context"><strong>Replying to ${escapeHtml(replyTo.username)}</strong><span>${escapeHtml(replyTo.message)}</span></div>`
      : '';
    const replyButton = !containerId && !isGlobalDrop && !isAnnouncement
      ? '<button class="chat-reply-button" type="button">Reply</button>'
      : '';
    msgEl.innerHTML = `
      ${replyContext}
      ${isAnnouncement ? '<span class="global-drop-kicker">ADMIN EVENT</span>' : ''}
      ${isGlobalDrop ? '<span class="global-drop-kicker">GLOBAL DROP</span>' : ''}
      <span class="username" style="font-weight: bold;"><span class="chat-profile-avatar" aria-hidden="true">${avatarContent}</span>${titleLabel}<span class="username-text${wearerTitleClass}${silverShineClass}">${displayUser}</span>:</span>
      <span>${escapeHtml(message)}</span>
      ${replyButton}
      <br><small style="opacity: 0.7;">${time}</small>
    `;
  }

  if (attachment?.type && attachment?.data?.startsWith(`data:${attachment.type};base64,`)) {
    const isImage = attachment.type.startsWith('image/');
    const attachmentElement = document.createElement(isImage ? 'img' : 'a');
    attachmentElement.className = isImage ? 'chat-message-attachment' : 'chat-message-attachment-link';
    attachmentElement.setAttribute('aria-label', attachment.name || 'Chat attachment');
    if (isImage) {
      attachmentElement.alt = attachment.name || 'Chat attachment';
      attachmentElement.src = attachment.data;
      attachmentElement.loading = 'lazy';
    } else {
      attachmentElement.href = attachment.data;
      attachmentElement.download = attachment.name || 'attachment';
      attachmentElement.rel = 'noopener noreferrer';
      attachmentElement.textContent = `📎 ${attachment.name || 'Download attachment'}`;
    }
    msgEl.appendChild(attachmentElement);
  }

  msgEl.querySelector('.chat-reply-button')?.addEventListener('click', () => {
    window.setChatReplyTarget?.({ username, message });
  });
  if (messageId && (currentUser?.is_admin || currentUser?.titles?.includes('admin') || currentUser?.titles?.includes('owner'))) {
    msgEl.classList.add('has-delete-button');
    const deleteButton = document.createElement('button');
    deleteButton.className = 'chat-delete-button';
    deleteButton.type = 'button';
    deleteButton.textContent = '×';
    deleteButton.title = 'Delete message';
    deleteButton.setAttribute('aria-label', 'Delete chat message');
    deleteButton.addEventListener('click', () => deleteChatMessage(msgEl.dataset.messageId, msgEl));
    msgEl.appendChild(deleteButton);
  }
  
  chatMessages.appendChild(msgEl);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  if (isGlobalDrop && announceGlobalDrop) showGlobalDropBanner(username, title, message, titleColor);
}

async function deleteChatMessage(messageId, element) {
  if (!messageId) return;
  const response = await handleAPI(`/api/chat/${encodeURIComponent(messageId)}`, { method: 'DELETE' });
  if (response.success) element?.remove();
  else showPopup(response.error || 'Unable to delete that message.', 'error');
}

function renderGlobalRarityCounts(rarities = []) {
  const container = document.getElementById('global-rarity-counts');
  if (!container) return;
  const total = rarities.reduce((sum, rarity) => sum + (Number(rarity.obtained) || 0), 0);
  const rarestFirst = rarities
    .map((rarity, index) => ({ rarity, index }))
    .sort((left, right) => {
      const leftChance = Number(left.rarity.chance);
      const rightChance = Number(right.rarity.chance);
      const chanceDifference = (Number.isFinite(leftChance) ? leftChance : Infinity)
        - (Number.isFinite(rightChance) ? rightChance : Infinity);
      return chanceDifference || left.index - right.index;
    })
    .map(({ rarity }) => rarity);
  container.innerHTML = `
    <div class="global-rarity-summary"><strong>${total.toLocaleString()}</strong><span>global rarities found across all accounts</span></div>
    <div class="global-rarity-grid">${rarestFirst.map(rarity => {
      const color = /^#[0-9a-f]{6}$/i.test(rarity.color || '') ? rarity.color : '#7dd3fc';
      return `<article class="global-rarity-stat" style="--rarity-color:${color}"><strong>${escapeHtml(rarity.name)}</strong><span>${(Number(rarity.obtained) || 0).toLocaleString()} found</span></article>`;
    }).join('')}</div>
  `;
}
window.renderGlobalRarityCounts = renderGlobalRarityCounts;

function showAdminAnnouncementBanner(announcement) {
  if (!announcement?.title || !announcement?.content) return;
  document.querySelector('.admin-announcement-banner')?.remove();
  const banner = document.createElement('aside');
  banner.className = 'admin-announcement-banner';
  banner.setAttribute('role', 'alert');
  const label = document.createElement('span');
  label.className = 'admin-announcement-label';
  label.textContent = 'ADMIN EVENT';
  const copy = document.createElement('div');
  copy.className = 'admin-announcement-copy';
  const title = document.createElement('strong');
  title.textContent = announcement.title;
  const content = document.createElement('p');
  content.textContent = announcement.content;
  copy.append(title, content);
  const close = document.createElement('button');
  close.className = 'admin-announcement-dismiss';
  close.type = 'button';
  close.setAttribute('aria-label', 'Dismiss admin announcement');
  close.textContent = '×';
  close.addEventListener('click', () => banner.remove());
  banner.append(label, copy, close);
  document.body.appendChild(banner);
  const globalBanner = document.querySelector('.global-drop-banner');
  if (globalBanner) globalBanner.style.top = `${banner.offsetHeight + 12}px`;
  setTimeout(() => banner.remove(), 15000);
}

function showBanScreen(reason = '') {
  const screen = document.getElementById('ban-screen');
  const details = document.getElementById('ban-screen-reason');
  if (details) details.textContent = reason || 'Access to this game has been restricted.';
  screen?.classList.remove('hidden');
}

function setShutdownScreen(active, message = 'Update or Fix in progress please wait') {
  const screen = document.getElementById('shutdown-screen');
  const title = document.getElementById('shutdown-screen-title');
  if (title && message) title.textContent = message;
  screen?.classList.toggle('hidden', !active || Boolean(currentUser?.is_admin));
}

function setGameUpdatedScreen(active, message = 'Game has been updated. Please refresh your page.') {
  const screen = document.getElementById('game-updated-screen');
  const title = document.getElementById('game-updated-title');
  if (title && message) title.textContent = message;
  screen?.classList.toggle('hidden', !active);
}
window.setGameUpdatedScreen = setGameUpdatedScreen;

let knownGameVersion = null;
let gameUpdateNoticeShown = false;

async function checkGameVersion() {
  if (gameUpdateNoticeShown) return;
  try {
    const response = await fetch('/api/version', { cache: 'no-store' });
    if (!response.ok) return;
    const data = await response.json();
    if (!data.version) return;
    if (knownGameVersion === null) {
      knownGameVersion = data.version;
      return;
    }
    if (data.version !== knownGameVersion) {
      gameUpdateNoticeShown = true;
      document.getElementById('game-updated-screen')?.classList.remove('hidden');
    }
  } catch {}
}

function showGlobalDropBanner(username, rarityName, message, rarityColor) {
  document.querySelector('.global-drop-banner')?.remove();
  const banner = document.createElement('aside');
  banner.className = 'global-drop-banner';
  banner.setAttribute('role', 'status');
  const accent = /^#[0-9a-f]{6}$/i.test(rarityColor || '') && rarityColor.toLowerCase() !== '#000000' ? rarityColor : '#f8fafc';
  banner.style.setProperty('--drop-color', accent);

  const eyebrow = document.createElement('span');
  eyebrow.className = 'global-drop-banner-kicker';
  eyebrow.textContent = 'GLOBAL SIGNAL';
  const headline = document.createElement('strong');
  headline.textContent = rarityName || 'Global rarity';
  const detail = document.createElement('p');
  detail.textContent = message || `${username} found a global rarity!`;
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'global-drop-dismiss';
  close.setAttribute('aria-label', 'Dismiss global drop announcement');
  close.textContent = '×';
  close.addEventListener('click', () => banner.remove());
  banner.append(eyebrow, headline, detail, close);
  document.body.appendChild(banner);
  const adminBanner = document.querySelector('.admin-announcement-banner');
  if (adminBanner) banner.style.top = `${adminBanner.offsetHeight + 12}px`;
  setTimeout(() => banner.remove(), 8500);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

async function loadAdminUsers() {
  const userList = document.getElementById('user-list');
  if (!userList || !currentUser?.is_admin) return;

  userList.innerHTML = '<p class="admin-empty-state">Loading player records...</p>';
  const response = await handleAPI('/api/admin/users');
  if (!response.success) {
    userList.innerHTML = `<p class="admin-empty-state">${escapeHtml(response.error || 'Unable to load players.')}</p>`;
    return;
  }

  userList.innerHTML = '';
  response.users.forEach(user => {
    const row = document.createElement('div');
    row.className = 'admin-user-row';
    row.dataset.username = String(user.username || '').toLowerCase();
    row.innerHTML = `
      <div class="admin-user-summary">
        <div><strong>${escapeHtml(user.username)}</strong><span>${user.is_banned ? 'BANNED' : user.is_admin ? 'Administrator' : 'Player'}</span></div>
        <div><strong>🪙 ${formatCoins(user.coins)} coins</strong><span>${user.spins || 0} rolls · ${user.inventoryTotal || 0} drops · ${(user.titles || []).length} titles</span></div>
      </div>
      <div class="admin-user-tools">
        <form class="admin-adjust-form" data-adjustment="coins">
          <label>Set coins<input name="amount" type="number" min="0" max="9007199254740991" step="1" value="${Number(user.coins) || 0}" required></label>
          <button class="btn" type="submit">Save balance</button>
        </form>
        <form class="admin-adjust-form" data-adjustment="spins">
          <label>Set rolls<input name="amount" type="number" min="0" max="9007199254740991" step="1" value="${Number(user.spins) || 0}" required></label>
          <button class="btn" type="submit">Save rolls</button>
        </form>
        <form class="admin-adjust-form" data-adjustment="potion">
          <label>Grant potion<select name="potion">${Object.entries(POTIONS).map(([key, potion]) => `<option value="${key}">${escapeHtml(potion.name)}</option>`).join('')}</select></label>
          <label>Qty<input name="amount" type="number" min="1" max="99" value="1" required></label>
          <button class="btn" type="submit">Grant</button>
        </form>
        <form class="admin-adjust-form" data-adjustment="item">
          <label>Grant item<select name="item"><option value="fragments">Portal fragments</option><option value="clovers">Clover leaves</option><option value="essence">Sea essence</option><option value="light_essence">Light Essence</option><option value="finn_energy">Finn Energy</option><option value="molten_rock">Molten Rock</option><option value="ancient_ore">Ancient Ore</option><option value="event_controller">Event Controller</option><option value="old_potato_sticker">Old Potato Sticker</option><option value="empty_vial">Empty Vial</option><option value="treasure_chest">Treasure Chest</option><option value="giant_present">Giant Present</option></select></label>
          <label>Qty<input name="amount" type="number" min="1" max="99" value="1" required></label>
          <button class="btn" type="submit">Grant</button>
        </form>
        ${String(currentUser?.username || '').toLowerCase() === 'mr_fernanski' ? `<form class="admin-title-form"><span>Admin title</span><button class="btn" type="submit">${(user.titles || []).includes('admin') ? 'Revoke title' : 'Grant title'}</button></form><form class="admin-birthday-title-form"><span>Birthday Boy title</span><button class="btn" type="submit">${(user.titles || []).includes('birthday-boy') ? 'Revoke title' : 'Grant title'}</button></form>` : ''}
        <form class="admin-forge-form"><span>Forge Realm</span><button class="btn" type="submit">${user.forge_realm_unlocked ? 'Revoke access' : 'Grant access'}</button></form>
        <form class="admin-rift-form"><span>Rift Realm</span><button class="btn" type="submit">${user.rift_realm_unlocked ? 'Revoke access' : 'Grant access'}</button></form>
              <form class="admin-password-form">
                <label>Set new password<input name="newPassword" type="password" minlength="8" maxlength="128" autocomplete="new-password" required></label>
                <button class="btn" type="submit">Change password</button>
              </form>
      </div>
      ${(!(user.is_admin || (user.titles || []).includes('admin')) || String(user.username).toLowerCase() === String(currentUser?.username || '').toLowerCase()) ? `<form class="admin-username-form">
        <label>Change username<input name="username" type="text" minlength="3" maxlength="32" pattern="[A-Za-z0-9][A-Za-z0-9_-]{2,31}" value="${escapeHtml(user.username)}" required></label>
        <button class="btn" type="submit">Rename player</button>
      </form>` : ''}
      <form class="admin-ban-form">
        <label>Ban reason<input class="ban-reason" type="text" maxlength="250" placeholder="Optional reason" ${user.is_admin ? 'disabled' : ''}></label>
        <button class="btn ${user.is_banned ? '' : 'danger-btn'}" type="submit" ${user.is_admin ? 'disabled' : ''}>${user.is_banned ? 'Unban player' : 'Ban player'}</button>
      </form>
    `;
    row.classList.toggle('admin-user-banned', Boolean(user.is_banned));
    row.querySelector('.ban-reason').value = user.ban_reason || '';
    row.querySelector('.admin-username-form')?.addEventListener('submit', async event => {
      event.preventDefault();
      const newUsername = event.currentTarget.elements.username.value.trim();
      if (!confirm(`Rename ${user.username} to ${newUsername}?`)) return;
      const result = await handleAPI(`/api/admin/users/${encodeURIComponent(user.username)}`, {
        method: 'POST', body: { type: 'username', newUsername }
      });
      if (!result.success) {
        showPopup(result.error || 'Unable to change username.', 'error');
        return;
      }
      if (result.user && String(user.username).toLowerCase() === String(currentUser?.username || '').toLowerCase()) {
        currentUser = result.user;
        updateUI(currentUser);
      }
      showPopup(`${user.username} is now ${newUsername}.`);
      loadAdminUsers();
      loadAdminAudit();
    });
    row.querySelector('.admin-ban-form')?.addEventListener('submit', async event => {
      event.preventDefault();
      const banned = !user.is_banned;
      const result = await handleAPI(`/api/admin/users/${encodeURIComponent(user.username)}`, {
        method: 'POST',
        body: { type: 'ban', banned, reason: row.querySelector('.ban-reason').value }
      });
      if (!result.success) {
        showPopup(result.error || 'Unable to update player access.', 'error');
        return;
      }
      showPopup(banned ? `${user.username} has been banned.` : `${user.username} has been unbanned.`);
      loadAdminUsers();
    });
    row.querySelector('.admin-title-form')?.addEventListener('submit', async event => {
      event.preventDefault();
      const result = await handleAPI(`/api/admin/users/${encodeURIComponent(user.username)}`, {
        method: 'POST',
        body: { type: 'title', grant: !(user.titles || []).includes('admin') }
      });
      if (!result.success) {
        showPopup(result.error || 'Unable to update title.', 'error');
        return;
      }
      showPopup(`${(user.titles || []).includes('admin') ? 'Revoked' : 'Granted'} the Admin title ${user.username === currentUser.username ? 'for your account' : `for ${user.username}`}.`);
      loadAdminUsers();
    });
    row.querySelector('.admin-forge-form')?.addEventListener('submit', async event => {
      event.preventDefault();
      const grant = !user.forge_realm_unlocked;
      const result = await handleAPI(`/api/admin/users/${encodeURIComponent(user.username)}`, {
        method: 'POST', body: { type: 'forge-realm', grant }
      });
      if (!result.success) {
        showPopup(result.error || 'Unable to update Forge access.', 'error');
        return;
      }
      showPopup(`${grant ? 'Granted' : 'Revoked'} Forge Realm access for ${user.username}.`);
      loadAdminUsers();
    });
    row.querySelector('.admin-rift-form')?.addEventListener('submit', async event => {
      event.preventDefault();
      const grant = !user.rift_realm_unlocked;
      const result = await handleAPI(`/api/admin/users/${encodeURIComponent(user.username)}`, {
        method: 'POST', body: { type: 'rift-realm', grant }
      });
      if (!result.success) {
        showPopup(result.error || 'Unable to update Rift Realm access.', 'error');
        return;
      }
      showPopup(`${grant ? 'Granted' : 'Revoked'} Rift Realm access for ${user.username}.`);
      loadAdminUsers();
    });
    row.querySelector('.admin-password-form')?.addEventListener('submit', async event => {
      event.preventDefault();
      const form = event.currentTarget;
      if (!confirm(`Set a new password for ${user.username}?`)) return;
      const response = await handleAPI(`/api/admin/users/${encodeURIComponent(user.username)}`, {
        method: 'POST',
        body: { type: 'password', newPassword: form.elements.newPassword.value }
      });
      if (!response.success) {
        showPopup(response.error || 'Unable to change this player password.', 'error');
        return;
      }
      form.reset();
      showPopup(`Password changed for ${user.username}.`);
      loadAdminAudit();
    });
    row.querySelector('.admin-birthday-title-form')?.addEventListener('submit', async event => {
      event.preventDefault();
      const grant = !(user.titles || []).includes('birthday-boy');
      const result = await handleAPI(`/api/admin/users/${encodeURIComponent(user.username)}`, {
        method: 'POST', body: { type: 'title', titleId: 'birthday-boy', grant }
      });
      if (!result.success) {
        showPopup(result.error || 'Unable to update title.', 'error');
        return;
      }
      if (String(user.username).toLowerCase() === String(currentUser?.username || '').toLowerCase()) {
        currentUser = result.user;
        updateUI(currentUser);
      }
      showPopup(`${grant ? 'Granted' : 'Revoked'} the Birthday Boy title for ${user.username}.`);
      loadAdminUsers();
      loadAdminAudit();
    });
    row.querySelectorAll('.admin-adjust-form').forEach(form => {
      form.addEventListener('submit', async event => {
        event.preventDefault();
        const fields = new FormData(form);
        const body = { type: form.dataset.adjustment, amount: Number(fields.get('amount')) };
        if (body.type === 'potion') body.potion = fields.get('potion');
        if (body.type === 'item') body.item = fields.get('item');
        const result = await handleAPI(`/api/admin/users/${encodeURIComponent(user.username)}`, { method: 'POST', body });
        if (!result.success) {
          showPopup(result.error || 'Unable to update player.', 'error');
          return;
        }
        if (result.user?.username === currentUser?.username) {
          currentUser = result.user;
          updateUI(currentUser);
        }
        showPopup(`Updated ${user.username}.`);
        loadAdminUsers();
      });
    });
    userList.appendChild(row);
  });
  const playerSelect = document.getElementById('admin-player-select');
  if (playerSelect) {
    const previousSelection = playerSelect.value;
    playerSelect.replaceChildren(...response.users.map(user => {
      const option = document.createElement('option');
      option.value = user.username;
      option.textContent = `${user.username}${user.is_banned ? ' · BANNED' : ''}`;
      return option;
    }));
    playerSelect.value = response.users.some(user => user.username === previousSelection)
      ? previousSelection
      : response.users[0]?.username || '';
    const selectPlayer = () => {
      userList.querySelectorAll('.admin-user-row').forEach(row => {
        const selected = row.dataset.username === playerSelect.value.toLowerCase();
        row.hidden = !selected;
        row.classList.toggle('owner-player-focus', selected);
      });
    };
    if (!playerSelect.dataset.bound) {
      playerSelect.addEventListener('change', selectPlayer);
      playerSelect.dataset.bound = 'true';
    }
    selectPlayer();
  }
  if (!response.users.length) {
    userList.innerHTML = '<p class="admin-empty-state">No player records yet.</p>';
  }
}

let miniAdminActiveEvent = null;
let miniAdminRefreshTimer = null;

async function loadMiniAdminOverview() {
  const roster = document.getElementById('mini-user-roster');
  const status = document.getElementById('mini-ops-status');
  if (!roster || !(currentUser?.is_admin || (currentUser?.titles || []).includes('admin'))) return;
  const response = await handleAPI('/api/mini-admin/overview');
  if (!response.success) {
    if (status) status.textContent = response.error || 'Unable to load player activity.';
    return;
  }
  miniAdminActiveEvent = response.activeEvent;
  if (status) status.textContent = `${response.onlineCount} online · Active event: ${response.activeEvent?.title || 'none'}`;
  roster.innerHTML = response.users.map(user => `
    <div class="mini-user-row">
      <span class="mini-user-presence ${user.online ? 'online' : ''}" aria-hidden="true"></span>
      <strong>${escapeHtml(user.username)}</strong>
      <span>${escapeHtml(user.activity)}</span>
      <small>${user.isBanned ? 'BANNED · ' : ''}${formatCoins(user.coins)} coins · ${user.spins} rolls</small>
      <form class="mini-ban-form" data-username="${escapeHtml(user.username)}" data-banned="${String(!user.isBanned)}">
        <input name="reason" type="text" maxlength="250" value="${escapeHtml(user.banReason)}" placeholder="Reason for ban" aria-label="Ban reason for ${escapeHtml(user.username)}" ${user.isAdmin || user.username.toLowerCase() === currentUser.username.toLowerCase() ? 'disabled' : ''}>
        <button class="btn ${user.isBanned ? '' : 'danger-btn'}" type="submit" ${user.isAdmin || user.username.toLowerCase() === currentUser.username.toLowerCase() ? 'disabled' : ''}>${user.isBanned ? 'Unban' : 'Ban'}</button>
      </form>
    </div>
  `).join('') || '<p class="admin-empty-state">No player records yet.</p>';
  if (!roster.dataset.banBound) {
    roster.addEventListener('submit', async event => {
      const form = event.target.closest('.mini-ban-form');
      if (!form) return;
      event.preventDefault();
      const username = form.dataset.username;
      const banned = form.dataset.banned === 'true';
      if (banned && !confirm(`Ban ${username}?`)) return;
      const response = await handleAPI(`/api/mini-admin/users/${encodeURIComponent(username)}/ban`, {
        method: 'POST',
        body: { banned, reason: form.elements.reason.value }
      });
      if (!response.success) {
        showPopup(response.error || 'Unable to update player access.', 'error');
        return;
      }
      showPopup(banned ? `${username} has been banned.` : `${username} has been unbanned.`);
      loadMiniAdminOverview();
    });
    roster.dataset.banBound = 'true';
  }
  const stop = document.querySelector('[data-mini-stop]');
  if (stop) stop.disabled = !response.activeEvent || response.activeEvent.initiatedBy !== currentUser.username;
}

async function loadAdminAudit() {
  const list = document.getElementById('admin-audit-list');
  if (!list || !(currentUser?.is_admin || (currentUser?.titles || []).includes('admin'))) return;
  const response = await handleAPI('/api/admin/audit');
  if (!response.success) {
    list.textContent = response.error || 'Unable to load admin activity.';
    return;
  }
  if (!response.records.length) {
    list.textContent = 'No recent admin actions.';
    return;
  }
  list.replaceChildren(...response.records.map(record => {
    const row = document.createElement('div');
    row.className = 'owner-audit-row';
    const actor = document.createElement('strong');
    actor.textContent = record.actor;
    const action = document.createElement('span');
    action.textContent = record.action;
    const details = document.createElement('span');
    details.textContent = [record.target ? `Target: ${record.target}` : '', record.details || ''].filter(Boolean).join(' · ') || 'No details';
    const timestamp = document.createElement('small');
    timestamp.textContent = formatChatTimestamp(record.createdAt);
    row.append(actor, action, details, timestamp);
    return row;
  }));
}

async function loadAdminInboxLog() {
  const list = document.getElementById('owner-inbox-log');
  if (!list || !(currentUser?.is_admin || (currentUser?.titles || []).includes('admin'))) return;
  list.textContent = 'Loading inbox activity...';
  const response = await handleAPI('/api/admin/inbox-log');
  if (!response.success) {
    list.textContent = response.error || 'Unable to load inbox activity.';
    return;
  }
  if (!response.messages.length) {
    list.textContent = 'No inbox messages or gifts have been sent yet.';
    return;
  }
  const itemNames = {
    fragments: 'Portal Fragment', clovers: 'Clover Leaf', essence: 'Sea Essence', light_essence: 'Light Essence',
    molten_rock: 'Molten Rock', ancient_ore: 'Ancient Ore', event_controller: 'Event Controller',
    old_potato_sticker: 'Old Potato Sticker', empty_vial: 'Empty Vial', treasure_chest: 'Treasure Chest', x_ticket: 'The X Ticket', giant_present: 'Giant Present'
  };
  list.replaceChildren(...response.messages.map(message => {
    const row = document.createElement('div');
    row.className = 'owner-audit-row inbox-audit-row';
    const route = document.createElement('strong');
    route.textContent = `${message.sender || 'Unknown'} → ${message.recipient || 'Unknown'}`;
    const note = document.createElement('span');
    note.className = 'inbox-audit-note';
    note.textContent = message.message || 'Gift only';
    const details = document.createElement('span');
    if (message.giftType === 'coins') {
      details.textContent = `Sent ${formatCoins(message.giftAmount)} coins`;
    } else if (message.giftType === 'item') {
      details.textContent = `Sent ${message.giftAmount} × ${itemNames[message.giftKey] || message.giftKey}`;
    } else if (message.giftType === 'potion') {
      details.textContent = `Sent ${message.giftAmount} × ${POTIONS[message.giftKey]?.name || message.giftKey}`;
    } else if (message.giftType === 'rarity') {
      const rarity = [...rarityOptions, ...globalOptions, ...diveGlobalOptions, ...halloweenRarities].find(option => option.key === message.giftKey);
      details.textContent = `Sent ${message.giftAmount} × ${rarity?.name || message.giftKey}`;
    } else {
      details.textContent = 'No gift attached';
    }
    const timestamp = document.createElement('small');
    timestamp.textContent = formatChatTimestamp(message.createdAt);
    row.append(route, note, details, timestamp);
    return row;
  }));
}

async function loadAdminRulesAgreements() {
  const list = document.getElementById('rules-agreement-log');
  if (!list || !(currentUser?.is_admin || (currentUser?.titles || []).includes('admin'))) return;
  list.textContent = 'Loading agreement statuses...';
  const response = await handleAPI('/api/admin/rules-agreements');
  if (!response.success) {
    list.textContent = response.error || 'Unable to load the Rules Agreement Log.';
    return;
  }
  if (!response.records.length) {
    list.textContent = 'No player accounts found.';
    return;
  }
  list.replaceChildren(...response.records.map(record => {
    const row = document.createElement('div');
    row.className = 'owner-audit-row';
    const username = document.createElement('strong');
    username.textContent = record.username;
    const status = document.createElement('span');
    status.textContent = record.agreedAt ? 'Agreed' : 'Not agreed';
    status.classList.toggle('rules-agreement-accepted', Boolean(record.agreedAt));
    const timestamp = document.createElement('small');
    timestamp.textContent = record.agreedAt ? formatChatTimestamp(record.agreedAt) : 'Awaiting agreement';
    row.append(username, status, timestamp);
    return row;
  }));
}

let adminWelcomeTypingTimer = null;
let adminWelcomeTypingRun = 0;
const ADMIN_PANEL_DIALOGUES = {
  owner: [
    'Welcome, Owner {username}. Every system is standing by.',
    'Welcome back, {username}. The control room is yours.',
    'Time to steer the whole operation, {username}.',
    'Good to see you again, Owner. The network is quiet.',
    'All stations are yours, {username}. What shall we launch?',
    'Welcome back, {username}. Your command deck is ready.',
    'Owner access confirmed. Take the helm, {username}.',
    'Your world is waiting, {username}. Let us make it a good shift.'
  ],
  admin: [
    'Welcome, Administrator {username}. Your moderation desk is ready.',
    'Welcome back, {username}. Time for moderating.',
    'Good to see you again, Administrator {username}.',
    'Reports, events, and player tools are ready, {username}.',
    'Welcome in, {username}. Keep the community running smoothly.',
    'Fresh shift, {username}. Let us keep things fair and tidy.',
    'Your tools are standing by, Administrator {username}.',
    'Welcome back, {username}. The activity queue is ready.'
  ]
};

function showAdminPanelWelcome(user) {
  const banner = document.getElementById('admin-welcome-banner');
  const label = document.getElementById('admin-welcome-label');
  const message = document.getElementById('admin-welcome-message');
  if (!banner || !label || !message) return;
  const isOwner = Boolean(user?.is_admin);
  const username = String(user?.username || 'Administrator');
  const dialogues = ADMIN_PANEL_DIALOGUES[isOwner ? 'owner' : 'admin'];
  const dialogue = dialogues[Math.floor(Math.random() * dialogues.length)].replaceAll('{username}', username);
  const run = ++adminWelcomeTypingRun;
  clearTimeout(adminWelcomeTypingTimer);
  label.textContent = isOwner ? 'OWNER CONTROL / AUTHORIZED' : 'ADMIN OPERATIONS / AUTHORIZED';
  message.textContent = '';
  message.classList.add('is-typing');
  banner.classList.remove('hidden');
  let position = 0;
  const typeNext = () => {
    if (run !== adminWelcomeTypingRun) return;
    message.textContent = dialogue.slice(0, position + 1);
    position += 1;
    if (position < dialogue.length) {
      adminWelcomeTypingTimer = setTimeout(typeNext, 27);
    } else {
      message.classList.remove('is-typing');
    }
  };
  typeNext();
}

function setAdminPanelMinimized(minimized) {
  const panel = document.getElementById('admin-panel');
  const button = document.getElementById('minimize-admin-panel');
  if (!panel || !button) return;
  panel.classList.toggle('is-minimized', minimized);
  button.textContent = minimized ? 'Restore Panel' : 'Minimize Panel';
  button.setAttribute('aria-expanded', String(!minimized));
}

let adminPanelTransitionTimer = null;
function animateAdminPanelTransition(panel, phase, duration, onComplete = null) {
  if (!panel) return;
  clearTimeout(adminPanelTransitionTimer);
  panel.classList.remove('is-connecting', 'is-disconnecting');
  const label = panel.querySelector('.admin-connection-label');
  if (label) label.textContent = phase === 'is-disconnecting' ? 'CLOSING SECURE LINK' : 'ESTABLISHING SECURE LINK';
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    adminPanelTransitionTimer = null;
    onComplete?.();
    return;
  }
  void panel.offsetWidth;
  panel.classList.add(phase);
  adminPanelTransitionTimer = setTimeout(() => {
    panel.classList.remove(phase);
    adminPanelTransitionTimer = null;
    onComplete?.();
  }, duration);
}

function updateGlobalDropPreview() {
  const preview = document.getElementById('global-drop-preview');
  const type = document.getElementById('global-drop-type')?.value;
  const reward = document.getElementById('global-drop-key')?.selectedOptions?.[0]?.textContent || 'reward';
  const amount = Number(document.querySelector('#global-drop-form [name="amount"]')?.value) || 1;
  if (!preview) return;
  const label = type === 'rarity' ? 'Rarity to every account' : type === 'potion' ? 'Potion to every account' : 'Item to every account';
  preview.replaceChildren();
  const title = document.createElement('strong');
  title.textContent = `${amount} × ${reward}`;
  const detail = document.createElement('span');
  detail.textContent = `${label} · announcement appears gold in Global Drops chat`;
  preview.append(title, detail);
}

function renderGlobalDropOptions() {
  const typeSelect = document.getElementById('global-drop-type');
  const keySelect = document.getElementById('global-drop-key');
  if (!typeSelect || !keySelect) return;
  const optionsByType = {
    rarity: [...rarityOptions, ...globalOptions, ...diveGlobalOptions].filter(option => !option.isItem && !option.halloweenOnly && (!option.christmasOnly || new Date().getUTCMonth() === 11)),
    potion: Object.entries(POTIONS).map(([key, potion]) => ({ key, name: potion.name })),
    item: [
      { key: 'fragments', name: 'Portal Fragment' }, { key: 'clovers', name: 'Clover Leaf' },
      { key: 'essence', name: 'Sea Essence' }, { key: 'molten_rock', name: 'Molten Rock' },
      { key: 'ancient_ore', name: 'Ancient Ore' }, { key: 'event_controller', name: 'Event Controller' },
      { key: 'old_potato_sticker', name: 'Old Potato Sticker' },
      { key: 'empty_vial', name: 'Empty Vial' }, { key: 'treasure_chest', name: 'Treasure Chest' },
      { key: 'giant_present', name: 'Giant Present' }
    ]
  };
  const seen = new Set();
  keySelect.innerHTML = optionsByType[typeSelect.value].filter(option => {
    if (seen.has(option.key)) return false;
    seen.add(option.key);
    return true;
  }).map(option => `<option value="${escapeHtml(option.key)}">${escapeHtml(option.name)}</option>`).join('');
  updateGlobalDropPreview();
}

function setupAdminTools() {
  document.getElementById('refresh-admin-audit')?.addEventListener('click', loadAdminAudit);
  const typeSelect = document.getElementById('global-drop-type');
  typeSelect?.addEventListener('change', renderGlobalDropOptions);
  document.getElementById('global-drop-key')?.addEventListener('change', updateGlobalDropPreview);
  document.querySelector('#global-drop-form [name="amount"]')?.addEventListener('input', updateGlobalDropPreview);
  renderGlobalDropOptions();
  document.getElementById('global-drop-form')?.addEventListener('submit', async event => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const response = await handleAPI('/api/admin/global-drop', {
      method: 'POST',
      body: { type: fields.get('type'), key: fields.get('key'), amount: Number(fields.get('amount')), message: fields.get('message') }
    });
    if (!response.success) {
      showPopup(response.error || 'Unable to send the global drop.', 'error');
      return;
    }
    showPopup(`${response.amount} × ${response.name} sent to ${response.count} inboxes; players must claim it.`);
  });
  document.querySelectorAll('[data-owner-command]').forEach(button => {
    button.addEventListener('click', async () => {
      if (!currentUser?.is_admin) {
        showPopup('Owner Panel access required.', 'error');
        return;
      }
      if (button.dataset.ownerCommand === 'clear-chat' && !confirm('Clear both player and global chat histories?')) return;
      const response = await handleAPI('/api/admin/owner-command', {
        method: 'POST', body: { command: button.dataset.ownerCommand }
      });
      if (response.success) loadAdminAudit();
      showPopup(response.success ? response.message : response.error || 'Owner command failed.', response.success ? 'success' : 'error');
    });
  });
  document.querySelectorAll('[data-mini-event]').forEach(button => button.addEventListener('click', async () => {
    const response = await handleAPI('/api/mini-admin/event', {
      method: 'POST', body: { eventName: button.dataset.miniEvent, action: 'start' }
    });
    if (!response.success) showPopup(response.error || 'Unable to launch mini event.', 'error');
    else showPopup(`${response.event.title} is live.`);
    loadMiniAdminOverview();
  }));
  document.querySelector('[data-mini-stop]')?.addEventListener('click', async () => {
    const response = await handleAPI('/api/mini-admin/event', {
      method: 'POST', body: { eventName: miniAdminActiveEvent?.eventName, action: 'stop' }
    });
    if (!response.success) showPopup(response.error || 'Unable to end mini event.', 'error');
    else showPopup(`${miniAdminActiveEvent?.title || 'Event'} ended.`);
    loadMiniAdminOverview();
  });
  document.getElementById('mini-announcement-form')?.addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const response = await handleAPI('/api/mini-admin/announcement', {
      method: 'POST', body: { title: fields.get('title'), content: fields.get('content') }
    });
    if (!response.success) {
      showPopup(response.error || 'Unable to send the announcement.', 'error');
      return;
    }
    form.reset();
    showPopup('Admin Panel announcement sent.');
  });
}

async function loadShutdownState() {
  if (!currentUser?.is_admin) return;
  const response = await handleAPI('/api/admin/shutdown');
  if (!response.success) return;
  const status = document.getElementById('shutdown-status');
  const button = document.getElementById('shutdown-toggle');
  if (status) status.textContent = response.active ? 'Maintenance mode active' : 'All systems online';
  if (status) status.style.color = response.active ? '#fca5a5' : '#86efac';
  if (button) button.textContent = response.active ? 'Resume game' : 'Begin shutdown';
}

function updateHeadlineFormPreview(form) {
  const preview = form.querySelector('[data-headline-preview]');
  if (!preview) return;
  const enabled = form.querySelector('[name="active"]')?.checked;
  const label = form.querySelector('[name="label"]')?.value.trim() || 'NOTICE';
  const text = form.querySelector('[name="text"]')?.value.trim() || '';
  const detail = form.querySelector('[name="detail"]')?.value.trim() || '';
  const requestedColor = form.querySelector('[name="color"]')?.value || '#7dd3fc';
  const color = /^#[0-9a-f]{6}$/i.test(requestedColor) ? requestedColor : '#7dd3fc';
  const labelDisplay = preview.querySelector('[data-headline-preview-label]');
  const textDisplay = preview.querySelector('[data-headline-preview-text]');
  if (labelDisplay) labelDisplay.textContent = label;
  if (textDisplay) textDisplay.textContent = text ? `${text}${detail ? ` · ${detail}` : ''}` : 'Headline preview';
  preview.style.setProperty('--headline-preview-color', color);
  preview.classList.toggle('is-off', !enabled);
}

async function saveAdminHeadlineForm(form) {
  const fields = new FormData(form);
  const active = fields.get('active') === 'on';
  const text = String(fields.get('text') || '').trim();
  if (active && !text) {
    showPopup('Enter headline text before enabling it.', 'error');
    return;
  }
  const response = await handleAPI('/api/admin/headline', {
    method: 'POST',
    body: {
      active,
      text,
      label: fields.get('label'),
      detail: fields.get('detail'),
      color: fields.get('color'),
      speed: Number(fields.get('speed'))
    }
  });
  if (!response.success) {
    showPopup(response.error || 'Unable to save headline.', 'error');
    return;
  }
  applyAdminHeadline(response.headline);
  loadAdminAudit();
  showPopup(active ? 'Moving headline is live.' : 'Moving headline turned off.');
}

function applyAdminHeadline(headline = {}) {
  currentHeadlineConfig = { ...currentHeadlineConfig, ...headline };
  const active = Boolean(headline.active && String(headline.text || '').trim());
  const ticker = document.getElementById('admin-headline');
  const display = document.getElementById('admin-headline-text-display');
  const tickerLabel = document.getElementById('admin-headline-label-display');
  const color = /^#[0-9a-f]{6}$/i.test(headline.color || '') ? headline.color : '#eff6ff';
  const speed = Math.min(36, Math.max(10, Number(headline.speed) || 18));
  if (display) display.textContent = active ? `${headline.text}${headline.detail ? ` · ${headline.detail}` : ''}` : '';
  if (tickerLabel) tickerLabel.textContent = headline.label || 'NOTICE';
  ticker?.style.setProperty('--headline-color', color);
  ticker?.style.setProperty('--headline-speed', `${speed}s`);
  ticker?.classList.toggle('hidden', !active);
  if (currentUser?.is_admin || (currentUser?.titles || []).includes('admin')) {
    document.querySelectorAll('#admin-headline-form, #mini-headline-form').forEach(form => {
      const setField = (name, value) => {
        const field = form.querySelector(`[name="${name}"]`);
        if (field) {
          if (field.type === 'checkbox') field.checked = Boolean(value);
          else field.value = String(value ?? '');
        }
      };
      setField('active', active);
      setField('text', headline.text || '');
      setField('label', headline.label || 'NOTICE');
      setField('detail', headline.detail || '');
      setField('color', color);
      setField('speed', speed);
      const speedValue = form.querySelector('#admin-headline-speed-value, [data-headline-speed-value]');
      if (speedValue) speedValue.textContent = `${speed} seconds`;
      const status = form.querySelector('#admin-headline-status, #mini-headline-status');
      if (status) status.textContent = active ? 'Headline is live for all players' : 'Headline is off';
      updateHeadlineFormPreview(form);
    });
  }
}

async function loadAdminHeadline() {
  if (!currentUser?.is_admin && !(currentUser?.titles || []).includes('admin')) return;
  const response = await handleAPI('/api/admin/headline');
  if (response.success) applyAdminHeadline(response.headline);
}

const LIVE_EVENT_PRESENTATION = {
  'starlight-surge': { className: 'starlight-surge', startId: 'activate-starlight-surge', stopId: 'deactivate-starlight-surge' },
  'meteor-shower': { className: 'meteor-shower-live', startId: 'activate-meteor-shower', stopId: 'deactivate-meteor-shower', shakeEveryMs: 11000, shakeAfterMs: [2100, 6200] },
  'abyssal-resonance': { className: 'abyssal-resonance-live', startId: 'activate-abyssal-resonance', stopId: 'deactivate-abyssal-resonance', shakeEveryMs: 26000 },
  'prismfall': { className: 'prismfall-live', startId: 'activate-prismfall', stopId: 'deactivate-prismfall' },
  'gravity-well': { className: 'gravity-well-live', startId: 'activate-gravity-well', stopId: 'deactivate-gravity-well' },
  'confetti-party': { className: 'confetti-party-live', startId: 'activate-confetti-party', stopId: 'deactivate-confetti-party' },
  'festive-time': { className: 'festive-time-live', startId: 'activate-festive-time', stopId: 'deactivate-festive-time' },
  'year-8-graduation': { className: 'year-8-graduation-live', startId: 'activate-year-8-graduation', stopId: null },
  blackhole: { className: 'blackhole-live', startId: 'activate-blackhole', stopId: null, shakeEveryMs: 12000 },
  'nuclear-fallout': { className: 'nuclear-fallout-live', startId: 'activate-nuclear-fallout', stopId: 'deactivate-nuclear-fallout', shakeAfterMs: [1950] }
};

let blackholeCountdownTimer = null;
let blackholeFinaleStartTimer = null;
let blackholeFinaleEndTimer = null;
let eventCameraShakeTimers = [];
let finnEventAnnouncementTimer = null;
let lastFinnEventAnnouncement = null;
let finnHourlyAnnouncementTimer = null;
let year8GraduationTimer = null;
let year8GraduationFinalTimer = null;
const FINN_EVENT_DIALOGUES = {
  'starlight-surge': ['The stars are answering your call. Keep your eyes on the signal.', 'A bright current is crossing the sky. Make every roll count.', 'I have tuned the gateway to the stars. This surge will not last forever.'],
  'meteor-shower': ['Meteor trails incoming. Stay sharp and let the sky do its work.', 'The upper atmosphere is singing. Each streak carries a little luck.', 'I opened a path through the meteor field. Do try not to blink.'],
  'abyssal-resonance': ['Something ancient is humming beneath the waves.', 'The deep has heard us. Let the resonance guide your next roll.', 'Abyssal currents are rising. The Sea Realm will feel this one.'],
  'confetti-party': ['A little color does wonders for morale. Let the celebration begin!', 'I borrowed a few stars and turned them into confetti. You are welcome.', 'The gateway is in a festive mood. Try to catch a lucky piece.'],
  'festive-time': ['Snow is falling across every realm. I brought presents; do try to share the luck.', 'The Rift is wearing its winter colors. Let the presents and good fortune find you.', 'A little festive magic: 25 times the luck, and 25 times the coins.']
};

const YEAR_8_FAREWELL_LINES = [
  'The first fireworks are for every Year 8 who made this year brighter.',
  'You filled these halls with stories, laughter, and more than a few surprises.',
  'Take your memories, your friendships, and everything you have learned with you.',
  'The next chapter is waiting. Be brave, be kind, and make it your own.',
  'Thank you for being part of this era. We will remember you.',
  'One last spark for the Year 8s. Your next adventure starts now.'
];

function triggerCameraShake() {
  document.body.classList.remove('event-camera-shake');
  void document.body.offsetWidth;
  document.body.classList.add('event-camera-shake');
  clearTimeout(cameraShakeEndTimer);
  cameraShakeEndTimer = setTimeout(() => document.body.classList.remove('event-camera-shake'), 720);
}

function clearEventVisuals() {
  eventVisualLayer?.remove();
  eventVisualLayer = null;
  clearInterval(cameraShakeTimer);
  clearTimeout(cameraShakeEndTimer);
  cameraShakeTimer = null;
  cameraShakeEndTimer = null;
  eventCameraShakeTimers.forEach(timer => clearTimeout(timer));
  eventCameraShakeTimers = [];
  document.body.classList.remove('event-camera-shake');
  Object.values(LIVE_EVENT_PRESENTATION).forEach(event => document.body.classList.remove(event.className));
  clearInterval(year8GraduationTimer);
  clearTimeout(year8GraduationFinalTimer);
  document.querySelector('.year8-graduation-overlay')?.remove();
  clearTimeout(blackholeFinaleStartTimer);
  clearTimeout(blackholeFinaleEndTimer);
  document.querySelector('.blackhole-finale-overlay')?.remove();
  document.body.classList.remove('blackhole-finale');
}

function startBlackholeFinale() {
  const overlay = document.createElement('div');
  overlay.className = 'blackhole-finale-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  const core = document.createElement('span');
  core.className = 'blackhole-finale-core';
  const flash = document.createElement('span');
  flash.className = 'blackhole-finale-flash';
  overlay.append(core, flash);
  document.body.classList.add('blackhole-finale');
  document.body.appendChild(overlay);
  blackholeFinaleStartTimer = setTimeout(() => overlay.classList.add('is-flashing'), 1250);
  blackholeFinaleEndTimer = setTimeout(() => {
    overlay.remove();
    document.body.classList.remove('blackhole-finale');
  }, 2600);
}

function createAdminEventVisual(eventName, eventData = {}) {
  clearEventVisuals();
  const presentation = LIVE_EVENT_PRESENTATION[eventName];
  if (!presentation) return;
  document.body.classList.add(presentation.className);
  const layer = document.createElement('div');
  layer.className = `event-visual-layer event-visual-${eventName}`;
  layer.setAttribute('aria-hidden', 'true');
  if (eventName === 'nuclear-fallout') {
    const radiationDelay = Math.max(0, (Number(eventData.luckStartsAt) - Date.now()) / 1000);
    layer.style.setProperty('--radiation-delay', `${radiationDelay}s`);
  }
  if (eventName === 'meteor-shower') {
    for (let index = 0; index < 24; index += 1) {
      const meteor = document.createElement('span');
      meteor.className = `event-meteor-streak event-meteor-wave-${index % 3}`;
      meteor.style.setProperty('--meteor-left', `${8 + Math.random() * 104}%`);
      meteor.style.setProperty('--meteor-delay', `${Math.floor(index / 3) * 0.42}s`);
      meteor.style.setProperty('--meteor-duration', `${2.8 + Math.random() * 1.6}s`);
      meteor.style.setProperty('--meteor-size', `${16 + Math.random() * 24}px`);
      meteor.style.setProperty('--meteor-angle', `${22 + Math.random() * 30}deg`);
      meteor.style.setProperty('--meteor-drift-x', `${-24 + Math.random() * 48}vw`);
      layer.appendChild(meteor);
    }
  } else if (eventName === 'prismfall') {
    for (let index = 0; index < 48; index += 1) {
      const shard = document.createElement('span');
      shard.className = 'event-prism-shard';
      shard.style.setProperty('--shard-left', `${Math.random() * 100}%`);
      shard.style.setProperty('--shard-delay', `${Math.random() * -9}s`);
      shard.style.setProperty('--shard-duration', `${4 + Math.random() * 7}s`);
      shard.style.setProperty('--shard-hue', `${Math.random() * 360}deg`);
      layer.appendChild(shard);
    }
  } else if (eventName === 'gravity-well') {
    for (let index = 0; index < 4; index += 1) {
      const ring = document.createElement('span');
      ring.className = 'event-gravity-ring';
      ring.style.setProperty('--ring-delay', `${index * -1.4}s`);
      ring.style.setProperty('--ring-scale', `${0.62 + index * 0.18}`);
      layer.appendChild(ring);
    }
    for (let index = 0; index < 22; index += 1) {
      const mote = document.createElement('span');
      mote.className = 'event-gravity-mote';
      mote.style.setProperty('--mote-angle', `${Math.random() * 360}deg`);
      mote.style.setProperty('--mote-delay', `${Math.random() * -7}s`);
      layer.appendChild(mote);
    }
  } else if (eventName === 'confetti-party') {
    for (let index = 0; index < 150; index += 1) {
      const piece = document.createElement('span');
      piece.className = `event-confetti-piece event-confetti-shape-${index % 3}`;
      piece.style.setProperty('--confetti-left', `${Math.random() * 100}%`);
      piece.style.setProperty('--confetti-delay', `${Math.random() * -10}s`);
      piece.style.setProperty('--confetti-duration', `${3 + Math.random() * 5}s`);
      piece.style.setProperty('--confetti-hue', `${Math.random() * 360}deg`);
      piece.style.setProperty('--confetti-size', `${5 + Math.random() * 8}px`);
      layer.appendChild(piece);
    }
  } else if (eventName === 'blackhole') {
    const lens = document.createElement('span');
    lens.className = 'event-blackhole-lens';
    const flash = document.createElement('span');
    flash.className = 'event-blackhole-flash';
    const disk = document.createElement('span');
    disk.className = 'event-blackhole-disk';
    const jet = document.createElement('span');
    jet.className = 'event-blackhole-jet';
    layer.append(lens, flash, disk, jet);
    for (let index = 0; index < 2; index += 1) {
      const ring = document.createElement('span');
      ring.className = 'event-blackhole-ring';
      ring.style.setProperty('--ring-delay', `${index * -2.4}s`);
      layer.appendChild(ring);
    }
    const hole = document.createElement('span');
    hole.className = 'event-blackhole-core';
    layer.appendChild(hole);
    for (let index = 0; index < 40; index += 1) {
      const mote = document.createElement('span');
      mote.className = 'event-blackhole-mote';
      mote.style.setProperty('--mote-angle', `${Math.random() * 360}deg`);
      mote.style.setProperty('--mote-delay', `${Math.random() * -2.5}s`);
      mote.style.setProperty('--mote-duration', `${2 + Math.random() * 2.4}s`);
      layer.appendChild(mote);
    }
  } else if (eventName === 'nuclear-fallout') {
    const warhead = document.createElement('span');
    warhead.className = 'event-nuclear-warhead';
    const warheadTrail = document.createElement('span');
    warheadTrail.className = 'event-nuclear-warhead-trail';
    const warheadBody = document.createElement('span');
    warheadBody.className = 'event-nuclear-warhead-body';
    const warheadNose = document.createElement('span');
    warheadNose.className = 'event-nuclear-warhead-nose';
    const warheadFinLeft = document.createElement('span');
    warheadFinLeft.className = 'event-nuclear-warhead-fin event-nuclear-warhead-fin-left';
    const warheadFinRight = document.createElement('span');
    warheadFinRight.className = 'event-nuclear-warhead-fin event-nuclear-warhead-fin-right';
    warhead.append(warheadTrail, warheadBody, warheadNose, warheadFinLeft, warheadFinRight);
    const impact = document.createElement('span');
    impact.className = 'event-nuclear-impact';
    const cloud = document.createElement('span');
    cloud.className = 'event-nuclear-cloud';
    const cloudStem = document.createElement('span');
    cloudStem.className = 'event-nuclear-cloud-stem';
    const cloudCap = document.createElement('span');
    cloudCap.className = 'event-nuclear-cloud-cap';
    cloud.append(cloudStem, cloudCap);
    const radiation = document.createElement('span');
    radiation.className = 'event-nuclear-radiation-symbol';
    radiation.textContent = '☢';
    const fallout = document.createElement('span');
    fallout.className = 'event-nuclear-fallout-haze';
    const whiteout = document.createElement('span');
    whiteout.className = 'event-nuclear-whiteout';
    const rain = document.createElement('span');
    rain.className = 'event-nuclear-rain';
    layer.append(warhead, impact, cloud, radiation, fallout, whiteout, rain);
    for (let index = 0; index < 54; index += 1) {
      const drop = document.createElement('span');
      drop.className = 'event-nuclear-rain-drop';
      drop.style.setProperty('--drop-left', `${Math.random() * 100}%`);
      drop.style.setProperty('--drop-delay', `${Math.random() * 1.6}s`);
      drop.style.setProperty('--drop-duration', `${1.8 + Math.random() * 1.8}s`);
      drop.style.setProperty('--drop-angle', `${8 + Math.random() * 16}deg`);
      rain.appendChild(drop);
    }
    for (let index = 0; index < 3; index += 1) {
      const ring = document.createElement('span');
      ring.className = 'event-nuclear-shockwave';
      ring.style.setProperty('--wave-delay', `${2.2 + index * 0.8}s`);
      layer.appendChild(ring);
    }
  } else if (eventName === 'starlight-surge') {
    for (let index = 0; index < 24; index += 1) {
      const star = document.createElement('span');
      star.className = 'event-falling-star';
      star.style.setProperty('--star-left', `${Math.random() * 100}%`);
      star.style.setProperty('--star-delay', `${Math.random() * -12}s`);
      star.style.setProperty('--star-duration', `${5 + Math.random() * 8}s`);
      star.style.setProperty('--star-size', `${3 + Math.random() * 6}px`);
      layer.appendChild(star);
    }
  } else if (eventName === 'festive-time') {
    for (let index = 0; index < 38; index += 1) {
      const snowflake = document.createElement('span');
      snowflake.className = 'festive-snowflake';
      snowflake.textContent = index % 4 === 0 ? '❄' : '·';
      snowflake.style.setProperty('--snow-left', `${Math.random() * 100}%`);
      snowflake.style.setProperty('--snow-size', `${10 + Math.random() * 15}px`);
      snowflake.style.setProperty('--snow-duration', `${8 + Math.random() * 8}s`);
      snowflake.style.setProperty('--snow-delay', `${Math.random() * -12}s`);
      snowflake.style.setProperty('--snow-drift', `${-60 + Math.random() * 120}px`);
      layer.appendChild(snowflake);
    }
    for (let index = 0; index < 8; index += 1) {
      const present = document.createElement('span');
      present.className = 'festive-present';
      present.textContent = index % 2 ? '🎁' : '🎄';
      present.style.setProperty('--present-left', `${Math.random() * 100}%`);
      present.style.setProperty('--present-size', `${18 + Math.random() * 12}px`);
      present.style.setProperty('--present-duration', `${10 + Math.random() * 8}s`);
      present.style.setProperty('--present-delay', `${Math.random() * -14}s`);
      layer.appendChild(present);
    }
  }
  if (eventName === 'abyssal-resonance') {
    for (let index = 0; index < 24; index += 1) {
      const bubble = document.createElement('span');
      bubble.className = 'event-abyss-bubble';
      bubble.style.setProperty('--bubble-left', `${Math.random() * 100}%`);
      bubble.style.setProperty('--bubble-size', `${6 + Math.random() * 18}px`);
      bubble.style.setProperty('--bubble-delay', `${Math.random() * -14}s`);
      bubble.style.setProperty('--bubble-duration', `${8 + Math.random() * 10}s`);
      layer.appendChild(bubble);
    }
  }
  document.body.appendChild(layer);
  eventVisualLayer = layer;
  presentation.shakeAfterMs?.forEach(delay => {
    eventCameraShakeTimers.push(setTimeout(triggerCameraShake, delay));
  });
  if (presentation.shakeEveryMs) {
    triggerCameraShake();
    cameraShakeTimer = setInterval(triggerCameraShake, presentation.shakeEveryMs);
  }
}

function showFinnEventAnnouncement(event) {
  if (event.source !== 'event-controller' || !event.active || lastFinnEventAnnouncement === event.startedAt) return;
  lastFinnEventAnnouncement = event.startedAt;
  clearTimeout(finnEventAnnouncementTimer);
  document.querySelector('.finn-event-arrival')?.remove();
  const lines = FINN_EVENT_DIALOGUES[event.eventName] || ['The Event Controller is humming. Let us see what this moment brings.'];
  const arrival = document.createElement('aside');
  arrival.className = 'finn-event-arrival';
  arrival.setAttribute('role', 'status');
  arrival.setAttribute('aria-live', 'polite');
  const orb = document.createElement('div');
  orb.className = 'finn-orb finn-orb-large finn-event-avatar';
  orb.setAttribute('aria-hidden', 'true');
  const energy = document.createElement('span');
  energy.className = 'finn-energy';
  orb.appendChild(energy);
  const copy = document.createElement('div');
  copy.className = 'finn-event-copy';
  const name = document.createElement('span');
  name.className = 'finn-event-name';
  name.textContent = 'LORD FINN';
  const dialogue = document.createElement('p');
  dialogue.textContent = lines[Math.floor(Math.random() * lines.length)];
  copy.append(name, dialogue);
  arrival.append(orb, copy);
  document.body.appendChild(arrival);
  finnEventAnnouncementTimer = setTimeout(() => arrival.remove(), 8500);
}

function showFinnHourlyEvent(event) {
  clearTimeout(finnHourlyAnnouncementTimer);
  document.querySelector('.finn-hourly-arrival')?.remove();
  const arrival = document.createElement('aside');
  arrival.className = 'finn-event-arrival finn-hourly-arrival';
  arrival.setAttribute('role', 'status');
  arrival.setAttribute('aria-live', 'polite');
  const orb = document.createElement('div');
  orb.className = 'finn-orb finn-orb-large finn-event-avatar';
  orb.setAttribute('aria-hidden', 'true');
  const energy = document.createElement('span');
  energy.className = 'finn-energy';
  orb.appendChild(energy);
  const copy = document.createElement('div');
  copy.className = 'finn-event-copy finn-hourly-copy';
  const name = document.createElement('span');
  name.className = 'finn-event-name';
  name.textContent = '🎅 SANTA LORD FINN · HOURLY VISIT';
  const dialogue = document.createElement('p');
  dialogue.textContent = event?.dialogue || 'Ho ho ho! A gift for every traveler. Keep the Rift warm, and watch the snow.';
  const reward = document.createElement('strong');
  reward.className = 'finn-hourly-reward';
  reward.textContent = 'Choosing your reward…';
  copy.append(name, dialogue, reward);
  arrival.append(orb, copy);
  document.body.appendChild(arrival);
  finnHourlyAnnouncementTimer = setTimeout(() => arrival.remove(), 16000);
}

function showFinnHourlyReward(data) {
  if (data?.user) {
    currentUser = data.user;
    updateUI(currentUser);
  }
  const reward = data?.reward;
  if (!reward) return;
  const rewardLabel = reward.kind === 'coins'
    ? `${formatCoins(reward.amount)} coins`
    : `${Number(reward.amount) === 1 ? '' : `${reward.amount} × `}${reward.name}`;
  const rewardLine = document.querySelector('.finn-hourly-reward');
  if (rewardLine) rewardLine.textContent = `Your hourly gift: ${rewardLabel}`;
  showPopup(`Santa Lord Finn gave you ${rewardLabel}.`, '#7c3aed');
}

window.showFinnHourlyEvent = showFinnHourlyEvent;
window.showFinnHourlyReward = showFinnHourlyReward;

function showYear8Graduation(event) {
  clearInterval(year8GraduationTimer);
  clearTimeout(year8GraduationFinalTimer);
  year8GraduationFinalTimer = null;
  document.querySelector('.year8-graduation-overlay')?.remove();
  const overlay = document.createElement('section');
  overlay.className = 'year8-graduation-overlay';
  overlay.setAttribute('role', 'status');
  overlay.setAttribute('aria-live', 'polite');
  const kicker = document.createElement('span');
  kicker.className = 'year8-graduation-kicker';
  kicker.textContent = 'ONE LAST SPARK · ONE NEW BEGINNING';
  const title = document.createElement('strong');
  title.textContent = 'YEAR 8 · ONE LAST SPARK';
  const line = document.createElement('p');
  overlay.append(kicker, title, line);
  for (let index = 0; index < 28; index += 1) {
    const firework = document.createElement('i');
    firework.className = 'graduation-firework';
    firework.style.setProperty('--firework-left', `${6 + Math.random() * 88}%`);
    firework.style.setProperty('--firework-top', `${8 + Math.random() * 78}%`);
    firework.style.setProperty('--firework-delay', `${Math.random() * -2.4}s`);
    firework.style.setProperty('--firework-color', ['#fbbf24', '#38bdf8', '#f472b6', '#4ade80', '#e0f2fe'][index % 5]);
    overlay.appendChild(firework);
  }
  document.body.appendChild(overlay);
  const startedAt = Date.parse(event?.startedAt) || Date.now();
  let lastLine = -1;
  const updateLine = () => {
    const elapsed = Math.max(0, Date.now() - startedAt);
    if (elapsed >= 60000) {
      clearInterval(year8GraduationTimer);
      year8GraduationTimer = null;
      return;
    }
    const index = Math.min(YEAR_8_FAREWELL_LINES.length - 1, Math.floor(elapsed / 10000));
    if (index !== lastLine) {
      lastLine = index;
      line.textContent = `LORD FINN · ${YEAR_8_FAREWELL_LINES[index]}`;
    }
  };
  updateLine();
  year8GraduationTimer = setInterval(updateLine, 1000);
}

function showYear8GraduationFinale() {
  clearTimeout(year8GraduationFinalTimer);
  document.querySelector('.year8-graduation-overlay')?.remove();
  const finale = document.createElement('aside');
  finale.className = 'year8-graduation-overlay year8-graduation-final';
  finale.setAttribute('role', 'status');
  finale.setAttribute('aria-live', 'polite');
  const title = document.createElement('strong');
  title.textContent = 'Carry the light forward';
  const message = document.createElement('p');
  message.textContent = 'To every Year 8: thank you for the stories, the friendships, the brave first tries, and the moments that made this community yours. Take what you have built together into your next chapter. You will always be part of this story.';
  finale.append(title, message);
  document.body.appendChild(finale);
  year8GraduationFinalTimer = setTimeout(() => {
    finale.classList.add('is-flashing');
    year8GraduationFinalTimer = setTimeout(() => {
      finale.remove();
      year8GraduationFinalTimer = null;
    }, 700);
  }, 10000);
}

function applyThemeEvent(eventData, legacyInitiatedBy = 'Admin') {
  const event = typeof eventData === 'string' ? { eventName: eventData, initiatedBy: legacyInitiatedBy } : eventData || {};
  const eventName = String(event.eventName || '').toLowerCase();
  const presentation = LIVE_EVENT_PRESENTATION[eventName];
  if (!presentation) return;
  const active = event.active !== false;
  if (active && eventName !== 'year-8-graduation') showFinnEventAnnouncement(event);
  const title = event.title || eventName.replaceAll('-', ' ');
  const description = event.description || 'Special rewards are active';
  const rewardDetails = event.rewardSummary ? `Rewards: ${event.rewardSummary}` : description;
  const status = document.getElementById(`${eventName}-status`);
  const startButton = document.getElementById(presentation.startId);
  const stopButton = document.getElementById(presentation.stopId);

  if (active) {
    createAdminEventVisual(eventName, event);
    if (eventName === 'year-8-graduation') showYear8Graduation(event);
    if (startButton) startButton.hidden = true;
    if (stopButton) stopButton.hidden = false;
    if (status) status.textContent = Number(event.expiresAt) ? 'LIVE · Timed event' : 'LIVE · No time limit';
  } else {
    clearEventVisuals();
    if (eventName === 'blackhole') startBlackholeFinale();
    if (eventName === 'year-8-graduation') showYear8GraduationFinale();
    if (startButton) startButton.hidden = false;
    if (stopButton) stopButton.hidden = true;
    if (status) status.textContent = 'Ready · stays live until ended';
  }

  const eventBar = document.getElementById('active-event-bar');
  const eventTitle = document.getElementById('active-event-title');
  const eventDetails = document.getElementById('active-event-details');
  if (eventTitle) eventTitle.textContent = title;
  if (eventDetails) eventDetails.textContent = active ? rewardDetails : '';
  clearInterval(blackholeCountdownTimer);
  blackholeCountdownTimer = null;
  if (active && Number(event.expiresAt)) {
    const expiresAt = Number(event.expiresAt);
    const countdownLabel = eventName === 'blackhole'
      ? 'Collapsing in'
      : eventName === 'nuclear-fallout'
        ? 'Containment in'
        : 'Ends in';
    const updateCountdown = () => {
      const remaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
      if (eventDetails) eventDetails.textContent = `${rewardDetails} · ${countdownLabel} ${remaining}s`;
      if (remaining <= 0) {
        clearInterval(blackholeCountdownTimer);
        blackholeCountdownTimer = null;
      }
    };
    updateCountdown();
    blackholeCountdownTimer = setInterval(updateCountdown, 250);
  }
  eventBar?.classList.toggle('hidden', !active);
  const initiatedBy = event.initiatedBy || 'Admin';
  showPopup(active ? `${title} activated by ${initiatedBy}!` : `${title} ended.`, active ? '#38bdf8' : '#64748b');
}

// ==================== CHAT API ====================

function showPage(pageName) {
  resetUIBlockers();
  if (pageName === 'landing' || pageName === 'login' || pageName === 'register') {
    window.stopAutoRollPresenceCheck?.();
  }
  const pageIds = ['landing-page', 'login-page', 'register-page', 'game-page', 'admin-panel'];
  pageIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.classList.add('hidden');
      el.classList.remove('active');
    }
  });

  const targetPage = document.getElementById(pageName + '-page') || document.getElementById(pageName);
  if (targetPage) {
    targetPage.classList.remove('hidden');
    if (targetPage.classList.contains('auth-container')) {
      targetPage.classList.add('active');
    }
    if (pageName === 'landing') {
      initTagline();
    }
  }
}

function resetUIBlockers() {
  document.querySelectorAll('dialog[open]').forEach(dialog => {
    try { dialog.close(); } catch {}
  });
  [
    'finn-dialog-overlay',
    'finn-boss-overlay',
    'realm-selector',
    'forge-mini-game',
    'deep-sea-dimension',
    'forge-dimension',
    'realm-transition-overlay'
  ].forEach(id => document.getElementById(id)?.classList.add('hidden'));
  document.getElementById('admin-panel')?.classList.remove('is-connecting', 'is-disconnecting');
  document.body.classList.remove('finn-dialog-open');
  document.body.style.pointerEvents = '';
  document.documentElement.style.pointerEvents = '';
  gameState.currentDimension = null;
  document.body.classList.remove('realm-active');
}
window.resetUIBlockers = resetUIBlockers;

function showGamePage() {
  showPage('game');
}

function hideGamePage() {
  document.getElementById('game-page').classList.add('hidden');
}

function showLanding() {
  showPage('landing');
}

// ==================== AUTH HANDLERS ====================
function showRulesDialog(forceAgreement = false) {
  const dialog = document.getElementById('rules-dialog');
  if (!dialog || !currentUser) return;
  const needsAgreement = Boolean(forceAgreement);
  dialog.dataset.required = String(needsAgreement);
  const closeButton = document.getElementById('rules-close-btn');
  const acceptButton = document.getElementById('rules-accept-btn');
  const status = document.getElementById('rules-dialog-status');
  if (closeButton) closeButton.hidden = needsAgreement;
  if (acceptButton) acceptButton.textContent = needsAgreement ? 'I Agree & Continue' : 'Close Rules';
  if (status) status.textContent = '';
  if (!dialog.open) dialog.showModal();
}

async function handleLogin(e) {
  e.preventDefault();
  const button = e.target.querySelector('button[type="submit"]');
  const errorDiv = document.getElementById('login-error');
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;

  if (!username || !password) {
    errorDiv.textContent = 'Please enter both username and password';
    errorDiv.classList.remove('hidden');
    return;
  }

  try {
    setLoading(button, true, 'Logging in...');
    errorDiv.classList.add('hidden');

    const data = await handleAPI('/api/login', {
      method: 'POST',
      body: { username, password }
    });

    if (data.banned) {
      errorDiv.textContent = 'Your account has been banned';
      errorDiv.classList.remove('hidden');
      button.disabled = false;
      button.innerHTML = 'Login';
      return;
    }

    if (data.success && data.user) {
      currentUser = data.user;
      console.log('✅ Logged in as:', currentUser.username);
      showPopup('Welcome back, ' + currentUser.username + '!', '#27ae60');
      showPage('game');
      setupPortalUI();
      setupRollButton();
      updateUI(currentUser);
      if (currentUser.rules_agreed_at) {
        window.refreshMultiplayerSession?.();
        window.loadChatFallback?.();
        window.refreshInboxBadge?.();
      }
      window.updatePlayerActivity?.('At the RNG console');
      e.target.reset();
    } else {
      throw new Error(data.error || data.message || 'Login failed');
    }
  } catch (err) {
    errorDiv.textContent = err.message;
    errorDiv.classList.remove('hidden');
    showPopup('Login failed', '#e74c3c');
  } finally {
    button.disabled = false;
    button.innerHTML = 'Login';
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const button = e.target.querySelector('button[type="submit"]');
  const errorDiv = document.getElementById('register-error');
  const username = document.getElementById('register-username').value.trim();
  const password = document.getElementById('register-password').value;

  if (!username || !password) {
    errorDiv.textContent = 'Please enter both username and password';
    errorDiv.classList.remove('hidden');
    return;
  }

  if (username.length < 3) {
    errorDiv.textContent = 'Username must be at least 3 characters';
    errorDiv.classList.remove('hidden');
    return;
  }

  if (password.length < 6) {
    errorDiv.textContent = 'Password must be at least 6 characters';
    errorDiv.classList.remove('hidden');
    return;
  }

  try {
    setLoading(button, true, 'Registering...');
    errorDiv.classList.add('hidden');

    const data = await handleAPI('/api/register', {
      method: 'POST',
      body: { username, password }
    });

    if (data.success && data.user) {
      currentUser = data.user;
      showPopup('Account created! Welcome, ' + currentUser.username + '!', '#27ae60');
      showPage('game');
      setupPortalUI();
      setupRollButton();
      updateUI(currentUser);
      if (currentUser.rules_agreed_at) {
        window.refreshMultiplayerSession?.();
        window.loadChatFallback?.();
        window.refreshInboxBadge?.();
      }
      window.updatePlayerActivity?.('At the RNG console');
      e.target.reset();
    } else {
      throw new Error(data.error || data.message || 'Registration failed');
    }
  } catch (err) {
    errorDiv.textContent = err.message;
    errorDiv.classList.remove('hidden');
    showPopup('Registration failed', '#e74c3c');
  } finally {
    button.disabled = false;
    button.innerHTML = 'Register';
  }
}

// ==================== AUTH ====================
async function loadSession() {
  const response = await handleAPI('/api/session');
  if (response.success && response.user) {
    if (response.user.is_banned) {
      showBanScreen(response.user.ban_reason);
      return;
    }
    currentUser = response.user;
    showGamePage();
    updateUI(response.user);
    if (currentUser.rules_agreed_at) {
      window.refreshMultiplayerSession?.();
      window.loadChatFallback?.();
      window.refreshInboxBadge?.();
    }
    window.updatePlayerActivity?.('At the RNG console');
    setupPortalUI();
    setupRollButton();
  }
}

document.getElementById('logout-btn')?.addEventListener('click', async () => {
  await handleAPI('/api/logout', { method: 'POST' });
  clearInterval(autoRollTimer);
  autoRollTimer = null;
  window.stopAutoRollPresenceCheck?.();
  gameState.autoRollEnabled = false;
  currentUser = null;
  hideGamePage();
  showLanding();
  showPopup('Logged out successfully');
});

document.getElementById('exit-dimension')?.addEventListener('click', exitDeepSea);
document.getElementById('exit-forge-dimension')?.addEventListener('click', exitForgeRealm);
document.getElementById('craft-luck-v')?.addEventListener('click', () => craftForgeRecipe('luck-v'));
document.getElementById('craft-event-controller')?.addEventListener('click', () => craftForgeRecipe('event-controller'));
document.getElementById('craft-coin-ii')?.addEventListener('click', () => craftForgeRecipe('coin-ii'));
document.getElementById('use-event-controller')?.addEventListener('click', useForgeEventController);

function getRarityDisplayColor(rarity) {
  return ['#0f172a', '#000000', '#1e3a8a'].includes((rarity.color || '').toLowerCase())
    ? (rarity.glowColor || '#93c5fd')
    : rarity.color || '#f8fafc';
}

function formatRollChance(chance) {
  const value = Number(chance);
  if (!Number.isFinite(value) || value <= 0) return 'Chance: —';
  return `Chance: ${value < 0.001 ? '<0.001' : value.toFixed(value < 0.01 ? 4 : 3)}%`;
}

function animateRarityAlias(element, rarity, suffix = '', repeat = false) {
  if (!rarity?.glitchName) return;
  if (!element) return;
  const run = (Number(element.dataset.glitchRun) || 0) + 1;
  element.dataset.glitchRun = String(run);
  element.classList.add('identity-glitch');

  const typeName = (name, done) => {
    let index = 0;
    const typeNext = () => {
      if (Number(element.dataset.glitchRun) !== run || !element.isConnected) return;
      index += 1;
      element.textContent = `${name.slice(0, index)}${suffix}`;
      if (index < name.length) setTimeout(typeNext, 48);
      else if (done) setTimeout(done, 900);
      else element.classList.remove('identity-glitch');
    };
    element.textContent = '';
    typeNext();
  };

  const repeatGlitch = () => typeName(rarity.glitchName, () => typeName(rarity.name, repeat ? () => setTimeout(repeatGlitch, 2800) : null));
  repeatGlitch();
}

async function animateRarityRoll(rollDisplay, result) {
  const catalog = [...rarityOptions, ...globalOptions];
  const speedMultiplier = getPotionMultiplier('speed');
  rollDisplay.classList.remove('global-rarity-reveal');
  rollDisplay.style.removeProperty('--roll-glow');

  for (let step = 0; step < 18; step += 1) {
    if (result.isGlobal && step === 13) rollDisplay.classList.add('global-anticipation');
    const rarity = catalog[Math.floor(Math.random() * catalog.length)];
    rollDisplay.textContent = rarity.name;
    rollDisplay.style.color = getRarityDisplayColor(rarity);
    rollDisplay.style.textShadow = `0 0 14px ${rarity.glowColor || rarity.color}`;
    rollDisplay.classList.remove('rarity-slot-tick');
    void rollDisplay.offsetWidth;
    rollDisplay.classList.add('rarity-slot-tick');
    await new Promise(resolve => setTimeout(resolve, (42 + step * 7) / speedMultiplier));
  }

  rollDisplay.classList.remove('global-anticipation');
  rollDisplay.classList.remove('rarity-slot-tick');
  rollDisplay.style.color = getRarityDisplayColor(result);
  rollDisplay.style.textShadow = `0 0 20px ${result.glowColor || result.color || '#38bdf8'}`;
  rollDisplay.classList.toggle('global-rarity-reveal', Boolean(result.isGlobal));
  if (result.isGlobal) rollDisplay.style.setProperty('--roll-glow', result.glowColor || result.color);
  rollDisplay.textContent = result.name;
}

// ==================== ROLL BUTTON ====================
function setupRollButton() {
  const rollBtn = document.getElementById('roll-btn');
  if (!rollBtn || rollBtn.dataset.bound) return;

  rollBtn.dataset.bound = 'true';
  document.getElementById('auto-roll-btn')?.addEventListener('click', () => {
    if (gameState.totalRolls < 100) {
      showPopup('Auto Roll unlocks after 100 total rolls.', 'error');
      return;
    }
    gameState.autoRollEnabled = !gameState.autoRollEnabled;
    clearInterval(autoRollTimer);
    autoRollTimer = gameState.autoRollEnabled
      ? setInterval(() => {
        if (currentUser && !gameState.currentDimension && !rollBtn.disabled) rollBtn.click();
      }, 500)
      : null;
    updateAutoRollUI();
  });

  let autoRollOnlinePromptTimer = null;
  let autoRollUnansweredTimer = null;
  let autoRollUnansweredInterval = null;

  const pauseAutoRoll = () => {
    clearInterval(autoRollTimer);
    autoRollTimer = null;
    gameState.autoRollEnabled = false;
    updateAutoRollUI();
  };

  const closeTabOrLogout = async () => {
    pauseAutoRoll();
    window.stopAutoRollPresenceCheck?.();
    window.close();
    setTimeout(async () => {
      if (window.closed) return;
      await handleAPI('/api/logout', { method: 'POST' });
      window.location.reload();
    }, 250);
  };

  const clearAutoRollPresenceCheck = () => {
    clearTimeout(autoRollUnansweredTimer);
    clearInterval(autoRollUnansweredInterval);
    autoRollUnansweredTimer = null;
    autoRollUnansweredInterval = null;
  };

  window.stopAutoRollPresenceCheck = () => {
    clearInterval(autoRollOnlinePromptTimer);
    clearAutoRollPresenceCheck();
    const dialog = document.getElementById('auto-roll-presence-dialog');
    if (dialog?.open) dialog.close();
  };

  const showAutoRollPresenceCheck = () => {
    if (!gameState.autoRollEnabled) return;
    clearAutoRollPresenceCheck();
    const dialog = document.getElementById('auto-roll-presence-dialog');
    const countdown = document.getElementById('auto-roll-presence-countdown');
    if (!dialog) return;
    if (typeof dialog.showModal === 'function' && !dialog.open) dialog.showModal();
    else dialog.classList.remove('hidden');

    let remainingSeconds = 10 * 60;
    const updateCountdown = () => {
      const minutes = Math.floor(remainingSeconds / 60);
      const seconds = remainingSeconds % 60;
      if (countdown) countdown.textContent = `Session closes in ${minutes}:${String(seconds).padStart(2, '0')} if unanswered`;
      if (remainingSeconds <= 0) {
        clearAutoRollPresenceCheck();
        void closeTabOrLogout();
        dialog.close?.();
        return;
      }
      remainingSeconds -= 1;
    };
    updateCountdown();
    autoRollUnansweredInterval = setInterval(updateCountdown, 1000);
  };

  document.getElementById('auto-roll-still-playing')?.addEventListener('click', () => {
    clearAutoRollPresenceCheck();
    document.getElementById('auto-roll-presence-dialog')?.close();
  });

  document.getElementById('auto-roll-stop-playing')?.addEventListener('click', async () => {
    clearAutoRollPresenceCheck();
    document.getElementById('auto-roll-presence-dialog')?.close();
    showPopup('Auto Roll paused. Closing this session.', 'error');
    await closeTabOrLogout();
  });

  const scheduleAutoRollOnlinePrompt = () => {
    clearInterval(autoRollOnlinePromptTimer);
    autoRollOnlinePromptTimer = setInterval(() => {
      showAutoRollPresenceCheck();
    }, 20 * 60 * 1000);
  };
  scheduleAutoRollOnlinePrompt();

  rollBtn.addEventListener('click', async () => {
    if (!currentUser) {
      showPopup('Login first to roll', 'error');
      return;
    }
    if (rollBtn.disabled) return;

    const rollDisplay = document.getElementById('roll-display');
    const chanceDisplay = document.getElementById('roll-chance-display');
    const rewardDisplay = document.getElementById('reward-display');
    if (!rollDisplay || !rewardDisplay) return;

    setLoading(rollBtn, true, 'ROLLING...');
    rollDisplay.textContent = 'Drawing signal...';
    rollDisplay.style.opacity = '1';
    if (chanceDisplay) chanceDisplay.textContent = 'Chance: —';

    let response;
    try {
      response = await handleAPI('/api/spin', {
        method: 'POST',
        body: { dimension: gameState.currentDimension || null, autoRoll: gameState.autoRollEnabled }
      });
      if (response.success && response.result && response.user) await animateRarityRoll(rollDisplay, response.result);
    } catch (error) {
      console.error('Roll reveal failed:', error);
      response = { success: false, error: 'Roll completed, but the reveal failed. Please try again.' };
    } finally {
      setLoading(rollBtn, false);
    }

    if (!response.success || !response.result || !response.user) {
      rollDisplay.textContent = '❌ Roll Failed';
      showPopup(response.error || 'Roll failed', 'error');
      rollDisplay.style.opacity = '0.5';
      return;
    }

    currentUser = response.user;
    updateUI(response.user);

    const result = response.result;
    const multiplierDisplay = result.multiplier > 1 ? ` · ${result.multiplier}x coins` : '';
    const luckDisplay = result.luckMultiplier > 1 ? ` · ${result.luckMultiplier}x luck` : '';
    
    // Dramatic reveal with color animation
    rollDisplay.style.color = getRarityDisplayColor(result);
    rollDisplay.style.textShadow = `0 0 20px ${result.glowColor || result.color || '#38bdf8'}`;
    rollDisplay.classList.toggle('global-rarity-reveal', Boolean(result.isGlobal));
    if (result.isGlobal) rollDisplay.style.setProperty('--roll-glow', result.glowColor || result.color);
    else rollDisplay.style.removeProperty('--roll-glow');
    const serialDisplay = result.serialNumber ? ` · Serial #${String(result.serialNumber).padStart(6, '0')}` : '';
    rollDisplay.textContent = `${result.name}${serialDisplay}${multiplierDisplay}${luckDisplay}`;
    animateRarityAlias(rollDisplay, result, `${serialDisplay}${multiplierDisplay}${luckDisplay}`);
    if (chanceDisplay) chanceDisplay.textContent = formatRollChance(result.rollChance);
    
    rewardDisplay.textContent = `🪙 Reward: ${formatCoins(result.reward)} coins`;
    rewardDisplay.style.color = '#7dd3fc';
    
    showRewardPopup(`🪙 +${formatCoins(result.reward)} coins!`);
    if (result.isGlobal && result.globalRevealToken) {
      handleAPI('/api/announce-global-reveal', { method: 'POST', body: { token: result.globalRevealToken } });
    }
  });
}

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
  document.body.classList.add('update-eight-festive');
  const snowLayer = document.getElementById('festive-snow-layer');
  for (let index = 0; index < 34; index += 1) {
    const flake = document.createElement('span');
    flake.className = 'festive-screen-snow';
    flake.textContent = index % 5 === 0 ? '❄' : '·';
    flake.style.setProperty('--snow-x', `${Math.random() * 100}%`);
    flake.style.setProperty('--snow-size', `${8 + Math.random() * 11}px`);
    flake.style.setProperty('--snow-opacity', `${0.3 + Math.random() * 0.6}`);
    flake.style.setProperty('--snow-time', `${9 + Math.random() * 13}s`);
    flake.style.setProperty('--snow-delay', `${Math.random() * -18}s`);
    flake.style.setProperty('--snow-wind', `${-45 + Math.random() * 90}px`);
    snowLayer?.appendChild(flake);
  }
  document.getElementById('login-form')?.addEventListener('submit', handleLogin);
  document.getElementById('register-form')?.addEventListener('submit', handleRegister);
  const profileEditor = document.getElementById('profile-editor-form');
  const profileAvatarFile = document.getElementById('profile-avatar-file');
  profileAvatarFile?.addEventListener('click', event => {
    if (profilePicturePickerBypass) {
      profilePicturePickerBypass = false;
      return;
    }
    event.preventDefault();
    const openPicker = () => {
      profilePicturePickerBypass = true;
      profileAvatarFile.click();
    };
    if (window.requestPictureGuidelines) {
      window.requestPictureGuidelines(openPicker);
    } else {
      let accepted = false;
      try {
        accepted = localStorage.getItem('rng3-picture-guidelines-accepted') === 'yes';
      } catch (error) {
        console.warn('Picture guideline preference is unavailable:', error);
      }
      if (!accepted && !window.confirm('Only use a respectful, appropriate profile picture. Inappropriate pictures and private content are not allowed.')) return;
      try {
        localStorage.setItem('rng3-picture-guidelines-accepted', 'yes');
      } catch (error) {
        console.warn('Picture guideline preference could not be saved:', error);
      }
      openPicker();
    }
  });
  profileAvatarFile?.addEventListener('change', async event => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const avatar = await createProfileAvatarDataUrl(file);
      profileEditor.elements.avatar.value = avatar;
      renderProfileAvatarPreview(document.getElementById('profile-avatar-preview'), avatar);
    } catch (error) {
      input.value = '';
      showPopup(error.message || 'Unable to use that profile picture.', 'error');
    }
  });
  profileEditor?.addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const submit = form.querySelector('button[type="submit"]');
    const fields = new FormData(form);
    setLoading(submit, true, 'Saving...');
    try {
      const response = await handleAPI('/api/profile/customize', {
        method: 'POST',
        body: { avatar: fields.get('avatar') }
      });
      if (!response.success || !response.user) throw new Error(response.error || 'Unable to save profile picture.');
      currentUser = response.user;
      updateUI(currentUser);
      showPopup('Profile picture updated.', 'success');
    } catch (error) {
      showPopup(error.message || 'Unable to save profile picture.', 'error');
    } finally {
      setLoading(submit, false);
    }
  });
  document.getElementById('login-btn')?.addEventListener('click', () => showPage('login'));
  document.getElementById('register-btn')?.addEventListener('click', () => showPage('register'));
  document.getElementById('show-login')?.addEventListener('click', event => {
    event.preventDefault();
    showPage('login');
  });
  document.getElementById('show-register')?.addEventListener('click', event => {
    event.preventDefault();
    showPage('register');
  });
  try {
    setupShopViewSwitch();
  } catch (error) {
    console.error('Shop initialization error:', error);
  }
  checkGameVersion();
  setInterval(checkGameVersion, 20000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkGameVersion();
  });
  document.getElementById('refresh-game-btn')?.addEventListener('click', () => window.location.reload());

  // Show landing page and start tagline
  showPage('landing');
  setInterval(() => {
    const openDialog = [...document.querySelectorAll('dialog')].some(dialog => dialog.open);
    const finnOverlayActive = !document.getElementById('finn-dialog-overlay')?.classList.contains('hidden');
    const bossOverlayActive = !document.getElementById('finn-boss-overlay')?.classList.contains('hidden');
    if (!openDialog && !finnOverlayActive && !bossOverlayActive) {
      document.body.style.pointerEvents = '';
      document.documentElement.style.pointerEvents = '';
      document.body.classList.remove('finn-dialog-open');
    }
  }, 500);
  
  // Allow Enter key in chat input
  document.getElementById('chat-input')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      document.getElementById('send-chat')?.click();
    }
  });

  const finnReplies = {
    flicker: 'The gateway is stable today. Event power is flowing through the portal in controlled pulses.',
    beyond: 'There are realms beyond the regular rolls. Explore only the routes you have unlocked.',
    signal: 'The watch keeps regular event readings. No Rift signal should appear during ordinary events.',
    origin: 'This gateway was built from portal fragments, and Lord Finn is its permanent keeper.',
    response: 'The portal responds only when a valid event or realm route is activated.',
    warning: 'Stay with the current event rules. Challenging the corrupted copy is a separate encounter.'
  };
  const finnChat = document.getElementById('finn-chat');
  const finnChoices = document.getElementById('finn-choices');
  const finnReset = document.getElementById('finn-reset');
  const finnNextPage = document.getElementById('finn-next-page');
  const finnPageLabel = document.getElementById('finn-page-label');
  const portalContainer = document.getElementById('portal-container');
  const finnOverlay = document.getElementById('finn-dialog-overlay');
  const finnDialog = document.getElementById('finn-dialog-panel');
  const finnOpen = document.getElementById('finn-open');
  const finnClose = document.getElementById('finn-close');
  const finnWatchButton = document.getElementById('finn-watch-button');
  const finnTalkView = document.getElementById('finn-talk-view');
  const finnWatchView = document.getElementById('finn-watch-view');
  const finnWatchPortal = document.getElementById('finn-watch-portal');
  const finnWatchStatus = document.getElementById('finn-watch-status');
  const finnOrbs = [...document.querySelectorAll('[data-finn-orb]')];
  const finnFlash = document.getElementById('finn-exit-flash');
  let finnConversationStarted = false;
  let finnDialoguePage = 0;
  const livePortalVisual = portalContainer?.querySelector('.portal-base');
  if (finnWatchPortal && livePortalVisual) {
    const portalClone = livePortalVisual.cloneNode(true);
    portalClone.classList.add('portal-base-watch');
    portalClone.removeAttribute('role');
    portalClone.removeAttribute('tabindex');
    portalClone.removeAttribute('aria-label');
    portalClone.setAttribute('aria-hidden', 'true');
    const sourcePortalLock = livePortalVisual.querySelector('.portal-lock');
    const watchPortalLock = portalClone.querySelector('.portal-lock');
    if (watchPortalLock) {
      watchPortalLock.removeAttribute('id');
      watchPortalLock.setAttribute('tabindex', '-1');
    }
    finnWatchPortal.replaceChildren(portalClone);
    const syncWatchPortalState = () => {
      const portalIsOpen = portalContainer.classList.contains('portal-open');
      finnWatchPortal.classList.toggle('portal-open', portalIsOpen);
      const fragments = Number(gameState.itemInventory.fragments) || 0;
      const corruption = Math.min(99, Math.round(18 + (portalIsOpen ? 48 : fragments / 10 * 24)));
      if (finnWatchStatus) finnWatchStatus.textContent = portalIsOpen
        ? `Gateway open · Realm 03 trace ${corruption}% · signal unstable`
        : `${fragments}/10 fragments · Realm 03 trace ${corruption}%`;
      const meter = finnWatchView?.querySelector('.finn-watch-meter');
      if (meter) {
        meter.style.setProperty('--signal-corruption', `${corruption}%`);
        meter.firstChild.textContent = `REALM 03 CORRUPTION · ${corruption}%`;
      }
      if (sourcePortalLock && watchPortalLock) {
        watchPortalLock.style.display = sourcePortalLock.style.display;
        watchPortalLock.textContent = sourcePortalLock.textContent;
      }
    };
    syncWatchPortalState();
    window.updateGatewayWatch = syncWatchPortalState;
    if (window.MutationObserver) {
      new MutationObserver(syncWatchPortalState).observe(portalContainer, { attributes: true, attributeFilter: ['class', 'style'], subtree: true });
    }
  }
  const finnQuestionOptions = [
    { key: 'flicker', prompt: 'How is the gateway?', page: 0 },
    { key: 'beyond', prompt: 'What realms are available?', page: 0 },
    { key: 'signal', prompt: 'How do event signals work?', page: 0 },
    { key: 'origin', prompt: 'Where did the gateway come from?', page: 1 },
    { key: 'response', prompt: 'What activates it?', page: 1 },
    { key: 'warning', prompt: 'What should I watch for?', page: 1 }
  ];
  const appendFinnLine = (speaker, text, isPlayer = false) => {
    const line = document.createElement('p');
    line.className = `finn-line${isPlayer ? ' finn-line-you' : ''}`;
    const label = document.createElement('strong');
    label.textContent = `${speaker}:`;
    const content = document.createTextNode(` ${text}`);
    line.append(label, content);
    finnChat?.appendChild(line);
    return { line, content };
  };
  const typeFinnReply = (line, text) => new Promise(resolve => {
    const label = line.querySelector('strong');
    const content = document.createTextNode(' ');
    const cursor = document.createElement('span');
    cursor.className = 'finn-typing-cursor';
    cursor.textContent = '▋';
    line.replaceChildren(label, content, cursor);
    let position = 0;
    const typeNext = () => {
      position = Math.min(text.length, position + 2);
      content.textContent = ` ${text.slice(0, position)}`;
      finnChat.scrollTop = finnChat.scrollHeight;
      if (position >= text.length) {
        cursor.remove();
        resolve();
        return;
      }
      setTimeout(typeNext, 24);
    };
    typeNext();
  });
  const renderFinnQuestionPage = () => {
    if (!finnChoices || !finnReset || !finnNextPage || !finnPageLabel) return [];
    const questions = finnQuestionOptions.filter(option => option.page === finnDialoguePage);
    finnPageLabel.textContent = `QUESTIONS · ${finnDialoguePage + 1} OF 2`;
    finnNextPage.textContent = 'Continue';
    finnNextPage.classList.add('hidden');
    finnReset.textContent = 'Close';
    finnReset.classList.remove('visible');
    finnChoices.replaceChildren(finnPageLabel);
    const buttons = questions.map(option => {
      const button = document.createElement('button');
      button.className = 'finn-choice';
      button.type = 'button';
      button.dataset.finnQuestion = option.key;
      button.textContent = option.prompt;
      finnChoices.appendChild(button);
      return button;
    });
    finnChoices.append(finnNextPage, finnReset);
    return buttons;
  };

  const closeFinnDialog = () => {
    finnOverlay?.classList.add('hidden');
    document.body.classList.remove('finn-dialog-open');
    finnOpen?.focus();
  };

  const showFinnWatch = watching => {
    finnTalkView?.classList.toggle('hidden', watching);
    finnWatchView?.classList.toggle('hidden', !watching);
    finnDialog?.classList.toggle('finn-watching', watching);
    finnWatchButton?.setAttribute('aria-pressed', String(watching));
    if (finnWatchButton) finnWatchButton.textContent = watching ? 'Back to chat' : 'Gateway Watch';
  };

  const sendFinnOut = () => {
    closeFinnDialog();
    finnFlash?.classList.remove('active');
    void finnFlash?.offsetWidth;
    finnFlash?.classList.add('active');
    clearTimeout(finnFlash?.animationTimer);
    if (finnFlash) finnFlash.animationTimer = setTimeout(() => finnFlash.classList.remove('active'), 560);
  };

  const getFinnBossElement = id => typeof window.document?.getElementById === 'function' ? window.document.getElementById(id) : null;
  const finnBossOverlay = getFinnBossElement('finn-boss-overlay');
  const finnBossResult = getFinnBossElement('finn-boss-result');
  const finnBossResultEmblem = getFinnBossElement('finn-boss-result-emblem');
  const finnBossResultKicker = getFinnBossElement('finn-boss-result-kicker');
  const finnBossResultTitle = getFinnBossElement('finn-boss-result-title');
  const finnBossResultMessage = getFinnBossElement('finn-boss-result-message');
  const finnBossResultRewards = getFinnBossElement('finn-boss-result-rewards');
  const finnBossResultCoins = getFinnBossElement('finn-boss-result-coins');
  const finnBossResultEnergy = getFinnBossElement('finn-boss-result-energy');
  const finnBossResultRetry = getFinnBossElement('finn-boss-result-retry');
  const finnBossResultClose = getFinnBossElement('finn-boss-result-close');
  const finnBossStage = getFinnBossElement('finn-boss-stage');
  const finnBossBox = getFinnBossElement('finn-battle-box');
  const finnBossPlayer = getFinnBossElement('finn-boss-player');
  const finnBossNpc = getFinnBossElement('finn-boss-npc');
  const finnBossHealth = getFinnBossElement('finn-boss-health');
  const finnPlayerHealth = getFinnBossElement('finn-player-health');
  const finnBossDialogue = getFinnBossElement('finn-boss-dialogue');
  const finnBossStatus = getFinnBossElement('finn-boss-status');
  const finnBossPhase = getFinnBossElement('finn-boss-phase');
  const finnBossIntro = getFinnBossElement('finn-boss-intro');
  const finnBossIntroDialogue = getFinnBossElement('finn-boss-intro-dialogue');
  const finnBossIntroNext = getFinnBossElement('finn-boss-intro-next');
  const finnBossPhaseBanner = getFinnBossElement('finn-boss-phase-banner');
  const finnBossHealthLabel = getFinnBossElement('finn-boss-health-label');
  const finnBossAttack = getFinnBossElement('finn-boss-attack');
  const finnBossMiniAttack = getFinnBossElement('finn-boss-key-attack');
  const finnBossRechallenge = getFinnBossElement('finn-boss-rechallenge');
  let finnBossActive = false;
  let finnBossHp = 420;
  let finnPlayerHp = 100;
  let finnPlayerX = 50;
  let finnPlayerY = 78;
  let finnBossFrame = 0;
  let finnBossLastFrame = 0;
  let finnBossState = 'intro';
  let finnBossStateTime = 0;
  let finnBossCycle = 0;
  let finnBossPhaseNumber = 1;
  let finnBossPattern = 'aimed';
  let finnBossPatternTime = 0;
  let finnBossProjectiles = [];
  let finnBossKeys = new Set();
  let finnBossInvulnerableUntil = 0;
  let finnBossStunHits = 0;
  let finnBossIntroLines = [];
  let finnBossIntroIndex = 0;
  let finnBossBannerTimer = 0;
  let finnAttackCooldown = false;

  const getFinnBossTuning = () => ({
    telegraphDuration: [0, 0.9, 0.66, 0.44][finnBossPhaseNumber],
    attackDuration: [0, 3.2, 4.2, 5.2][finnBossPhaseNumber],
    projectileRate: [0, 1, 0.76, 0.54][finnBossPhaseNumber],
    damage: [0, 14, 19, 25][finnBossPhaseNumber]
  });

  const stopFinnBoss = () => {
    finnBossActive = false;
    if (finnBossFrame) cancelAnimationFrame(finnBossFrame);
    finnBossFrame = 0;
    finnBossKeys.clear();
    finnBossProjectiles.forEach(projectile => projectile.element.remove());
    finnBossProjectiles = [];
  };

  const showFinnBossPhaseBanner = message => {
    if (!finnBossPhaseBanner) return;
    finnBossPhaseBanner.textContent = message;
    finnBossPhaseBanner.classList.remove('hidden', 'active');
    void finnBossPhaseBanner.offsetWidth;
    finnBossPhaseBanner.classList.add('active');
    clearTimeout(finnBossBannerTimer);
    finnBossBannerTimer = setTimeout(() => {
      finnBossPhaseBanner.classList.remove('active');
      finnBossPhaseBanner.classList.add('hidden');
    }, 1900);
    finnBossStage?.classList.remove('phase-impact');
    void finnBossStage?.offsetWidth;
    finnBossStage?.classList.add('phase-impact');
    setTimeout(() => finnBossStage?.classList.remove('phase-impact'), 760);
  };

  const updateFinnBossHud = () => {
    if (finnBossHealth) finnBossHealth.style.width = `${Math.max(0, finnBossHp / 420 * 100)}%`;
    if (finnBossHealthLabel) finnBossHealthLabel.textContent = `CORRUPTED LORD FINN · ${finnBossHp} HP`;
    if (finnPlayerHealth) finnPlayerHealth.style.width = `${Math.max(0, finnPlayerHp)}%`;
    const phase = finnBossHp > 280 ? 1 : finnBossHp > 140 ? 2 : 3;
    if (phase !== finnBossPhaseNumber) {
      finnBossPhaseNumber = phase;
      if (finnBossPhase) finnBossPhase.textContent = `PHASE ${['I', 'II', 'III'][phase - 1]}`;
      finnBossNpc?.setAttribute('data-phase', String(phase));
      finnBossStage?.setAttribute('data-phase', String(phase));
      const phaseDialogue = phase === 2
        ? [
            'The Third Realm is beyond your reach. You will never reach it!',
            'You think the Third Realm is waiting for you? You will never reach it!',
            'Every step toward the Third Realm ends here. You will never reach it!'
          ]
        : [
            'The Third Realm rejects you! You will never reach it!',
            'I am the last door to the Third Realm. You will never reach it!',
            'Look into the Rift and despair. You will never reach the Third Realm!',
            'The Third Realm is lost to you. You will never reach it!'
          ];
      const dialogue = phaseDialogue[Math.floor(Math.random() * phaseDialogue.length)];
      finnBossStunHits = 0;
      showFinnBossPhaseBanner(`PHASE ${['II', 'III'][phase - 2]} · ${phase === 2 ? 'THE RIFT HUNTS' : 'REALM’S LAST GATE'}`);
      setFinnBossState('stunned', 3, `Corrupted Lord Finn: ${dialogue} You have 3 seconds to strike.`, `PHASE ${['I', 'II', 'III'][phase - 1]} · STUNNED`);
    }
    updateFinnBossAttackAvailability();
  };

  const updateFinnBossAttackAvailability = () => {
    if (!finnBossAttack) return;
    const inRange = Math.abs(finnPlayerX - 50) <= 23 && finnPlayerY <= 34;
    const canAttack = finnBossActive && finnBossState === 'stunned' && inRange && !finnAttackCooldown;
    [finnBossAttack, finnBossMiniAttack].forEach(button => {
      if (!button) return;
      button.disabled = !canAttack;
      button.title = !inRange ? 'Move close to Corrupted Lord Finn to attack.' : finnBossState !== 'stunned' ? 'Attack when Corrupted Lord Finn is stunned.' : '';
    });
  };

  const setFinnBossState = (state, duration, message, status) => {
    finnBossState = state;
    finnBossStateTime = duration;
    if (finnBossDialogue && message) finnBossDialogue.textContent = message;
    if (finnBossStatus && status) finnBossStatus.textContent = status;
    finnBossNpc?.classList.toggle('stunned', state === 'stunned');
    finnBossStage?.classList.toggle('telegraphing', state === 'telegraph');
    updateFinnBossAttackAvailability();
  };

  const resetFinnBoss = () => {
    stopFinnBoss();
    finnBossHp = 420;
    finnPlayerHp = 100;
    finnPlayerX = 50;
    finnPlayerY = 78;
    finnBossState = 'intro';
    finnBossStateTime = 1.4;
    finnBossCycle = 0;
    finnBossPhaseNumber = 1;
    finnBossPatternTime = 0;
    finnBossInvulnerableUntil = 0;
    finnBossStunHits = 0;
    finnAttackCooldown = false;
    if (finnBossPlayer) {
      finnBossPlayer.style.left = `${finnPlayerX}%`;
      finnBossPlayer.style.top = `${finnPlayerY}%`;
    }
    finnBossNpc?.classList.remove('stunned');
    finnBossNpc?.setAttribute('data-phase', '1');
    finnBossStage?.setAttribute('data-phase', '1');
    finnBossStage?.classList.remove('telegraphing');
    finnBossIntroIndex = 0;
    finnBossIntroLines = currentUser?.items?.finn_boss_defeated
      ? [
          'Welcome back, challenger. I remember how you fought your way through the Rift.',
          'You returned hoping to reach the Third Realm? You will never reach it.',
          'The Rift has grown stronger since your last visit. Let us begin.'
        ]
      : [
          'So, you found me at the edge of the Rift. I am Corrupted Lord Finn.',
          'The Third Realm lies beyond this gateway, but you will never reach it.',
          'Prove your resolve. Survive my trials, if you can.'
        ];
    if (finnBossIntroDialogue) finnBossIntroDialogue.textContent = finnBossIntroLines[0];
    finnBossIntro?.classList.remove('hidden');
    if (finnBossIntroNext) finnBossIntroNext.textContent = finnBossIntroLines.length > 1 ? 'CONTINUE' : 'BEGIN FIGHT';
    if (finnBossDialogue) finnBossDialogue.textContent = 'The Rift stirs...';
    if (finnBossStatus) finnBossStatus.textContent = 'GET READY';
    if (finnBossPhase) finnBossPhase.textContent = 'PHASE I';
    finnBossRechallenge?.classList.add('hidden');
    finnBossResult?.classList.add('hidden');
    if (finnBossAttack) finnBossAttack.disabled = true;
    finnBossPhaseBanner?.classList.add('hidden');
    updateFinnBossHud();
  };

  const advanceFinnBossIntro = () => {
    if (!finnBossIntroLines.length) return;
    finnBossIntroIndex += 1;
    if (finnBossIntroIndex < finnBossIntroLines.length) {
      if (finnBossIntroDialogue) finnBossIntroDialogue.textContent = finnBossIntroLines[finnBossIntroIndex];
      if (finnBossIntroNext) finnBossIntroNext.textContent = finnBossIntroIndex === finnBossIntroLines.length - 1 ? 'BEGIN FIGHT' : 'CONTINUE';
      return;
    }
    finnBossIntro?.classList.add('hidden');
    finnBossActive = true;
    finnBossLastFrame = 0;
    setFinnBossState('intro', 1.5, 'Corrupted Lord Finn: The Rift will be your undoing!', 'ENCOUNTER STARTING');
    finnBossStage?.focus();
    finnBossFrame = requestAnimationFrame(updateFinnBoss);
  };

  const finishFinnBoss = async (defeated) => {
    stopFinnBoss();
    if (finnBossAttack) finnBossAttack.disabled = true;
    finnBossRechallenge?.classList.add('hidden');
    if (defeated) {
      if (finnBossDialogue) finnBossDialogue.textContent = 'Corrupted Lord Finn: Impossible... the Rift remembers you. Take this energy, and find what waits beyond.';
      if (finnBossStatus) finnBossStatus.textContent = 'VICTORY';
      const response = await handleAPI('/api/finn-boss/defeat', { method: 'POST' });
      if (response.success) {
        currentUser = response.user;
        updateUI(currentUser);
        if (response.reward) {
          finnBossResultCoins.textContent = `🪙 +${(Number(response.reward.coins) || 100000).toLocaleString()} coins`;
          finnBossResultEnergy.textContent = `⚡ +${Number(response.reward.amount) || 1} Finn Energy`;
          finnBossResultRewards?.classList.remove('hidden');
          finnBossResultMessage.textContent = 'You defeated Corrupted Lord Finn and earned these rewards:';
        } else {
          finnBossResultRewards?.classList.add('hidden');
          finnBossResultMessage.textContent = 'You defeated Corrupted Lord Finn. Your victory rewards were already claimed.';
        }
        showPopup(response.alreadyRewarded ? 'Corrupted Lord Finn defeated.' : 'Victory! 100,000 coins and 1 Finn Energy obtained.', 'success');
      } else {
        finnBossResultRewards?.classList.add('hidden');
        finnBossResultMessage.textContent = response.error || 'You won the battle, but your rewards could not be saved. Please contact an admin.';
        showPopup(response.error || 'Victory reward could not be saved.', 'error');
      }
      finnBossResult?.setAttribute('data-result', 'victory');
      if (finnBossResultEmblem) finnBossResultEmblem.textContent = '✦';
      if (finnBossResultKicker) finnBossResultKicker.textContent = 'ENCOUNTER COMPLETE';
      if (finnBossResultTitle) finnBossResultTitle.textContent = 'VICTORY';
      finnBossResultRetry?.classList.add('hidden');
    } else {
      if (finnBossDialogue) finnBossDialogue.textContent = 'Corrupted Lord Finn: You fell to the corruption. Return when your timing is sharper.';
      if (finnBossStatus) finnBossStatus.textContent = 'DEFEATED';
      finnBossResult?.setAttribute('data-result', 'defeat');
      if (finnBossResultEmblem) finnBossResultEmblem.textContent = '×';
      if (finnBossResultKicker) finnBossResultKicker.textContent = 'ENCOUNTER ENDED';
      if (finnBossResultTitle) finnBossResultTitle.textContent = 'DEFEAT';
      if (finnBossResultMessage) finnBossResultMessage.textContent = 'Corrupted Lord Finn overwhelmed you. Regroup and challenge him again when you are ready.';
      finnBossResultRewards?.classList.add('hidden');
      finnBossResultRetry?.classList.remove('hidden');
    }
    finnBossResult?.classList.remove('hidden');
    finnBossResultClose?.focus();
  };

  const spawnFinnProjectile = (x, y, vx, vy, type = 'orb') => {
    if (!finnBossBox) return;
    const element = document.createElement('span');
    element.className = `finn-boss-projectile finn-boss-projectile-${type}`;
    element.style.left = `${x}%`;
    element.style.top = `${y}%`;
    finnBossBox.appendChild(element);
    finnBossProjectiles.push({ element, x, y, vx, vy });
  };

  const spawnAimedFinnProjectile = () => {
    const rect = finnBossBox?.getBoundingClientRect();
    if (!rect) return;
    const x = 50;
    const y = 4;
    const dx = (finnPlayerX - x) * rect.width / 100;
    const dy = (finnPlayerY - y) * rect.height / 100;
    const length = Math.hypot(dx, dy) || 1;
    const speed = 190 + finnBossPhaseNumber * 28;
    spawnFinnProjectile(x, y, dx / length * speed * 100 / rect.width, dy / length * speed * 100 / rect.height);
  };

  const spawnFinnBurst = () => {
    const rect = finnBossBox?.getBoundingClientRect();
    if (!rect) return;
    const count = finnBossPhaseNumber === 3 ? 12 : 9;
    for (let index = 0; index < count; index += 1) {
      const angle = Math.PI * 2 * index / count;
      const speed = 150 + finnBossPhaseNumber * 24;
      spawnFinnProjectile(50, 40, Math.cos(angle) * speed * 100 / rect.width, Math.sin(angle) * speed * 100 / rect.height, 'shard');
    }
  };

  const spawnFinnCross = () => {
    const rect = finnBossBox?.getBoundingClientRect();
    if (!rect) return;
    const speed = 220 + finnBossPhaseNumber * 38;
    const directions = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.72, 0.72], [-0.72, 0.72], [0.72, -0.72], [-0.72, -0.72]];
    directions.forEach(([x, y]) => {
      const length = Math.hypot(x, y);
      spawnFinnProjectile(50, 42, x / length * speed * 100 / rect.width, y / length * speed * 100 / rect.height, 'cross');
    });
  };

  const spawnFinnSpiral = () => {
    const rect = finnBossBox?.getBoundingClientRect();
    if (!rect) return;
    const count = 10;
    const rotation = (finnBossCycle % 8) * Math.PI / 8;
    const speed = 190 + finnBossPhaseNumber * 36;
    for (let index = 0; index < count; index += 1) {
      const angle = rotation + Math.PI * 2 * index / count;
      spawnFinnProjectile(
        50,
        42,
        Math.cos(angle) * speed * 100 / rect.width,
        Math.sin(angle) * speed * 100 / rect.height,
        'spiral'
      );
    }
  };

  const spawnFinnSweep = () => {
    const leftToRight = finnBossCycle % 2 === 0;
    const y = 18 + Math.random() * 64;
    const speed = (leftToRight ? 1 : -1) * (170 + finnBossPhaseNumber * 28);
    const rect = finnBossBox?.getBoundingClientRect();
    if (!rect) return;
    spawnFinnProjectile(leftToRight ? 0 : 100, y, speed * 100 / rect.width, 0, 'sweep');
  };

  const beginFinnBossCycle = () => {
    finnAttackCooldown = false;
    finnBossCycle += 1;
    const phasePatterns = {
      1: ['aimed', 'sweep', 'burst'],
      2: ['cross', 'sweep', 'cross'],
      3: ['spiral', 'cross', 'burst', 'spiral']
    };
    const patternNames = {
      aimed: 'RIFT BOLTS',
      sweep: 'RIFT SWEEP',
      burst: 'FRACTURE BURST',
      cross: 'CROSSRIFT VOLLEY',
      spiral: 'SPIRAL COLLAPSE'
    };
    const middleDialogue = {
      1: ['You cannot hide from the Rift.', 'The gateway bends to my will.', 'You are only delaying the inevitable.'],
      2: ['The Third Realm is calling, and you will never reach it.', 'The Rift learns from every step you take.', 'I will break your resolve before the next gate.'],
      3: ['The Third Realm is mine to guard. You will never reach it!', 'No path remains. The Rift has chosen your end.', 'This is the final warning before the Third Realm disappears from your sight.']
    };
    const patterns = phasePatterns[finnBossPhaseNumber];
    finnBossPattern = patterns[(finnBossCycle - 1) % patterns.length];
    const patternName = patternNames[finnBossPattern];
    const dialogue = middleDialogue[finnBossPhaseNumber][(finnBossCycle - 1) % middleDialogue[finnBossPhaseNumber].length];
    finnBossStunHits = 0;
    const tuning = getFinnBossTuning();
    setFinnBossState('telegraph', tuning.telegraphDuration, `Corrupted Lord Finn: ${dialogue} ${patternName}!`, `PHASE ${['I', 'II', 'III'][finnBossPhaseNumber - 1]} · ${patternName}`);
  };

  const attackFinnBoss = () => {
    if (!finnBossActive || finnBossState !== 'stunned' || finnAttackCooldown) return;
    const inRange = Math.abs(finnPlayerX - 50) <= 23 && finnPlayerY <= 34;
    if (!inRange) {
      if (finnBossDialogue) finnBossDialogue.textContent = 'Get closer while Finn is stunned to land a hit!';
      return;
    }
    finnAttackCooldown = true;
    finnBossHp = Math.max(0, finnBossHp - 30);
    updateFinnBossHud();
    finnBossStunHits += 1;
    if (finnBossDialogue) finnBossDialogue.textContent = finnBossHp > 0
      ? `Direct hit ${finnBossStunHits}/2! Corrupted Lord Finn has ${finnBossHp} HP remaining.`
      : 'Corrupted Lord Finn: The Rift is opening...';
    if (finnBossHp <= 0) {
      void finishFinnBoss(true);
      return;
    }
    if (finnBossStunHits >= 2) {
      finnAttackCooldown = false;
      beginFinnBossCycle();
      return;
    }
    setTimeout(() => {
      finnAttackCooldown = false;
      updateFinnBossAttackAvailability();
    }, 380);
  };

  const updateFinnBoss = timestamp => {
    if (!finnBossActive || !finnBossBox) return;
    const delta = Math.min(0.05, Math.max(0, (timestamp - (finnBossLastFrame || timestamp)) / 1000));
    finnBossLastFrame = timestamp;
    const horizontal = Number(finnBossKeys.has('d') || finnBossKeys.has('arrowright')) - Number(finnBossKeys.has('a') || finnBossKeys.has('arrowleft'));
    const vertical = Number(finnBossKeys.has('s') || finnBossKeys.has('arrowdown')) - Number(finnBossKeys.has('w') || finnBossKeys.has('arrowup'));
    const directionLength = Math.hypot(horizontal, vertical) || 1;
    const moveSpeed = 66 * delta / directionLength;
    finnPlayerX = Math.max(5, Math.min(95, finnPlayerX + horizontal * moveSpeed));
    finnPlayerY = Math.max(7, Math.min(93, finnPlayerY + vertical * moveSpeed));
    if (finnBossPlayer) {
      finnBossPlayer.style.left = `${finnPlayerX}%`;
      finnBossPlayer.style.top = `${finnPlayerY}%`;
      finnBossPlayer.classList.toggle('hurt', performance.now() < finnBossInvulnerableUntil);
    }

    finnBossStateTime -= delta;
    if (finnBossState === 'intro' && finnBossStateTime <= 0) beginFinnBossCycle();
    else if (finnBossState === 'telegraph' && finnBossStateTime <= 0) {
      finnBossPatternTime = 0;
      const tuning = getFinnBossTuning();
      setFinnBossState('attacking', tuning.attackDuration, 'Dodge the Rift attacks, then attack while Finn is stunned.', `PHASE ${['I', 'II', 'III'][finnBossPhaseNumber - 1]} · ATTACKING`);
    } else if (finnBossState === 'attacking') {
      finnBossPatternTime += delta;
      const tuning = getFinnBossTuning();
      const basePatternInterval = finnBossPattern === 'aimed' ? 0.62 : finnBossPattern === 'sweep' ? 0.48 : finnBossPattern === 'cross' ? 1.45 : finnBossPattern === 'spiral' ? 1.3 : 1.25;
      const patternInterval = basePatternInterval * tuning.projectileRate;
      if (finnBossPatternTime >= patternInterval) {
        finnBossPatternTime = 0;
        if (finnBossPattern === 'aimed') spawnAimedFinnProjectile();
        else if (finnBossPattern === 'sweep') spawnFinnSweep();
        else if (finnBossPattern === 'cross') spawnFinnCross();
        else if (finnBossPattern === 'spiral') spawnFinnSpiral();
        else spawnFinnBurst();
      }
      if (finnBossStateTime <= 0) {
        finnBossStunHits = 0;
        setFinnBossState('stunned', 3, 'Finn is stunned for 3 seconds! Move close and land up to two hits with ATTACK or Space.', 'STUNNED · 2 HITS / 3 SECONDS');
      }
    } else if (finnBossState === 'stunned' && finnBossStateTime <= 0) beginFinnBossCycle();

    const box = finnBossBox.getBoundingClientRect();
    finnBossProjectiles = finnBossProjectiles.filter(projectile => {
      projectile.x += projectile.vx * delta;
      projectile.y += projectile.vy * delta;
      projectile.element.style.left = `${projectile.x}%`;
      projectile.element.style.top = `${projectile.y}%`;
      const hitX = (projectile.x - finnPlayerX) * box.width / 100;
      const hitY = (projectile.y - finnPlayerY) * box.height / 100;
      if (performance.now() >= finnBossInvulnerableUntil && Math.hypot(hitX, hitY) < 20) {
        finnBossInvulnerableUntil = performance.now() + 720;
        finnPlayerHp = Math.max(0, finnPlayerHp - getFinnBossTuning().damage);
        updateFinnBossHud();
        if (finnPlayerHp <= 0) void finishFinnBoss(false);
        projectile.element.remove();
        return false;
      }
      if (projectile.x < -5 || projectile.x > 105 || projectile.y < -5 || projectile.y > 105) {
        projectile.element.remove();
        return false;
      }
      return true;
    });
    updateFinnBossAttackAvailability();
    finnBossFrame = requestAnimationFrame(updateFinnBoss);
  };

  const openFinnBoss = () => {
    if (!currentUser || !gameState.portalUnlocked) {
      showPopup(currentUser ? 'Unlock the Portal Gateway before challenging Corrupted Lord Finn.' : 'Log in and unlock the Portal Gateway before challenging Corrupted Lord Finn.', 'error');
      return;
    }
    closeFinnDialog();
    resetFinnBoss();
    finnBossOverlay?.classList.remove('hidden');
    document.body.classList.add('finn-dialog-open');
    finnBossIntroNext?.focus();
  };

  finnOpen?.addEventListener('click', openFinnBoss);
  document.getElementById('finn-challenge-button')?.addEventListener('click', openFinnBoss);
  finnBossIntroNext?.addEventListener('click', advanceFinnBossIntro);
  finnBossAttack?.addEventListener('click', attackFinnBoss);
  document.getElementById('finn-boss-key-attack')?.addEventListener('click', attackFinnBoss);
  finnBossRechallenge?.addEventListener('click', openFinnBoss);
  finnBossResultRetry?.addEventListener('click', openFinnBoss);
  finnBossResultClose?.addEventListener('click', () => {
    stopFinnBoss();
    finnBossOverlay?.classList.add('hidden');
    document.body.classList.remove('finn-dialog-open');
    finnOpen?.focus();
  });
  document.getElementById('finn-boss-close')?.addEventListener('click', () => {
    stopFinnBoss();
    finnBossOverlay?.classList.add('hidden');
    document.body.classList.remove('finn-dialog-open');
    finnOpen?.focus();
  });
  document.addEventListener('keydown', event => {
    if (!finnBossActive) return;
    const key = event.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    if (key === 'w' || key === 'a' || key === 's' || key === 'd' || key.startsWith('arrow')) finnBossKeys.add(key);
    if (key === ' ') attackFinnBoss();
  });
  document.addEventListener('keyup', event => finnBossKeys.delete(event.key.toLowerCase()));
  window.addEventListener('blur', () => finnBossKeys.clear());
  finnBossStage?.addEventListener('pointerdown', () => finnBossStage.focus());
  finnClose?.addEventListener('click', closeFinnDialog);
  finnWatchButton?.addEventListener('click', () => {
    const watching = finnWatchButton.getAttribute('aria-pressed') !== 'true';
    showFinnWatch(watching);
  });
  finnOverlay?.addEventListener('click', event => {
    if (event.target === finnOverlay) closeFinnDialog();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && finnOverlay && !finnOverlay.classList.contains('hidden')) closeFinnDialog();
  });
  let finnPointerFrame = 0;
  let finnPointerX = 0;
  let finnPointerY = 0;
  document.addEventListener('pointermove', event => {
    finnPointerX = event.clientX;
    finnPointerY = event.clientY;
    if (finnPointerFrame) return;
    finnPointerFrame = requestAnimationFrame(() => {
      finnPointerFrame = 0;
      finnOrbs.forEach(orb => {
        const bounds = orb.getBoundingClientRect();
        const deltaX = finnPointerX - (bounds.left + bounds.width / 2);
        const deltaY = finnPointerY - (bounds.top + bounds.height / 2);
        const distance = Math.hypot(deltaX, deltaY) || 1;
        const maxTravel = orb.classList.contains('finn-orb-large') ? 12 : 5;
        const scale = Math.min(1, maxTravel / distance);
        orb.style.setProperty('--finn-drift-x', `${deltaX * scale}px`);
        orb.style.setProperty('--finn-drift-y', `${deltaY * scale}px`);
      });
    });
  }, { passive: true });

  finnChoices?.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button === finnReset) {
      closeFinnDialog();
      return;
    }
    if (button === finnNextPage) {
      if (finnDialoguePage !== 0 || finnChoices.querySelector('[data-finn-question]')) return;
      finnDialoguePage = 1;
      const questionButtons = renderFinnQuestionPage();
      questionButtons[0]?.focus();
      return;
    }
    const key = button.dataset.finnQuestion;
    const reply = finnReplies[key];
    if (!reply || !finnChat || !portalContainer) return;
    appendFinnLine('You', button.textContent.trim(), true);
    button.remove();
    const remainingQuestions = [...finnChoices.querySelectorAll('[data-finn-question]')];
    remainingQuestions.forEach(question => { question.disabled = true; });
    finnReset.disabled = true;
    finnNextPage.disabled = true;
    const { line: replyLine, content: replyContent } = appendFinnLine('Lord Finn', 'Checking the portal signal · 3.0s');
    finnChat.scrollTop = finnChat.scrollHeight;
    const cooldownEndsAt = Date.now() + 3000;
    const countdown = setInterval(() => {
      const remainingMs = Math.max(0, cooldownEndsAt - Date.now());
      replyContent.textContent = ` Checking the portal signal · ${(remainingMs / 1000).toFixed(1)}s`;
      finnChat.scrollTop = finnChat.scrollHeight;
      if (remainingMs > 0) return;
      clearInterval(countdown);
      typeFinnReply(replyLine, reply).then(() => {
        remainingQuestions.forEach(question => { question.disabled = false; });
        finnReset.disabled = false;
        if (!remainingQuestions.length) {
          const ending = finnDialoguePage === 0
            ? 'There is more. Turn the page; the next readings are clearer.'
            : 'That is all I know. The signal is real, but its destination remains hidden.';
          const { line: endingLine } = appendFinnLine('Lord Finn', '');
          typeFinnReply(endingLine, ending).then(() => {
            if (finnDialoguePage === 0) finnNextPage.classList.remove('hidden');
            else finnReset.classList.add('visible');
            finnChat.scrollTop = finnChat.scrollHeight;
          });
        }
        finnNextPage.disabled = false;
        finnChat.scrollTop = finnChat.scrollHeight;
        portalContainer.classList.remove('finn-speaking');
        void portalContainer.offsetWidth;
        portalContainer.classList.add('finn-speaking');
        clearTimeout(portalContainer.finnAnimationTimer);
        portalContainer.finnAnimationTimer = setTimeout(() => portalContainer.classList.remove('finn-speaking'), 1200);
      });
    }, 100);
  });

  document.querySelectorAll('[data-inbox-folder]').forEach(button => {
    button.addEventListener('click', () => loadInbox(button.dataset.inboxFolder));
  });
  document.getElementById('open-inbox-btn')?.addEventListener('click', openInboxPanel);
  document.getElementById('open-recap-btn')?.addEventListener('click', openPlayerRecap);
  document.getElementById('close-recap-btn')?.addEventListener('click', closePlayerRecap);
  document.getElementById('player-recap-overlay')?.addEventListener('click', event => {
    if (event.target === event.currentTarget) closePlayerRecap();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closePlayerRecap();
  });
  const inboxGiftType = document.getElementById('inbox-gift-type');
  inboxGiftType?.addEventListener('change', () => renderInboxGiftOptions(inboxGiftType.value));
  renderInboxGiftOptions(inboxGiftType?.value || 'none');
  document.getElementById('inbox-compose-form')?.addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = document.getElementById('inbox-send-button');
    const formData = new FormData(form);
    const giftType = String(formData.get('giftType') || 'none');
    setLoading(button, true, 'Sending...');
    const response = await handleAPI('/api/inbox', {
      method: 'POST',
      body: {
        recipient: formData.get('recipient'),
        message: formData.get('message'),
        giftType,
        giftKey: formData.get('giftKey'),
        giftAmount: giftType === 'none' ? 0 : Number(formData.get('giftAmount'))
      }
    });
    if (response.success) {
      currentUser = response.user || currentUser;
      if (currentUser) updateUI(currentUser);
      form.reset();
      renderInboxGiftOptions('none');
      showPopup(`Message sent to ${response.message.recipient}.`);
      await loadInbox('sent');
    } else {
      showPopup(response.error || 'Unable to send your message.', 'error');
    }
    setLoading(button, false);
  });

  function activateDefaultTabs() {
    const firstTab = document.querySelector('.content-tab');
    if (firstTab) {
      document.querySelectorAll('.content-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(p => {
        p.classList.remove('active');
        p.classList.add('hidden');
      });
      firstTab.classList.add('active');
      const tabPane = document.getElementById(firstTab.dataset.tab + '-tab');
      if (tabPane) {
        tabPane.classList.remove('hidden');
        tabPane.classList.add('active');
      }
    }
  }

  document.querySelectorAll('.content-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.content-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(p => {
        p.classList.remove('active');
        p.classList.add('hidden');
      });
      tab.classList.add('active');
      const tabPane = document.getElementById(tab.dataset.tab + '-tab');
      if (tabPane) {
        tabPane.classList.remove('hidden');
        tabPane.classList.add('active');
      }
      syncCurrentActivity();
    });
  });

  activateDefaultTabs();

  document.querySelectorAll('.inv-subtab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.inv-subtab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.inventory-subtab-content').forEach(c => c.classList.add('hidden'));
      tab.classList.add('active');
      const content = document.getElementById('inv-' + tab.dataset.inv);
      if (content) content.classList.remove('hidden');
    });
  });
  
  // Load session if already logged in
  loadSession();
  
  // Admin panel controls
  document.getElementById('admin-btn')?.addEventListener('click', () => {
    if (currentUser && (currentUser.is_admin || (currentUser.titles || []).includes('admin'))) {
      const panel = document.getElementById('admin-panel');
      setAdminPanelMinimized(false);
      const isMini = !currentUser.is_admin;
      panel?.classList.toggle('mini-admin', isMini);
      const heading = panel?.querySelector('.admin-header h1');
      if (heading) heading.textContent = isMini ? 'Admin Panel' : 'Owner Panel';
      document.getElementById('refresh-admin-users')?.classList.toggle('hidden', isMini);
      showAdminPanelWelcome(currentUser);
      showPage('admin-panel');
      animateAdminPanelTransition(panel, 'is-connecting', 820);
      if (currentUser.is_admin) {
        loadAdminUsers();
        loadShutdownState();
      }
      if (currentUser.is_admin || (currentUser.titles || []).includes('admin')) {
        loadAdminAudit();
        loadAdminInboxLog();
        loadAdminRulesAgreements();
      }
      loadAdminHeadline();
      clearInterval(miniAdminRefreshTimer);
      if (isMini) {
        loadMiniAdminOverview();
        miniAdminRefreshTimer = setInterval(loadMiniAdminOverview, 10000);
      }
    } else {
      showPopup('Admin access denied', 'error');
    }
  });
  document.getElementById('back-to-game')?.addEventListener('click', () => {
    const panel = document.getElementById('admin-panel');
    if (panel?.classList.contains('is-disconnecting')) return;
    setAdminPanelMinimized(false);
    if (miniAdminRefreshTimer) clearInterval(miniAdminRefreshTimer);
    animateAdminPanelTransition(panel, 'is-disconnecting', 460, () => {
      panel?.classList.remove('mini-admin');
      showPage('game');
    });
  });
  document.getElementById('rules-btn')?.addEventListener('click', () => showRulesDialog());
  document.getElementById('rules-close-btn')?.addEventListener('click', () => {
    const dialog = document.getElementById('rules-dialog');
    if (dialog && dialog.dataset.required !== 'true') dialog.close();
  });
  document.getElementById('rules-dialog')?.addEventListener('cancel', event => {
    if (event.currentTarget.dataset.required === 'true') event.preventDefault();
  });
  document.getElementById('rules-accept-btn')?.addEventListener('click', async () => {
    const dialog = document.getElementById('rules-dialog');
    const button = document.getElementById('rules-accept-btn');
    const status = document.getElementById('rules-dialog-status');
    if (!dialog || !button) return;
    if (dialog.dataset.required !== 'true') {
      dialog.close();
      return;
    }
    button.disabled = true;
    if (status) status.textContent = 'Saving your agreement...';
    const response = await handleAPI('/api/rules-agreement', { method: 'POST', body: {} });
    if (!response.success || !response.user?.rules_agreed_at) {
      if (status) status.textContent = response.error || 'Unable to save your agreement. Please try again.';
      button.disabled = false;
      return;
    }
    currentUser.rules_agreed_at = response.user.rules_agreed_at;
    dialog.dataset.required = 'false';
    dialog.close();
    showPopup('Thanks for understanding. You may now play.');
    window.refreshMultiplayerSession?.();
    window.loadChatFallback?.();
    window.refreshInboxBadge?.();
    button.disabled = false;
  });
  document.getElementById('refresh-admin-users')?.addEventListener('click', () => {
    loadAdminUsers();
    loadAdminAudit();
    loadAdminInboxLog();
    loadAdminRulesAgreements();
  });
  document.getElementById('refresh-inbox-log')?.addEventListener('click', loadAdminInboxLog);
  document.getElementById('refresh-rules-agreements')?.addEventListener('click', loadAdminRulesAgreements);
  document.getElementById('minimize-admin-panel')?.addEventListener('click', () => {
    setAdminPanelMinimized(!document.getElementById('admin-panel')?.classList.contains('is-minimized'));
  });
  setupAdminTools();
  document.getElementById('shutdown-toggle')?.addEventListener('click', async () => {
    const active = document.getElementById('shutdown-toggle').textContent === 'Begin shutdown';
    if (active && !confirm('Put the game into maintenance mode for every player?')) return;
    const response = await handleAPI('/api/admin/shutdown', { method: 'POST', body: { active } });
    if (!response.success) {
      showPopup(response.error || 'Unable to change service mode.', 'error');
      return;
    }
    loadShutdownState();
    showPopup(active ? 'Maintenance mode enabled.' : 'Game services resumed.');
  });
  document.getElementById('owner-password-form')?.addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const response = await handleAPI('/api/admin/change-password', {
      method: 'POST',
      body: { currentPassword: fields.get('currentPassword'), newPassword: fields.get('newPassword') }
    });
    const status = document.getElementById('owner-password-status');
    if (!response.success) {
      if (status) status.textContent = response.error || 'Unable to change password.';
      return;
    }
    form.reset();
    if (status) status.textContent = 'Password changed.';
  });
  document.getElementById('update-shutdown-btn')?.addEventListener('click', async () => {
    if (!confirm('Notify every player that the update is ready and require a refresh?')) return;
    const response = await handleAPI('/api/admin/update-shutdown', { method: 'POST' });
    if (!response.success) showPopup(response.error || 'Unable to start update shutdown.', 'error');
  });
  document.querySelectorAll('#admin-headline-form, #mini-headline-form').forEach(form => {
    form.addEventListener('input', () => {
      updateHeadlineFormPreview(form);
      const speedValue = form.querySelector('#admin-headline-speed-value, [data-headline-speed-value]');
      const speedInput = form.querySelector('[name="speed"]');
      if (speedValue && speedInput) speedValue.textContent = `${speedInput.value} seconds`;
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      await saveAdminHeadlineForm(form);
    });
  });

  Object.entries(LIVE_EVENT_PRESENTATION).forEach(([eventName, presentation]) => {
    document.getElementById(presentation.startId)?.addEventListener('click', () => triggerAdminEvent(eventName));
    document.getElementById(presentation.stopId)?.addEventListener('click', () => triggerAdminEvent(eventName, 'stop'));
  });
  
  document.getElementById('broadcast-form')?.addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const messageInput = form.querySelector('#broadcast-message');
    const status = document.getElementById('broadcast-status');
    const submitButton = form.querySelector('button[type="submit"]');
    const message = messageInput?.value.trim();
    if (!message) {
      if (status) status.textContent = 'Enter a message before sending.';
      messageInput?.focus();
      return;
    }

    if (submitButton) submitButton.disabled = true;
    if (status) status.textContent = 'Sending broadcast...';
    const response = await handleAPI('/api/broadcast', { method: 'POST', body: { message } });
    if (response.success) {
      form.reset();
      if (status) status.textContent = 'Broadcast sent to everyone.';
      showPopup('📢 Message broadcast to all players!', '#FFD700');
    } else {
      if (status) status.textContent = response.error || 'Broadcast failed.';
      showPopup(response.error || 'Broadcast failed.', 'error');
    }
    if (submitButton) submitButton.disabled = false;
  });
  
  // Clear chat button
  document.getElementById('clear-chat-btn')?.addEventListener('click', () => {
    if (confirm('Clear all chat messages? This cannot be undone.')) {
      requestClearChat();
      showPopup('💬 Chat cleared by admin', '#0ea5e9');
    }
  });
  
  // Clear chat
  document.getElementById('clear-chat')?.addEventListener('click', requestClearChat);
  
  // Announcement form
  document.getElementById('announcement-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('announcement-title').value.trim();
    const content = document.getElementById('announcement-content').value;
    if (!title || !content) return;
  
    try {
      const response = await handleAPI('/api/admin/announcement', {
        method: 'POST',
        body: { title, content }
      });
      if (response.success) {
        showPopup('Announcement sent!', 'success');
        e.target.reset();
      } else {
        showPopup(response.error || 'Failed to send announcement', 'error');
      }
    } catch (err) {
      showPopup('Failed to send announcement', 'error');
    }
  });

  const shopGuide = document.getElementById('rotating-shop-guide');
  document.getElementById('shop-info-button')?.addEventListener('click', () => {
    renderShopGuide();
    shopGuide?.showModal();
  });
  document.getElementById('close-rotating-shop-guide')?.addEventListener('click', () => shopGuide?.close());
  shopGuide?.addEventListener('click', event => {
    if (event.target === shopGuide) shopGuide.close();
  });
  
  // Game loops
  setInterval(updatePotionDisplay, 1000);
  setInterval(updateShopTimer, 1000);
  setInterval(() => {
    if (!document.getElementById('realm-selector')?.classList.contains('hidden')) renderRealmSelector();
  }, 1000);
});
