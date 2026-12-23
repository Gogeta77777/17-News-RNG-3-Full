/*
  17 News RNG 3 - The Next Generation
  - Modern multiplayer RNG game
  - Enhanced security and performance
  - New features and mechanics
  - Community-driven development
*/

require('dotenv').config();
const express = require('express');
const fs = require('fs/promises');
const http = require('http');
const { Server } = require('socket.io');
const session = require('express-session');
const MemoryStore = require('memorystore')(session);
const path = require('path');
const os = require('os');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const crypto = require('crypto');
const { Pool } = require('pg');

const app = express();
const server = http.createServer(app);
const SERVER_VERSION = process.env.RENDER_GIT_COMMIT
  || process.env.VERCEL_GIT_COMMIT_SHA
  || process.env.BUILD_ID
  || crypto.randomUUID();
const io = new Server(server, {
  cors: {
    origin: process.env.NODE_ENV === 'production' ? false : '*',
    methods: ['GET', 'POST'],
    credentials: true
  },
  transports: ['polling', 'websocket'],
  pingTimeout: 20000,
  pingInterval: 10000,
  maxHttpBufferSize: 1e6,
  serveClient: true,
  allowEIO3: true
});

app.set('trust proxy', 1);

// Database Setup
let pool;
const IS_VERCEL = process.env.VERCEL === '1';
const IS_RENDER = process.env.RENDER === 'true';
const IS_PRODUCTION = process.env.NODE_ENV === 'production' || IS_RENDER || IS_VERCEL;
// Neon/Postgres connection string: prefer NEON_DATABASE_URL or DATABASE_URL as a fallback
const DATABASE_URL = process.env.NEON_DATABASE_URL || process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.PG_CONNECTION_STRING;
const USE_POSTGRES = Boolean(DATABASE_URL);

if (USE_POSTGRES) {
  try {
    pool = new Pool({
      connectionString: DATABASE_URL,
      max: 10,
      connectionTimeoutMillis: 10000,
      idleTimeoutMillis: 30000,
      keepAlive: true,
      ssl: (IS_PRODUCTION || /sslmode=require|\.neon\.tech/i.test(DATABASE_URL) || process.env.PGSSLMODE === 'require')
        ? { rejectUnauthorized: false }
        : false
    });
    pool.on('error', error => console.error('Neon PostgreSQL pool error:', error.message || error));
    console.log('✅ PostgreSQL/Neon initialized for RNG 3');
  } catch (error) {
    console.error('⚠️ PostgreSQL pool initialization failed:', error.message || error);
    pool = null;
  }
}

const inMemoryStore = {
  users: {},
  chatMessages: [],
  adminChatMessages: [],
  inboxMessages: [],
  adminAudit: []
};
const riftLobbyPlayers = new Map();
const riftParties = new Map();
const riftPartyByUsername = new Map();
const riftBossBattles = new Map();
const riftEconomyInFlight = new Set();
const riftChatMessages = [];
let nextRiftPartyId = 1;
let nextRiftBattleId = 1;
const RIFT_RAID_INTERVAL_MS = 60 * 60 * 1000;
const RIFT_RAID_DURATION_MS = 10 * 60 * 1000;
const RIFT_RAID_SURVIVAL_HEALTH_RATIO = 0.5;
let nextRiftRaidAt = (Math.floor(Date.now() / RIFT_RAID_INTERVAL_MS) + 1) * RIFT_RAID_INTERVAL_MS;
let riftRaid = null;
const playtimeLastTick = new Map();
const playtimeWritesInFlight = new Set();
const inboxClaimsInFlight = new Set();
const giantPresentOpensInFlight = new Set();
const INBOX_ITEM_GIFTS = new Set(['fragments', 'clovers', 'essence', 'light_essence', 'finn_energy', 'molten_rock', 'ancient_ore', 'event_controller', 'old_potato_sticker', 'empty_vial', 'treasure_chest', 'x_ticket', 'giant_present']);
const CHRISTMAS_PRESENT_OPENS_AT = Date.UTC(2026, 11, 25);
const updateNinePresentGrantsInFlight = new Set();
const PROFILE_AVATARS = ['🙂', '😎', '🦊', '🐼', '🐸', '🐱', '🐧', '🦉', '🐲', '⭐', '🎓', '🎄'];
const PROFILE_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const CHAT_IMAGE_TYPES = new Set([...PROFILE_IMAGE_TYPES, 'image/gif']);
const PROFILE_AVATAR_MAX_BYTES = 24 * 1024;
const CHAT_ATTACHMENT_MAX_BYTES = 480 * 1024;

const RIFT_BOSSES = {
  'corrupted-lord-finn-full-power': {
    name: 'Corrupted Lord Finn (Full Power)',
    avatar: '👿',
    color: '#fb7185',
    maxHp: 750,
    shards: 8,
    xp: 120,
    telegraphMs: [2400, 2100, 1800],
    attackMs: [5000, 5600, 6200],
    attackPeriodMs: [1500, 1300, 1100],
    stunMs: 4500,
    patterns: [['RIFT BOLTS', 'RIFT SWEEP', 'FRACTURE BURST'], ['CROSSRIFT VOLLEY', 'RIFT SWEEP'], ['SPIRAL COLLAPSE', 'CROSSRIFT VOLLEY', 'FRACTURE BURST']]
  },
  'rift-angel': {
    name: 'Rift Angel',
    avatar: '👼',
    color: '#c4b5fd',
    maxHp: 1250,
    shards: 14,
    xp: 240,
    telegraphMs: [2200, 1900, 1600],
    attackMs: [5200, 5900, 6600],
    attackPeriodMs: [1400, 1200, 1000],
    stunMs: 4500,
    patterns: [['HALO NOVA', 'RIFT RAIN', 'LIGHT SPEARS'], ['HALO NOVA', 'LIGHT SPEARS', 'VOID RAIN'], ['CELESTIAL SPIRAL', 'VOID RAIN', 'LIGHT SPEARS']]
  },
  'rift-warden': {
    name: 'The Rift Warden',
    avatar: '🛡️',
    color: '#60a5fa',
    maxHp: 900,
    shards: 10,
    xp: 160,
    telegraphMs: [2400, 2100, 1800],
    attackMs: [5000, 5400, 5900],
    attackPeriodMs: [1500, 1350, 1200],
    stunMs: 4400,
    patterns: [['RIFT BOLTS', 'WARDEN WALL'], ['WARDEN WALL', 'FRACTURE BURST'], ['WARDEN WALL', 'RIFT SWEEP']]
  },
  'void-stag': {
    name: 'Void Stag',
    avatar: '🦌',
    color: '#34d399',
    maxHp: 1050,
    shards: 12,
    xp: 190,
    telegraphMs: [2300, 2000, 1700],
    attackMs: [5000, 5400, 6000],
    attackPeriodMs: [1450, 1250, 1100],
    stunMs: 4300,
    patterns: [['CROSSRIFT VOLLEY', 'STAG CHARGE'], ['STAG CHARGE', 'RIFT RAIN'], ['STAG CHARGE', 'FRACTURE BURST']]
  },
  'prism-colossus': {
    name: 'Prism Colossus',
    avatar: '💎',
    color: '#f472b6',
    maxHp: 1400,
    shards: 16,
    xp: 240,
    telegraphMs: [2200, 1900, 1600],
    attackMs: [5200, 5700, 6200],
    attackPeriodMs: [1400, 1200, 1000],
    stunMs: 4200,
    patterns: [['HALO NOVA', 'PRISM LATTICE'], ['PRISM LATTICE', 'LIGHT SPEARS'], ['PRISM LATTICE', 'FRACTURE BURST']]
  },
  'ember-drake': {
    name: 'Ember Drake',
    avatar: '🐉',
    color: '#fb923c',
    maxHp: 1550,
    shards: 18,
    xp: 280,
    telegraphMs: [2100, 1800, 1500],
    attackMs: [5300, 5800, 6400],
    attackPeriodMs: [1350, 1150, 950],
    stunMs: 4100,
    patterns: [['RIFT SWEEP', 'EMBER BURST'], ['EMBER BURST', 'RIFT RAIN'], ['EMBER BURST', 'CROSSRIFT VOLLEY']]
  },
  'clockwork-oracle': {
    name: 'Clockwork Oracle',
    avatar: '⏳',
    color: '#fbbf24',
    maxHp: 1800,
    shards: 22,
    xp: 340,
    telegraphMs: [2000, 1700, 1400],
    attackMs: [5400, 6000, 6600],
    attackPeriodMs: [1300, 1100, 900],
    stunMs: 4000,
    patterns: [['CHRONO RINGS', 'CROSSRIFT VOLLEY'], ['CHRONO RINGS', 'RIFT RAIN'], ['CHRONO RINGS', 'FRACTURE BURST']]
  },
  'glass-seraph': {
    name: 'Glass Seraph',
    avatar: '🪽',
    color: '#67e8f9',
    maxHp: 2100,
    shards: 24,
    xp: 380,
    telegraphMs: [2100, 1800, 1500],
    attackMs: [5400, 5900, 6400],
    attackPeriodMs: [1350, 1150, 950],
    stunMs: 3900,
    patterns: [['SHARD RAIN', 'LIGHT SPEARS'], ['SHARD RAIN', 'PRISM LATTICE'], ['SHARD RAIN', 'CELESTIAL SPIRAL']]
  },
  'hollow-leviathan': {
    name: 'Hollow Leviathan',
    avatar: '🐋',
    color: '#38bdf8',
    maxHp: 2400,
    shards: 28,
    xp: 440,
    telegraphMs: [2100, 1800, 1500],
    attackMs: [5500, 6000, 6500],
    attackPeriodMs: [1300, 1100, 900],
    stunMs: 3800,
    patterns: [['TIDAL ARC', 'RIFT RAIN'], ['TIDAL ARC', 'VOID CROSSES'], ['TIDAL ARC', 'SPIRAL COLLAPSE']]
  },
  'thorn-matriarch': {
    name: 'Thorn Matriarch',
    avatar: '🌿',
    color: '#4ade80',
    maxHp: 2600,
    shards: 30,
    xp: 480,
    telegraphMs: [2000, 1750, 1450],
    attackMs: [5600, 6100, 6600],
    attackPeriodMs: [1300, 1080, 900],
    stunMs: 3700,
    patterns: [['MIRROR MINEFIELD', 'WARDEN WALL'], ['MIRROR MINEFIELD', 'STAG CHARGE'], ['MIRROR MINEFIELD', 'FRACTURE BURST']]
  },
  'storm-revenant': {
    name: 'Storm Revenant',
    avatar: '🌩️',
    color: '#818cf8',
    maxHp: 2850,
    shards: 34,
    xp: 520,
    telegraphMs: [1950, 1700, 1400],
    attackMs: [5700, 6200, 6700],
    attackPeriodMs: [1250, 1050, 850],
    stunMs: 3600,
    patterns: [['COMET LANE', 'CROSSRIFT VOLLEY'], ['COMET LANE', 'HALO NOVA'], ['COMET LANE', 'VOID CROSSES']]
  },
  'ashen-knight': {
    name: 'Ashen Knight',
    avatar: '⚔️',
    color: '#f97316',
    maxHp: 3150,
    shards: 38,
    xp: 580,
    telegraphMs: [1900, 1650, 1350],
    attackMs: [5800, 6300, 6800],
    attackPeriodMs: [1220, 1020, 820],
    stunMs: 3500,
    patterns: [['PHANTOM SWEEP', 'EMBER BURST'], ['PHANTOM SWEEP', 'RIFT SWEEP'], ['PHANTOM SWEEP', 'CHRONO RINGS']]
  },
  'moon-eater': {
    name: 'Moon Eater',
    avatar: '🌑',
    color: '#c084fc',
    maxHp: 3500,
    shards: 42,
    xp: 640,
    telegraphMs: [1850, 1600, 1300],
    attackMs: [5900, 6400, 6900],
    attackPeriodMs: [1200, 1000, 800],
    stunMs: 3400,
    patterns: [['ORBITAL PULSES', 'VOID RAIN'], ['ORBITAL PULSES', 'SPIRAL COLLAPSE'], ['ORBITAL PULSES', 'HALO NOVA']]
  },
  'mirror-witch': {
    name: 'Mirror Witch',
    avatar: '🪞',
    color: '#f0abfc',
    maxHp: 3900,
    shards: 48,
    xp: 720,
    telegraphMs: [1800, 1550, 1250],
    attackMs: [6000, 6500, 7000],
    attackPeriodMs: [1180, 980, 780],
    stunMs: 3300,
    patterns: [['MIRROR MINEFIELD', 'LIGHT SPEARS'], ['MIRROR MINEFIELD', 'PRISM LATTICE'], ['MIRROR MINEFIELD', 'CELESTIAL SPIRAL']]
  },
  'rift-hydra': {
    name: 'Rift Hydra',
    avatar: '🐲',
    color: '#f43f5e',
    maxHp: 4500,
    shards: 55,
    xp: 820,
    telegraphMs: [1750, 1500, 1200],
    attackMs: [6100, 6600, 7100],
    attackPeriodMs: [1150, 950, 750],
    stunMs: 3200,
    patterns: [['NOVA RING', 'CROSSRIFT VOLLEY'], ['NOVA RING', 'EMBER BURST'], ['NOVA RING', 'CHRONO RINGS']]
  },
  'hourly-raid-titan': {
    name: 'The Riftbound Titan · Hourly Raid',
    avatar: '🗿',
    color: '#fbbf24',
    maxHp: 100000,
    raidOnly: true,
    shards: 75,
    xp: 1200,
    telegraphMs: [2200, 1900, 1600],
    attackMs: [6000, 6500, 7000],
    attackPeriodMs: [1350, 1150, 950],
    stunMs: 4200,
    patterns: [['TIDAL ARC', 'SHARD RAIN'], ['COMET LANE', 'VOID CROSSES'], ['NOVA RING', 'ORBITAL PULSES']]
  }
};

const RIFT_LEVEL_SCALED_BOSSES = new Set(['moon-eater', 'mirror-witch', 'rift-hydra']);

const RIFT_QUESTS = [
  { id: 'moth-signal', npc: 'quest-keeper', title: 'The Lost Signal', description: 'Defeat any Rift boss to recover the signal crystal.', bossKey: null, shards: 5, xp: 90 },
  { id: 'warden-seal', npc: 'quest-keeper', title: 'A Warden’s Seal', description: 'Defeat The Rift Warden and bring back its seal.', bossKey: 'rift-warden', shards: 9, xp: 150 },
  { id: 'oracle-chime', npc: 'rift-scout', title: 'The Last Chime', description: 'Defeat the Clockwork Oracle to quiet the broken clock.', bossKey: 'clockwork-oracle', shards: 14, xp: 260 }
];

function getValidatedInlineImage(data, allowedTypes, maxBytes) {
  const match = /^data:(image\/(?:jpeg|png|gif|webp));base64,([a-z0-9+/]+={0,2})$/i.exec(String(data || ''));
  if (!match) return null;
  const type = match[1].toLowerCase();
  const encoded = match[2];
  if (!allowedTypes.has(type)) return null;
  const bytes = Buffer.from(encoded, 'base64');
  if (!bytes.length || bytes.length > maxBytes || bytes.toString('base64') !== encoded) return null;
  const validSignature = type === 'image/jpeg'
    ? bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
    : type === 'image/png'
      ? bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
      : type === 'image/gif'
        ? bytes.length >= 6 && ['GIF87a', 'GIF89a'].includes(bytes.toString('ascii', 0, 6))
        : bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
  return validSignature ? { type, bytes } : null;
}

function getPublicProfile(user) {
  const items = normalizeRecord(user?.items);
  const profile = normalizeRecord(items.profile);
  const avatar = PROFILE_AVATARS.includes(profile.avatar) || getValidatedInlineImage(profile.avatar, PROFILE_IMAGE_TYPES, PROFILE_AVATAR_MAX_BYTES)
    ? profile.avatar
    : '🙂';
  return { avatar };
}

function getRiftProfile(user) {
  const items = normalizeRecord(user?.items);
  const xp = Math.max(0, Math.floor(Number(items.rift_xp) || 0));
  const level = Math.floor(Math.sqrt(xp / 150)) + 1;
  const stats = normalizeRecord(items.rift_stats);
  const damage = Math.min(99, Math.max(0, Math.floor(Number(stats.damage) || 0)));
  const speed = Math.min(99, Math.max(0, Math.floor(Number(stats.speed) || 0)));
  const luck = Math.min(99, Math.max(0, Math.floor(Number(stats.luck) || 0)));
  const rawBuff = normalizeRecord(items.rift_buff);
  const weapons = [...new Set([...(Array.isArray(items.rift_weapons) ? items.rift_weapons : []), items.rift_weapon])]
    .filter(key => Object.hasOwn(RIFT_SHOP_ITEMS, key) && RIFT_SHOP_ITEMS[key].type === 'weapon');
  const abilities = [...new Set([...(Array.isArray(items.rift_abilities) ? items.rift_abilities : []), items.rift_ability])]
    .filter(key => Object.hasOwn(RIFT_SHOP_ITEMS, key) && RIFT_SHOP_ITEMS[key].type === 'ability');
  const buff = Number(rawBuff.endsAt) > Date.now()
    ? {
      ...rawBuff,
      speedMultiplier: Math.min(99, Math.max(1, Number(rawBuff.speedMultiplier) || 1)),
      luckMultiplier: Math.min(99, Math.max(1, Number(rawBuff.luckMultiplier) || 1)),
      damageMultiplier: Math.min(99, Math.max(1, Number(rawBuff.damageMultiplier) || 1))
    }
    : null;
  return {
    level,
    xp,
    nextLevelXp: level * level * 150,
    availablePoints: Math.max(0, level - 1 - damage - speed - luck),
    stats: { damage, speed, luck },
    shards: Math.max(0, Math.floor(Number(items.rift_shards ?? items.rift_coins) || 0)),
    chests: Math.max(0, Math.floor(Number(items.rift_chest) || 0)),
    potions: normalizeRecord(items.rift_potions),
    weapons,
    abilities,
    weapon: Object.hasOwn(RIFT_SHOP_ITEMS, items.rift_weapon) && RIFT_SHOP_ITEMS[items.rift_weapon].type === 'weapon'
      ? items.rift_weapon
      : null,
    ability: Object.hasOwn(RIFT_SHOP_ITEMS, items.rift_ability) && RIFT_SHOP_ITEMS[items.rift_ability].type === 'ability'
      ? items.rift_ability
      : null,
    buff
  };
}

function getRiftBossStartingHealth(bossKey, users) {
  const boss = RIFT_BOSSES[bossKey];
  if (!boss || !RIFT_LEVEL_SCALED_BOSSES.has(bossKey)) return boss?.maxHp || 1;

  let highestLevel = 1;
  let strongestHit = 0;
  for (const user of users) {
    if (!user) continue;
    const profile = getRiftProfile(user);
    const items = normalizeRecord(user.items);
    const weapon = RIFT_SHOP_ITEMS[items.rift_weapon];
    const buff = normalizeRecord(items.rift_buff);
    const damageMultiplier = Number(buff.endsAt) > Date.now()
      ? Math.min(99, Math.max(1, Number(buff.damageMultiplier) || 1))
      : 1;
    const weaponMultiplier = weapon?.type === 'weapon' ? Number(weapon.damageMultiplier) || 1 : 1;
    highestLevel = Math.max(highestLevel, Math.min(99, profile.level));
    strongestHit = Math.max(strongestHit, Math.round((55 + profile.stats.damage * 12) * Math.min(99, damageMultiplier * weaponMultiplier * 2.5)));
  }

  const levelScaledHealth = boss.maxHp * (1 + (highestLevel - 1) * 0.75);
  return Math.ceil(Math.max(levelScaledHealth, strongestHit * 2 + 1));
}

function getRiftQuestState(user) {
  const saved = normalizeRecord(normalizeRecord(user?.items).rift_quest);
  const definition = RIFT_QUESTS.find(quest => quest.id === saved.id);
  if (!definition || !['active', 'complete', 'claimed'].includes(saved.status)) return null;
  return { id: definition.id, status: saved.status };
}

function getRiftMovementConfig(user) {
  const profile = getRiftProfile(user);
  return {
    moveSpeed: Math.min(99, 18 + profile.stats.speed * 2.5),
    speedMultiplier: profile.buff ? Math.min(99, Math.max(1, Number(profile.buff.speedMultiplier) || 1)) : 1,
    speedBuffEndsAt: Number(profile.buff?.endsAt) || 0
  };
}

function updateRiftLobbyMovement(user) {
  if (!user?.username) return;
  const player = riftLobbyPlayers.get(normalizeUsername(user?.username));
  if (player) Object.assign(player, getRiftMovementConfig(user));
}

function getRiftPlayerIdentity(user) {
  const owner = user?.titles?.includes('owner') || user?.active_title === 'owner';
  const admin = !owner && (user?.is_admin || user?.titles?.includes('admin') || user?.active_title === 'admin');
  const title = owner ? 'OWNER' : admin ? 'ADMIN' : user?.active_title ? String(user.active_title).replaceAll('-', ' ').toUpperCase() : '';
  const weapon = RIFT_SHOP_ITEMS[normalizeRecord(user?.items).rift_weapon];
  return {
    username: user?.username || 'Player',
    title,
    model: owner ? 'owner' : admin ? 'admin' : 'player',
    color: owner ? '#fbbf24' : admin ? '#fb7185' : '#7dd3fc',
    riftLevel: getRiftProfile(user).level,
    weapon: getRiftProfile(user).weapon,
    weaponModel: weapon?.type === 'weapon' ? weapon.model : null,
    profile: getPublicProfile(user)
  };
}

function getRiftLobbyRoster() {
  return [...riftLobbyPlayers.values()].map(({ username, title, model, color, profile, weapon, weaponModel, x, y }) => ({
    username, title, model, color, profile, weapon, weaponModel, x, y
  }));
}

function getRiftPartySnapshot(partyId) {
  const party = riftParties.get(partyId);
  if (!party) return null;
  return {
    id: party.id,
    leader: party.leader,
    members: party.members.map(key => riftLobbyPlayers.get(key)).filter(Boolean).map(({ username, title, model, color, profile, weapon, weaponModel }) => ({ username, title, model, color, profile, weapon, weaponModel }))
  };
}

function broadcastRiftLobby() {
  io.to('rift-lobby').emit('rift-lobby-state', getRiftLobbyRoster());
}

function broadcastRiftParty(partyId) {
  const party = riftParties.get(partyId);
  if (!party) return;
  const snapshot = getRiftPartySnapshot(partyId);
  party.members.forEach(memberKey => {
    io.to(`user:${memberKey}`).emit('rift-party-state', { partyId, party: snapshot });
  });
}

function getRiftBossPhase(battle) {
  const ratio = battle.hp / battle.maxHp;
  return ratio > 0.66 ? 1 : ratio > 0.33 ? 2 : 3;
}

function advanceRiftBossState(battle, now = Date.now()) {
  if (battle.ended || battle.hp <= 0) return false;
  const phase = getRiftBossPhase(battle);
  if (phase !== battle.phase) {
    battle.phase = phase;
    battle.cycle = -1;
    battle.state = 'transition';
    battle.stateUntil = now + 1300;
  }
  if (now < battle.stateUntil) return false;
  if (battle.state === 'transition' || battle.state === 'stunned') {
    battle.cycle += 1;
    const config = RIFT_BOSSES[battle.bossKey];
    const patterns = config.patterns[battle.phase - 1];
    battle.pattern = patterns[battle.cycle % patterns.length];
    battle.state = 'telegraph';
    battle.stateUntil = now + config.telegraphMs[battle.phase - 1];
    battle.stunHits = 0;
    return true;
  }
  if (battle.state === 'telegraph') {
    battle.state = 'attacking';
    battle.stateUntil = now + RIFT_BOSSES[battle.bossKey].attackMs[battle.phase - 1];
    battle.nextPatternAt = now;
    return true;
  }
  if (battle.state === 'attacking' && now >= battle.stateUntil) {
    battle.state = 'stunned';
    battle.stateUntil = now + RIFT_BOSSES[battle.bossKey].stunMs;
    battle.stunHits = 0;
    return true;
  }
  return false;
}

function getRiftBossSnapshot(battle) {
  const config = RIFT_BOSSES[battle.bossKey];
  return {
    battleId: battle.id,
    bossKey: battle.bossKey,
    name: config.name,
    avatar: config.avatar,
    color: config.color,
    hp: battle.hp,
    maxHp: battle.maxHp,
    phase: battle.phase,
    state: battle.state,
    stateUntil: battle.stateUntil,
    pattern: battle.pattern,
    isRaid: Boolean(battle.isRaid),
    expiresAt: battle.expiresAt || null,
    party: battle.members.map(key => riftLobbyPlayers.get(key)).filter(Boolean).map(player => ({
      username: player.username,
      title: player.title,
      model: player.model,
      color: player.color,
      profile: player.profile,
      weapon: player.weapon,
      weaponModel: player.weaponModel,
      x: battle.positions.get(normalizeUsername(player.username))?.x ?? 50,
      y: battle.positions.get(normalizeUsername(player.username))?.y ?? 82,
      health: battle.playerHealth.get(normalizeUsername(player.username)) ?? 0,
      abilityCooldownUntil: battle.abilityCooldownAt?.get(normalizeUsername(player.username)) ?? 0,
      alive: battle.playerHealth.get(normalizeUsername(player.username)) > 0
    })),
    projectiles: battle.projectiles.map(({ hitPlayers, ...projectile }) => projectile)
  };
}

function getRiftRaidSnapshot() {
  const battle = riftRaid?.battleId ? riftBossBattles.get(riftRaid.battleId) : null;
  return {
    active: Boolean(riftRaid?.active),
    defeated: Boolean(riftRaid?.defeated),
    expired: Boolean(riftRaid?.expired),
    bossName: RIFT_BOSSES['hourly-raid-titan'].name,
    startsAt: riftRaid?.active ? riftRaid.startsAt : nextRiftRaidAt,
    expiresAt: riftRaid?.expiresAt || null,
    nextRaidAt: nextRiftRaidAt,
    battleId: battle?.id || null,
    hp: battle?.hp || 0,
    maxHp: battle?.maxHp || 0
  };
}

function broadcastRiftRaid() {
  io.to('rift-lobby').emit('rift-raid-state', getRiftRaidSnapshot());
}

function updateRiftRaidHealth(battle) {
  if (!battle.isRaid) return;
  const levelTotal = battle.members.reduce((total, key) => total + Math.max(1, Number(riftLobbyPlayers.get(key)?.riftLevel) || 1), 0);
  const nextMaxHp = RIFT_BOSSES[battle.bossKey].maxHp * Math.max(1, levelTotal);
  const healthRatio = battle.maxHp > 0 ? battle.hp / battle.maxHp : 1;
  battle.maxHp = nextMaxHp;
  battle.hp = Math.max(1, Math.round(nextMaxHp * healthRatio));
}

function startRiftRaid(now = Date.now()) {
  const config = RIFT_BOSSES['hourly-raid-titan'];
  const id = `rift-raid-${nextRiftBattleId++}`;
  const room = `rift-battle:${id}`;
  const battle = {
    id,
    room,
    partyId: 'world-raid',
    bossKey: 'hourly-raid-titan',
    hp: config.maxHp,
    maxHp: config.maxHp,
    members: [],
    memberUsernames: new Map(),
    positions: new Map(),
    playerHealth: new Map(),
    dashUntil: new Map(),
    dashCooldownAt: new Map(),
    projectiles: [],
    nextProjectileId: 0,
    lastProjectileTickAt: now,
    lastAttackAt: new Map(),
    abilityCooldownAt: new Map(),
    abilityBuffs: new Map(),
    shieldUntil: new Map(),
    lastMoveAt: new Map(),
    state: 'transition',
    phase: 1,
    cycle: -1,
    attackPulse: 0,
    pattern: '',
    stateUntil: now + 1300,
    nextPatternAt: now + 1300,
    stunHits: 0,
    isRaid: true,
    expiresAt: now + RIFT_RAID_DURATION_MS,
    ended: false
  };
  riftBossBattles.set(id, battle);
  riftRaid = { active: true, battleId: id, startsAt: now, expiresAt: battle.expiresAt, defeated: false, expired: false, despawnPaused: false };
  while (nextRiftRaidAt <= now) nextRiftRaidAt += RIFT_RAID_INTERVAL_MS;
  broadcastRiftRaid();
  return battle;
}

const riftRaidTicker = setInterval(() => {
  const now = Date.now();
  for (const party of riftParties.values()) {
    for (const [memberKey, expiresAt] of party.invites) {
      if (expiresAt <= now) party.invites.delete(memberKey);
    }
  }
  if (riftRaid?.active && now - (riftRaid.lastBroadcastAt || 0) >= 5000) {
    riftRaid.lastBroadcastAt = now;
    broadcastRiftRaid();
  }
  if (riftRaid?.active && now >= riftRaid.expiresAt) {
    const battle = riftBossBattles.get(riftRaid.battleId);
    const survivedThreshold = battle && battle.maxHp > 0 && battle.hp / battle.maxHp <= RIFT_RAID_SURVIVAL_HEALTH_RATIO;
    if (survivedThreshold) {
      if (!riftRaid.despawnPaused) {
        riftRaid.despawnPaused = true;
        broadcastRiftRaid();
      }
    } else {
      riftRaid.active = false;
      riftRaid.expired = true;
      if (battle && !battle.ended) {
        battle.ended = true;
        io.to(battle.room).emit('rift-boss-ended', {
          battleId: battle.id,
          success: false,
          expired: true,
          bossName: RIFT_BOSSES[battle.bossKey].name
        });
        setTimeout(() => riftBossBattles.delete(battle.id), 30000).unref?.();
      }
      broadcastRiftRaid();
    }
  }
  if (!riftRaid?.active && now >= nextRiftRaidAt) startRiftRaid(now);
}, 1000);
riftRaidTicker.unref?.();

function spawnRiftBossProjectiles(battle, now = Date.now()) {
  const phase = battle.phase;
  const boss = RIFT_BOSSES[battle.bossKey];
  const pattern = battle.pattern;
  const projectiles = [];
  const add = (x, y, vx, vy, type = 'orb', radius = 2.1, damage = 16) => {
    projectiles.push({
      id: `${battle.id}-${++battle.nextProjectileId}`,
      x, y, vx, vy, type, radius, damage: Math.max(6, Math.round(damage * 0.55)),
      color: boss.color,
      expiresAt: now + 6500,
      hitPlayers: new Set()
    });
  };
  const speed = (19 + phase * 4) * 0.8;
  const bossX = 50;
  const bossY = 17;

  if (pattern === 'SHARD RAIN') {
    const count = 9 + phase * 2;
    for (let index = 0; index < count; index += 1) {
      const x = 6 + ((battle.cycle * 23 + index * 29) % 88);
      add(x, -6 - (index % 2) * 10, (index % 2 ? 1 : -1) * (3 + phase), 27 + phase * 4, 'glass', 2, 15 + phase * 3);
    }
  } else if (pattern === 'TIDAL ARC') {
    const direction = battle.cycle % 2 ? -1 : 1;
    const row = 33 + (battle.cycle % 3) * 15;
    for (let index = 0; index < 8; index += 1) {
      const lane = 8 + index * 12;
      add(lane, row + Math.sin(index / 7 * Math.PI) * 12, direction * (speed + 5), (index % 2 ? 7 : -7), 'tide', 2.5, 17 + phase * 3);
    }
  } else if (pattern === 'MIRROR MINEFIELD') {
    const safeLane = (battle.cycle * 2 + phase) % 7;
    for (let index = 0; index < 8; index += 1) {
      if (index === safeLane) continue;
      const x = 8 + index * 12;
      add(x, -4, 0, 25 + phase * 4, 'mirror', 2.5, 18 + phase * 3);
      add(100 - x, 104, 0, -(25 + phase * 4), 'mirror', 2.5, 18 + phase * 3);
    }
  } else if (pattern === 'COMET LANE') {
    const targetKey = battle.members.filter(key => battle.playerHealth.get(key) > 0)[battle.cycle % Math.max(1, battle.members.length)];
    const target = battle.positions.get(targetKey) || { x: 50, y: 82 };
    const lane = Math.max(10, Math.min(90, target.x));
    for (let offset = -1; offset <= 1; offset += 1) {
      add(lane + offset * 8, -8, offset * 1.5, 34 + phase * 5, 'comet', 3, 21 + phase * 3);
    }
  } else if (pattern === 'VOID CROSSES') {
    const rotation = (battle.cycle % 4) * Math.PI / 12;
    for (let index = 0; index < 4; index += 1) {
      const angle = rotation + Math.PI / 2 * index;
      add(bossX, 34, Math.cos(angle) * (speed + 7), Math.sin(angle) * (speed + 7), 'cross', 2.8, 18 + phase * 3);
    }
  } else if (pattern === 'PHANTOM SWEEP') {
    const targetKey = battle.members.find(key => battle.playerHealth.get(key) > 0);
    const target = battle.positions.get(targetKey) || { x: 50, y: 82 };
    const y = Math.max(25, Math.min(86, target.y + (battle.cycle % 2 ? 10 : -10)));
    const direction = battle.cycle % 2 ? -1 : 1;
    for (let index = 0; index < 7; index += 1) {
      add(direction > 0 ? -8 - index * 10 : 108 + index * 10, y, direction * (35 + phase * 4), 0, 'phantom', 2.8, 19 + phase * 3);
    }
  } else if (pattern === 'ORBITAL PULSES') {
    const rotation = (battle.cycle % 8) * Math.PI / 16;
    for (let ring = 0; ring < 3; ring += 1) {
      const count = 6 + ring * 2;
      for (let index = 0; index < count; index += 1) {
        const angle = rotation + Math.PI * 2 * index / count;
        const ringSpeed = 13 + phase * 3 + ring * 8;
        add(bossX, 30 + ring * 5, Math.cos(angle) * ringSpeed, Math.sin(angle) * ringSpeed, 'orbit', 2.1, 16 + phase * 3);
      }
    }
  } else if (pattern === 'NOVA RING') {
    const count = 16;
    const rotation = (battle.cycle % 8) * Math.PI / 16;
    for (let index = 0; index < count; index += 1) {
      const angle = rotation + Math.PI * 2 * index / count;
      add(bossX, 25, Math.cos(angle) * (speed + 10), Math.sin(angle) * (speed + 10), 'nova', 2.4, 18 + phase * 3);
    }
  } else if (pattern === 'WARDEN WALL') {
    const gap = (battle.cycle * 3) % 8;
    const direction = battle.cycle % 2 ? -1 : 1;
    const y = 35 + (battle.cycle % 3) * 13;
    for (let index = 0; index < 8; index += 1) {
      if (index === gap) continue;
      add(direction > 0 ? -4 : 104, y + (index - 3.5) * 2.2, direction * (20 + phase * 2), 0, 'wall', 2.3, 16 + phase * 3);
    }
  } else if (pattern === 'STAG CHARGE') {
    const targetKey = battle.members.find(key => battle.playerHealth.get(key) > 0);
    const target = battle.positions.get(targetKey) || { x: 50, y: 82 };
    const angle = Math.atan2(target.y - bossY, target.x - bossX);
    for (const spread of [-0.16, 0, 0.16]) {
      add(bossX, bossY, Math.cos(angle + spread) * (speed + 10), Math.sin(angle + spread) * (speed + 10), 'charge', 2.7, 18 + phase * 3);
    }
  } else if (pattern === 'PRISM LATTICE') {
    const gap = (battle.cycle + phase) % 5;
    [12, 31, 50, 69, 88].forEach((x, index) => {
      if (index !== gap) add(x, -6, 0, 23 + phase * 4, 'lattice', 2.1, 16 + phase * 3);
    });
  } else if (pattern === 'EMBER BURST') {
    const count = 7 + phase * 2;
    const rotation = (battle.cycle % 6) * Math.PI / 10;
    for (let index = 0; index < count; index += 1) {
      const angle = rotation + Math.PI * 2 * index / count;
      add(bossX, bossY + 13, Math.cos(angle) * (speed + 9), Math.sin(angle) * (speed + 9), 'ember', 2.5, 17 + phase * 3);
    }
  } else if (pattern === 'CHRONO RINGS') {
    const rotation = (battle.cycle % 8) * Math.PI / 18;
    for (let ring = 0; ring < 2; ring += 1) {
      const count = 8;
      for (let index = 0; index < count; index += 1) {
        const direction = ring === 0 ? 1 : -1;
        const angle = rotation + direction * Math.PI * 2 * index / count;
        const ringSpeed = 17 + phase * 3 + ring * 9;
        add(bossX, 30, Math.cos(angle) * ringSpeed, Math.sin(angle) * ringSpeed, 'clock', 2.2, 16 + phase * 3);
      }
    }
  } else if (pattern === 'RIFT BOLTS' || pattern === 'CROSSRIFT VOLLEY') {
    const targets = battle.members.filter(key => battle.playerHealth.get(key) > 0).slice(0, 4);
    targets.forEach((key, index) => {
      const position = battle.positions.get(key) || { x: 50, y: 82 };
      const dx = position.x - bossX;
      const dy = position.y - bossY;
      const length = Math.hypot(dx, dy) || 1;
      const spread = pattern === 'CROSSRIFT VOLLEY' ? (index - (targets.length - 1) / 2) * 0.16 : (index - (targets.length - 1) / 2) * 0.08;
      const angle = Math.atan2(dy, dx) + spread;
      add(bossX, bossY, Math.cos(angle) * speed, Math.sin(angle) * speed, pattern === 'CROSSRIFT VOLLEY' ? 'cross' : 'bolt', 2.4, 17 + phase * 3);
    });
  } else if (pattern === 'RIFT SWEEP') {
    const y = 36 + (battle.cycle % 3) * 15;
    const direction = battle.cycle % 2 === 0 ? 1 : -1;
    for (let index = 0; index < 6; index += 1) {
      add(direction > 0 ? -4 - index * 9 : 104 + index * 9, y, direction * (31 + phase * 4), 0, 'sweep', 2.5, 15 + phase * 3);
    }
  } else if (pattern === 'FRACTURE BURST') {
    const count = 8 + phase * 2;
    const rotation = (battle.cycle % 8) * Math.PI / 16;
    for (let index = 0; index < count; index += 1) {
      const angle = rotation + Math.PI * 2 * index / count;
      add(bossX, 33, Math.cos(angle) * speed * 0.85, Math.sin(angle) * speed * 0.85, 'shard', 2.1, 16 + phase * 3);
    }
  } else if (pattern === 'SPIRAL COLLAPSE' || pattern === 'CELESTIAL SPIRAL') {
    const count = 10;
    const rotation = (battle.cycle % 8) * Math.PI / 12;
    for (let index = 0; index < count; index += 1) {
      const angle = rotation + Math.PI * 2 * index / count;
      add(bossX, 31, Math.cos(angle) * (speed + 5), Math.sin(angle) * (speed + 5), pattern === 'CELESTIAL SPIRAL' ? 'light' : 'spiral', 2.2, 18 + phase * 3);
    }
  } else if (pattern === 'HALO NOVA') {
    const count = 12;
    for (let index = 0; index < count; index += 1) {
      const angle = Math.PI * 2 * index / count;
      add(bossX, 25, Math.cos(angle) * (speed + 7), Math.sin(angle) * (speed + 7), 'halo', 2.8, 18 + phase * 3);
    }
  } else if (pattern === 'LIGHT SPEARS') {
    const targets = battle.members.filter(key => battle.playerHealth.get(key) > 0);
    targets.forEach((key, index) => {
      const position = battle.positions.get(key) || { x: 50, y: 82 };
      const lane = Math.max(6, Math.min(94, position.x + (index % 2 ? 10 : -10)));
      for (let offset = -1; offset <= 1; offset += 1) {
        add(lane + offset * 4, -4, 0, 31 + phase * 5, 'spear', 2.8, 20 + phase * 3);
      }
    });
  } else if (pattern === 'RIFT RAIN' || pattern === 'VOID RAIN') {
    const count = pattern === 'VOID RAIN' ? 8 + phase * 2 : 7 + phase;
    for (let index = 0; index < count; index += 1) {
      const x = 5 + ((battle.cycle * 17 + index * 31) % 90);
      add(x, -4 - (index % 3) * 8, (index % 2 ? -1 : 1) * (1.5 + phase), 23 + phase * 5, pattern === 'VOID RAIN' ? 'void' : 'rain', 2.4, 17 + phase * 3);
    }
  }

  battle.projectiles.push(...projectiles);
  return projectiles.map(({ hitPlayers, ...projectile }) => projectile);
}

function advanceRiftBossProjectiles(battle, now = Date.now()) {
  if (battle.ended || !battle.projectiles.length) return;
  const delta = Math.min(0.1, Math.max(0, (now - battle.lastProjectileTickAt) / 1000));
  battle.lastProjectileTickAt = now;
  const remaining = [];
  for (const projectile of battle.projectiles) {
    const previousX = projectile.x;
    const previousY = projectile.y;
    projectile.x += projectile.vx * delta;
    projectile.y += projectile.vy * delta;
    if (now >= projectile.expiresAt || projectile.x < -12 || projectile.x > 112 || projectile.y < -12 || projectile.y > 112) continue;
    const segmentX = projectile.x - previousX;
    const segmentY = projectile.y - previousY;
    const segmentLengthSquared = segmentX * segmentX + segmentY * segmentY;
    let hitPlayerKey = null;
    let hitProgress = Infinity;
    for (const usernameKey of battle.members) {
      if (projectile.hitPlayers.has(usernameKey) || (battle.playerHealth.get(usernameKey) || 0) <= 0 || (battle.dashUntil.get(usernameKey) || 0) > now || (battle.shieldUntil.get(usernameKey) || 0) > now) continue;
      const position = battle.positions.get(usernameKey);
      if (!position) continue;
      const progress = segmentLengthSquared
        ? Math.max(0, Math.min(1, ((position.x - previousX) * segmentX + (position.y - previousY) * segmentY) / segmentLengthSquared))
        : 0;
      const closestX = previousX + segmentX * progress;
      const closestY = previousY + segmentY * progress;
      if (Math.hypot(position.x - closestX, position.y - closestY) > projectile.radius + 0.65) continue;
      if (progress < hitProgress) {
        hitPlayerKey = usernameKey;
        hitProgress = progress;
      }
    }
    if (hitPlayerKey) {
      projectile.hitPlayers.add(hitPlayerKey);
      const health = Math.max(0, (battle.playerHealth.get(hitPlayerKey) || 0) - projectile.damage);
      battle.playerHealth.set(hitPlayerKey, health);
      io.to(`user:${hitPlayerKey}`).emit('rift-player-damaged', {
        battleId: battle.id,
        health,
        damage: projectile.damage,
        projectileId: projectile.id
      });
      if (health === 0) {
        io.to(`user:${hitPlayerKey}`).emit('rift-player-defeated', { battleId: battle.id, bossName: RIFT_BOSSES[battle.bossKey].name });
        io.to(battle.room).emit('rift-boss-party-state', getRiftBossSnapshot(battle));
      }
    }
    if (!hitPlayerKey) remaining.push(projectile);
  }
  battle.projectiles = remaining;
  if (!battle.isRaid && battle.members.every(key => (battle.playerHealth.get(key) || 0) <= 0)) {
    battle.ended = true;
    io.to(battle.room).emit('rift-boss-ended', {
      battleId: battle.id,
      success: false,
      bossName: RIFT_BOSSES[battle.bossKey].name
    });
    setTimeout(() => riftBossBattles.delete(battle.id), 30000).unref?.();
  }
}

async function finishRiftBossBattle(battle) {
  if (battle.ended) return;
  battle.ended = true;
  const config = RIFT_BOSSES[battle.bossKey];
  for (const usernameKey of battle.members) {
    const user = await findUser(battle.memberUsernames.get(usernameKey) || usernameKey);
    if (!user?.rift_realm_unlocked) continue;
    const items = normalizeRecord(user.items);
    items.rift_shards = (Number(items.rift_shards ?? items.rift_coins) || 0) + config.shards;
    delete items.rift_coins;
    items.rift_xp = (Number(items.rift_xp) || 0) + config.xp;
    items.rift_chest = (Number(items.rift_chest) || 0) + 1;
    const activeQuest = getRiftQuestState({ items });
    const quest = RIFT_QUESTS.find(entry => entry.id === activeQuest?.id);
    if (activeQuest?.status === 'active' && quest && (!quest.bossKey || quest.bossKey === battle.bossKey)) {
      items.rift_quest = { id: quest.id, status: 'complete' };
    }
    await updateUser(user.username, { items: JSON.stringify(items) });
    const updated = await findUser(user.username);
    io.to(`user:${usernameKey}`).emit('rift-reward', {
      user: sanitizeUser(updated),
      bossName: config.name,
      shards: config.shards,
      xp: config.xp,
      chest: 1
    });
  }
  io.to(battle.room).emit('rift-boss-ended', {
    battleId: battle.id,
    success: true,
    bossName: config.name
  });
  if (battle.isRaid && riftRaid?.battleId === battle.id) {
    riftRaid.active = false;
    riftRaid.defeated = true;
    broadcastRiftRaid();
  }
  setTimeout(() => riftBossBattles.delete(battle.id), 30000).unref?.();
}

const riftBossTicker = setInterval(() => {
  const now = Date.now();
  for (const battle of riftBossBattles.values()) {
    if (battle.ended) continue;
    const changed = advanceRiftBossState(battle, now);
    if (changed) io.to(battle.room).emit('rift-boss-state', getRiftBossSnapshot(battle));
    if (battle.state === 'attacking' && now >= battle.nextPatternAt) {
      const config = RIFT_BOSSES[battle.bossKey];
      battle.nextPatternAt = now + config.attackPeriodMs[battle.phase - 1];
      battle.attackPulse = (battle.attackPulse || 0) + 1;
      const projectiles = spawnRiftBossProjectiles(battle, now);
      io.to(battle.room).emit('rift-boss-pattern', {
        battleId: battle.id,
        name: battle.pattern,
        phase: battle.phase,
        sequence: battle.cycle,
        pulse: battle.attackPulse,
        projectiles
      });
    }
    const previousProjectileCount = battle.projectiles.length;
    advanceRiftBossProjectiles(battle, now);
    if (battle.projectiles.length || previousProjectileCount) {
      io.to(battle.room).emit('rift-boss-projectiles', {
        battleId: battle.id,
        projectiles: battle.projectiles.map(({ hitPlayers, ...projectile }) => projectile)
      });
    }
  }
}, 50);
riftBossTicker.unref?.();

const ROTATING_SHOP_ITEMS = [
  { name: 'Portal Fragment', cost: 15000, rarity: 'epic' },
  { name: 'Clover Leaf', cost: 500, rarity: 'common' },
  { name: 'Sea Essence', cost: 300000, rarity: 'legendary' },
  { name: 'Molten Rock', cost: 1000, rarity: 'common' },
  { name: 'Ancient Ore', cost: 100000, rarity: 'legendary' },
  { name: 'Light Essence', cost: 100000, rarity: 'mythic' }
];
const SHOP_ROTATION_INTERVAL_MS = 10 * 60 * 1000;
const MAX_STACKED_EFFECT_MULTIPLIER = 99;
const MAX_LUCK_EFFECT_MULTIPLIER = 99;
const MAX_TOTAL_LUCK_MULTIPLIER = 99;
const MAX_PROGRESSION_VALUE = Number.MAX_SAFE_INTEGER;

function getNextRiftReleaseAt() {
  return new Date(Date.UTC(2026, 10, 23, 9, 0, 0));
}
const HALLOWEEN_END_AT = Date.UTC(2026, 10, 1);
function isChristmasUpdateActive(now = Date.now()) {
  const date = new Date(now);
  return date.getUTCMonth() === 11;
}
const LOCAL_SETTINGS_PATH = path.join(os.tmpdir(), '17-news-rng-3-settings.json');
const CORE_RARITIES = [
  { key: '17-news', name: '17 News', chance: 19.35, reward: 150, color: '#0f172a' },
  { key: '17-news-reborn', name: '17 News Reborn', chance: 20, reward: 300, color: '#38bdf8' },
  { key: 'the-daily-ellerslilian', name: 'The Daily Ellerslilian', chance: 2.5, reward: 2000, color: '#a16207' },
  { key: 'daniel-poole', name: 'Daniel Poole', chance: 4, reward: 1600, color: '#166534' },
  { key: 'dominik-procter', name: 'Dominik Procter', chance: 3, reward: 1800, color: '#0d9488' },
  { key: 'gabe-muir', name: 'Gabe Muir', chance: 2, reward: 2200, color: '#115e59' },
  { key: 'inesh-jayasinghe', name: 'Inesh Jayasinghe', chance: 1.5, reward: 2500, color: '#7c3aed' },
  { key: 'leo-thacker', name: 'Leo Thacker', chance: 0.8, reward: 3000, color: '#2dd4bf' },
  { key: 'sam-whitworth', name: 'Sam Whitworth', chance: 0.7, reward: 3300, color: '#ea580c' },
  { key: 'john-tan', name: 'John Tan', chance: 0.6, reward: 3600, color: '#f87171' },
  { key: 'rison-pandigama', name: 'Rison Pandigama', chance: 0.4, reward: 4200, color: '#c084fc' },
  { key: 'atticus-lok', name: 'Atticus Lok', chance: 0.3, reward: 5000, color: '#ddd6fe' },
  { key: 'baxter-walter', name: 'Baxter Walter', chance: 0.2, reward: 6000, color: '#facc15' },
  { key: 'pod-1', name: 'Pod 1', chance: 10, reward: 800, color: '#38bdf8' },
  { key: 'pod-2', name: 'Pod 2', chance: 10, reward: 800, color: '#22c55e' },
  { key: 'year-7', name: 'Year 7', chance: 7.5, reward: 900, color: '#005f73' },
  { key: 'year-8', name: 'Year 8', chance: 6, reward: 1200, color: '#6d597a' },
  { key: 'william-marks', name: 'William marks', chance: 5, reward: 1400, color: '#f97316' },
  { key: 'miharu-sato', name: 'Miharu Sato', chance: 5.5, reward: 1200, color: '#e879f9' },
  { key: 'liam-evans', name: 'Liam Evans', chance: 5, reward: 1400, color: '#0ea5e9' },
  { key: 'aidan-wood', name: 'Aidan Wood', chance: 5, reward: 1400, color: '#84cc16' },
  { key: 'mr-fermanski', name: 'Mr Fernanski', chance: 0.15, reward: 7000, isGlobal: true, color: '#f59e0b', glowColor: '#ef4444' },
  { key: 'ellerslie-schoolcast', name: 'Ellerslie Schoolcast', chance: 0.1, reward: 8500, isGlobal: true, color: '#1e3a8a', glowColor: '#38bdf8' },
  { key: 'the-ceo', name: 'The CEO', chance: 0.05, reward: 12000, isGlobal: true, color: '#000000', glowColor: '#f8fafc' },
  { key: 'mrs-joseph-mcglashan', name: 'Mrs Joseph Mcglashan', chance: 0.07, reward: 10500, isGlobal: true, color: '#16a34a', glowColor: '#4ade80' },
  { key: 'lord-crinkle', name: 'Lord Crinkle', chance: 0.03, reward: 15000, isGlobal: true, color: '#e11d48', glowColor: '#fda4af' },
  { key: 'mr-butler', name: 'Mr Butler', glitchName: 'The Principal', chance: 0.01, reward: 20000, isGlobal: true, color: '#d946ef', glowColor: '#f0abfc' },
  { key: 'santa', name: 'Santa', chance: 0.01, reward: 20000, isGlobal: true, christmasOnly: true, color: '#dc2626', glowColor: '#fef08a' },
  { key: 'mr-vaughan', name: 'Mr Vaughan', chance: 0.08, reward: 9500, isGlobal: true, color: '#0ea5e9', glowColor: '#bae6fd' },
  { key: 'mrs-bradley', name: 'Mrs Bradley', chance: 0.08, reward: 9500, isGlobal: true, color: '#db2777', glowColor: '#fbcfe8' },
  { key: 'mrs-croft', name: 'Mrs Croft', chance: 0.08, reward: 9500, isGlobal: true, color: '#16a34a', glowColor: '#bbf7d0' },
  { key: 'lord-finn', name: 'Lord Finn', chance: 0.02, reward: 30000, isGlobal: true, color: '#ff5fd2', glowColor: '#ffc2f1' },
  { key: 'corrupted-lord-finn', name: 'Corrupted Lord Finn', chance: 0.005, reward: 50000, isGlobal: true, riftOnly: true, color: '#ef4444', glowColor: '#c084fc' },
  { key: 'spencer-james-carter', name: 'Spencer James Carter', chance: 0.055, reward: 28000, isGlobal: true, color: '#38bdf8', glowColor: '#a78bfa' },
  { key: 'king-baxter', name: 'King Baxter', chance: 0.125, reward: 14000, isGlobal: true, color: '#b7f34a', glowColor: '#edffb1' },
  { key: 'lazar-kiwi-games', name: 'Lazar Kiwi Games', chance: 0.125, reward: 14000, isGlobal: true, color: '#ff8c42', glowColor: '#ffd6b0' }
];
const RIFT_RARITIES = [
  { key: 'corrupted-lord-finn', name: 'Corrupted Lord Finn', chance: 0.005, reward: 50000, isGlobal: true, riftOnly: true, color: '#ef4444', glowColor: '#c084fc' }
];
const RIFT_SHOP_ITEMS = {
  'rift-speed': { name: 'Rift Speed Potion', cost: 1, inventoryKey: 'rift_speed', speedMultiplier: 1.35, luckMultiplier: 1 },
  'rift-luck': { name: 'Rift Luck Potion', cost: 1, inventoryKey: 'rift_luck', speedMultiplier: 1, luckMultiplier: 1.5 },
  'rift-mixed': { name: 'Rift Convergence Potion', cost: 2, inventoryKey: 'rift_mixed', speedMultiplier: 1.25, luckMultiplier: 1.35 },
  speed: { name: 'Speed Potion I', cost: 1, inventoryKey: 'speed', speedMultiplier: 1.2, luckMultiplier: 1 },
  luck: { name: 'Luck Potion I', cost: 1, inventoryKey: 'luck', speedMultiplier: 1, luckMultiplier: 1.25 },
  'luck-ii': { name: 'Luck Potion II', cost: 2, inventoryKey: 'luck-ii', speedMultiplier: 1, luckMultiplier: 1.5 },
  'rift-blade': { name: 'Riftblade', cost: 5, type: 'weapon', model: 'riftblade', damageMultiplier: 1.5, description: '+50% boss damage' },
  'prism-edge': { name: 'Prism Edge', cost: 12, type: 'weapon', model: 'prism-edge', damageMultiplier: 2, description: '+100% boss damage' },
  finnbreaker: { name: 'Finnbreaker', cost: 25, type: 'weapon', model: 'finnbreaker', damageMultiplier: 3, description: '+200% boss damage' },
  'rift-spear': { name: 'Rift Spear', cost: 18, type: 'weapon', model: 'rift-spear', damageMultiplier: 2.3, description: '+130% boss damage' },
  'void-scythe': { name: 'Void Scythe', cost: 32, type: 'weapon', model: 'void-scythe', damageMultiplier: 3.5, description: '+250% boss damage' },
  'storm-bow': { name: 'Storm Bow', cost: 24, type: 'weapon', model: 'storm-bow', damageMultiplier: 2.8, description: '+180% boss damage' },
  'ember-axe': { name: 'Ember Axe', cost: 28, type: 'weapon', model: 'ember-axe', damageMultiplier: 3.1, description: '+210% boss damage' },
  'oracle-staff': { name: 'Oracle Staff', cost: 36, type: 'weapon', model: 'oracle-staff', damageMultiplier: 3.8, description: '+280% boss damage' },
  'twin-shards': { name: 'Twin Shards', cost: 42, type: 'weapon', model: 'twin-shards', damageMultiplier: 4.2, description: '+320% boss damage' },
  'star-hammer': { name: 'Starfall Hammer', cost: 50, type: 'weapon', model: 'star-hammer', damageMultiplier: 4.8, description: '+380% boss damage' },
  'abyss-trident': { name: 'Abyssal Trident', cost: 58, type: 'weapon', model: 'abyss-trident', damageMultiplier: 5.2, description: '+420% boss damage' },
  'rift-nova-blade': { name: 'Nova Edge', cost: 68, type: 'weapon', model: 'rift-nova', damageMultiplier: 5.8, description: '+480% boss damage' },
  'aegis-pulse': { name: 'Aegis Pulse', cost: 14, type: 'ability', model: 'aegis', abilityEffect: 'shield', durationMs: 4500, cooldownMs: 24000, description: 'Ignore incoming hits for 4.5 seconds.' },
  'rift-nova': { name: 'Rift Nova', cost: 22, type: 'ability', model: 'nova', abilityEffect: 'damage', damageRatio: 0.08, cooldownMs: 30000, description: 'Deal 8% of the boss’s maximum health.' },
  'chrono-surge': { name: 'Chrono Surge', cost: 30, type: 'ability', model: 'chrono', abilityEffect: 'surge', durationMs: 10000, cooldownMs: 35000, description: 'Boost your next three attacks for 10 seconds.' },
  'echo-mend': { name: 'Echo Mend', cost: 18, type: 'ability', model: 'mend', abilityEffect: 'heal', healAmount: 45, cooldownMs: 28000, description: 'Restore 45 health to you and nearby allies.' },
  'stasis-field': { name: 'Stasis Field', cost: 38, type: 'ability', model: 'stasis', abilityEffect: 'stasis', durationMs: 1800, cooldownMs: 42000, description: 'Interrupt an attack and briefly stun the boss.' },
  'winter-star': { name: 'Winter Star', cost: 48, type: 'ability', model: 'winter', abilityEffect: 'winter', damageRatio: 0.04, healAmount: 20, cooldownMs: 45000, description: 'A frost nova deals 4% max health and restores 20 health to your party.' },
  'rift-echo-seal': { name: 'Echo Seal', cost: 96, type: 'ability', model: 'echo-seal', abilityEffect: 'expose', durationMs: 8000, damageMultiplier: 1.3, cooldownMs: 60000, description: 'Expose the boss for 8 seconds; all party attacks deal 30% more damage.' },
  'owner-singularity': { name: 'Owner’s Singularity', cost: 0, type: 'weapon', model: 'singularity', damageMultiplier: 15, ownerOnly: true, description: 'Owner-only weapon · overwhelming Rift damage.' },
  'owner-astral-greatsword': { name: 'Astral Greatsword', cost: 0, type: 'weapon', model: 'astral-greatsword', damageMultiplier: 22, ownerOnly: true, description: 'Owner-only weapon · a constellation-forged cleaver.' },
  'owner-supernova-edge': { name: 'Supernova Edge', cost: 0, type: 'weapon', model: 'supernova-edge', damageMultiplier: 30, ownerOnly: true, description: 'Owner-only weapon · a star-forged burst blade.' },
  'owner-void-reaper': { name: 'Void Reaper', cost: 0, type: 'weapon', model: 'owner-void-reaper', damageMultiplier: 36, ownerOnly: true, description: 'Owner-only weapon · harvests rift energy with every strike.' },
  'owner-celestial-lance': { name: 'Celestial Lance', cost: 0, type: 'weapon', model: 'celestial-lance', damageMultiplier: 40, ownerOnly: true, description: 'Owner-only weapon · a focused beam of astral force.' },
  'owner-epoch-shatter': { name: 'Epoch Shatter', cost: 0, type: 'ability', model: 'epoch-shatter', abilityEffect: 'expose', durationMs: 12000, damageMultiplier: 1.5, cooldownMs: 30000, ownerOnly: true, description: 'Owner-only ability · expose the boss for 12 seconds; party attacks deal 50% more damage.' },
  'owner-reality-break': { name: 'Reality Break', cost: 0, type: 'ability', model: 'reality', abilityEffect: 'reality', damageRatio: 0.3, cooldownMs: 12000, ownerOnly: true, description: 'Owner-only ability · shatter 30% of a boss’s maximum health.' },
  'admin-reality-break': { name: 'Admin Reality Break', cost: 0, type: 'ability', model: 'admin-reality', abilityEffect: 'reality', damageRatio: 0.3, cooldownMs: 18000, adminOnly: true, description: 'Admin Vault ability · deal 30% of a boss’s maximum health.' }
};
const HALLOWEEN_RARITIES = [
  { key: 'pumpkin-baxter', name: 'Pumpkin Baxter', chance: 0.1, reward: 8500, color: '#fb923c', glowColor: '#fed7aa', halloweenOnly: true, isGlobal: true },
  { key: 'grim-reaper', name: 'Grim Reaper', chance: 0.01, reward: 20000, color: '#5b21b6', glowColor: '#c4b5fd', halloweenOnly: true, isGlobal: true }
];
const halloweenRaritySerials = new Map();
const limitedCodeClaims = new Map();

function isHalloweenUpdateActive(now = Date.now()) {
  return now < HALLOWEEN_END_AT;
}

function getActiveCoreRarities() {
  const halloweenAdjustment = isHalloweenUpdateActive() ? 0.11 : 0;
  const rarities = CORE_RARITIES.filter(rarity => !rarity.riftOnly && (!rarity.christmasOnly || isChristmasUpdateActive())).map(rarity => rarity.key === '17-news'
    ? { ...rarity, chance: rarity.chance - halloweenAdjustment }
    : rarity);
  return isHalloweenUpdateActive() ? [...rarities, ...HALLOWEEN_RARITIES] : rarities;
}

const DIVE_OPTIONS = [
  ...CORE_RARITIES.map(rarity => rarity.key === '17-news' ? { ...rarity, chance: 30.3 } : rarity),
  { key: 'treasure-chest', name: 'Treasure Chest', chance: 0.5, reward: 350, isItem: true, color: '#fbbf24' },
  { key: 'potion-cache', name: 'Potion Cache', chance: 1.5, reward: 0, isItem: true, itemType: 'potion', color: '#a3e635' },
  { key: 'fisher-baxter', name: 'Fisher Baxter', chance: 0.05, reward: 12000, color: '#7dd3fc', glowColor: '#dbeafe', diveOnly: true, isGlobal: true },
  { key: 'sharky', name: 'Sharky', chance: 0.5, reward: 4000, color: '#0ea5e9', glowColor: '#7dd3fc', diveOnly: true }
];

function getActiveDiveOptions() {
  const seasonalOptions = DIVE_OPTIONS.filter(option => !option.christmasOnly || isChristmasUpdateActive());
  const options = isHalloweenUpdateActive()
    ? seasonalOptions.map(option => option.key === '17-news' ? { ...option, chance: option.chance - 0.11 } : option)
    : seasonalOptions;
  return isHalloweenUpdateActive() ? [...options, ...HALLOWEEN_RARITIES] : options;
}

async function assignHalloweenSerial(rarityKey, inventory) {
  if (!HALLOWEEN_RARITIES.some(rarity => rarity.key === rarityKey)) return null;

  let serial;
  if (pool) {
    const result = await executeQuery(
      `INSERT INTO halloween_rarity_serials (rarity_key, last_serial) VALUES ($1, 1)
       ON CONFLICT (rarity_key) DO UPDATE SET last_serial = halloween_rarity_serials.last_serial + 1
       RETURNING last_serial`,
      [rarityKey]
    );
    serial = Number(result.rows[0].last_serial);
  } else {
    serial = (halloweenRaritySerials.get(rarityKey) || 0) + 1;
    halloweenRaritySerials.set(rarityKey, serial);
  }

  const serials = normalizeRecord(inventory.halloweenSerials);
  serials[rarityKey] = [...normalizeList(serials[rarityKey]), serial];
  inventory.halloweenSerials = serials;
  return serial;
}

const GLOBAL_RARITIES = [...new Map(
  [...CORE_RARITIES, ...DIVE_OPTIONS, ...HALLOWEEN_RARITIES]
    .filter(rarity => rarity.isGlobal)
    .map(rarity => [rarity.key, rarity])
).values()];
const POTION_CATALOG = {
  luck: { name: 'Luck Potion I', cost: 5000, multiplier: 2, duration: 120, effectKey: 'luck', effect: 'luck' },
  'luck-ii': { name: 'Luck Potion II', cost: 18000, multiplier: 3, duration: 120, effectKey: 'luck', effect: 'luck' },
  'luck-v': { name: 'Luck Potion V', cost: 0, multiplier: 5, duration: 120, effectKey: 'luck', effect: 'luck', craftOnly: true },
  coin: { name: 'Coin Potion', cost: 10000, multiplier: 2, duration: 120, effectKey: 'coin', effect: 'coins' },
  'coin-ii': { name: 'Coin Potion II', cost: 0, multiplier: 4, maxMultiplier: 99, duration: 120, effectKey: 'coin', effect: 'coins', craftOnly: true },
  'finn-potion': { name: 'Finn Potion', cost: 0, multiplier: 10, luckMultiplier: 99, duration: 120, effectKey: 'finn-potion', effect: 'coins and luck', craftOnly: true, rewardOnly: true },
  speed: { name: 'Speed Potion I', cost: 3500, multiplier: 2, duration: 90, effectKey: 'speed', effect: 'speed' },
};
const activeDiveSessions = new Map();
const pendingGlobalReveals = new Map();

function createGlobalRevealToken(username, rarity) {
  const token = crypto.randomBytes(24).toString('hex');
  pendingGlobalReveals.set(normalizeUsername(username), {
    token,
    rarityName: rarity.name,
    serialNumber: rarity.serialNumber || null,
    color: rarity.glowColor || rarity.color,
    expiresAt: Date.now() + 60000
  });
  return token;
}

function getShopRotation(timestamp = Date.now()) {
  const slot = Math.floor(timestamp / SHOP_ROTATION_INTERVAL_MS);
  const itemIndex = slot % ROTATING_SHOP_ITEMS.length;
  return {
    ...ROTATING_SHOP_ITEMS[itemIndex],
    itemIndex,
    slot,
    serverTime: timestamp,
    nextRestockAt: (slot + 1) * SHOP_ROTATION_INTERVAL_MS
  };
}

const TITLE_CATALOG = {
  owner: { name: '👑 Owner', color: '#fbbf24' },
  admin: { name: '🛡️ Admin', color: '#fb7185' },
  'birthday-boy': { name: '🎂 Birthday Boy', color: '#f472b6' },
  senior: { name: 'Senior', color: '#14b8a6' },
  'the-beginning': { name: 'The Beginning', color: '#d8b4fe' },
  'to-the-stars': { name: 'To the stars', color: '#e2e8f0' },
  'worlds-richest': { name: "World's Richest", color: '#cbd5e1' },
  veteran: { name: 'Veteran', color: '#2563eb' },
  millionaire: { name: 'Millionaire', color: '#4ade80' },
  portalmancer: { name: 'Portalmancer', color: '#a78bfa' },
  'locked-in': { name: 'Locked In', color: '#22d3ee' },
  'endless-frequency': { name: 'The Endless Frequency', color: '#60a5fa' },
  potato: { name: 'Potato', color: '#8b5a2b' },
  collector: { name: 'Rarity Collector', color: '#34d399' },
  'global-headliner': { name: 'Global Headliner', color: '#ec4899' },
  tidekeeper: { name: 'Tidekeeper', color: '#14b8a6' },
  blacksmith: { name: 'Blacksmith', color: '#b45309' },
  'halloween-2026': { name: 'Halloween 2026', color: '#f97316' },
  'multi-millionaire': { name: 'Multi-millionaire', color: '#eab308' },
  willpower: { name: 'Willpower', color: '#22c55e' },
  'this-is-my-year': { name: 'This is my year!', color: '#c084fc' },
  billionaire: { name: 'Billionaire', color: '#4f46e5' },
  'teachers-pet': { name: 'Teachers pet', color: '#facc15' },
};

function isAdministratorUser(user) {
  const username = String(user?.username || '').trim().toLowerCase();
  return Boolean(user?.is_admin || username === 'mr_fernanski' || username === 'testadmin');
}

function isOwnerUser(user) {
  return Boolean(user?.is_owner || ['mr_fernanski', 'testadmin'].includes(normalizeUsername(user?.username)));
}

function hasAdminPanelAccess(user) {
  return isAdministratorUser(user) || getUnlockedTitles(user).includes('admin');
}

async function recordAdminAudit(actor, action, target = '', details = '') {
  const record = {
    actor: String(actor || 'Unknown').slice(0, 32),
    action: String(action || 'Admin action').slice(0, 80),
    target: String(target || '').slice(0, 32),
    details: String(details || '').slice(0, 250),
    createdAt: new Date().toISOString()
  };
  try {
    if (pool) {
      await executeQuery(
        'INSERT INTO admin_audit_log (actor, action, target, details) VALUES ($1, $2, $3, $4)',
        [record.actor, record.action, record.target, record.details]
      );
      return;
    }
    inMemoryStore.adminAudit.unshift(record);
    inMemoryStore.adminAudit.length = Math.min(inMemoryStore.adminAudit.length, 200);
  } catch (error) {
    console.error('Admin audit write error:', error.message || error);
  }
}

function getUnlockedTitles(user) {
  const titles = new Set(normalizeList(user?.titles));
  const rarities = normalizeInventory(user?.inventory).rarities;
  const rarityTotal = Object.values(rarities).reduce((sum, count) => sum + (Number(count) || 0), 0);
  const hasGlobalDrop = GLOBAL_RARITIES.some(rarity => Number(rarities[rarity.key]) > 0);
  const hasHalloweenDrop = ['grim-reaper', 'pumpkin-baxter'].some(key => Number(rarities[key]) > 0);
  const spins = Number(user?.spins) || 0;
  const items = normalizeRecord(user?.items);

  if (isAdministratorUser(user)) titles.add('owner');
  if ((Number(user?.coins) || 0) >= 1000000) titles.add('millionaire');
  if ((Number(user?.coins) || 0) > 10000000) titles.add('multi-millionaire');
  if ((Number(user?.coins) || 0) >= 1000000000) titles.add('billionaire');
  if ((Number(user?.coins) || 0) >= 1000000000000) titles.add('worlds-richest');
  if (user?.portal_unlocked) titles.add('portalmancer');
  if (spins >= 1000) titles.add('locked-in');
  if (spins >= 5000) titles.add('endless-frequency');
  if (spins > 10000) titles.add('willpower');
  if (spins >= 26000) titles.add('this-is-my-year');
  if (spins >= 1000000) titles.add('to-the-stars');
  if ((Number(rarities['year-7']) || 0) >= 50 && (Number(rarities['year-8']) || 0) >= 50) titles.add('senior');
  if ((Number(rarities['lord-finn']) || 0) >= 3) titles.add('the-beginning');
  if ((Number(items.old_potato_sticker) || 0) >= 1) titles.add('potato');
  if (rarityTotal >= 10) titles.add('collector');
  if (hasGlobalDrop) titles.add('global-headliner');
  if (user?.sea_realm_unlocked) titles.add('tidekeeper');
  if (user?.forge_realm_unlocked) titles.add('blacksmith');
  if (hasHalloweenDrop) titles.add('halloween-2026');
  if (['mrs-joseph-mcglashan', 'mr-vaughan', 'mrs-bradley', 'mrs-croft'].every(key => Number(rarities[key]) > 0)) titles.add('teachers-pet');
  return [...titles].filter(title => Object.prototype.hasOwnProperty.call(TITLE_CATALOG, title));
}

function getChatBadge(user) {
  const titles = getUnlockedTitles(user);
  const titleId = user?.active_title && titles.includes(user.active_title)
    ? user.active_title
    : (isAdministratorUser(user) ? 'owner' : titles.includes('admin') ? 'admin' : null);
  const definition = titleId ? TITLE_CATALOG[titleId] : null;
  return { title: definition?.name || null, titleColor: definition?.color || '#7dd3fc' };
}

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

const activeEffectsStore = {};

function normalizeUsername(username) {
  return username ? username.trim().toLowerCase() : '';
}

function normalizeProgressionValue(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? Math.min(MAX_PROGRESSION_VALUE, Math.max(0, Math.floor(numeric))) : 0;
}

function addProgressionValue(currentValue, amount) {
  return normalizeProgressionValue(normalizeProgressionValue(currentValue) + Math.max(0, Math.floor(Number(amount) || 0)));
}

function removeExpiredEffects(username) {
  const key = normalizeUsername(username);
  const effects = activeEffectsStore[key] || {};
  Object.entries(effects).forEach(([effectType, effect]) => {
    if (Date.now() >= effect.endTime) {
      delete effects[effectType];
    }
  });
  activeEffectsStore[key] = effects;
  return effects;
}

function getUserActiveEffects(username) {
  const key = normalizeUsername(username);
  return removeExpiredEffects(key);
}

function setUserActiveEffect(username, effectType, data) {
  const key = normalizeUsername(username);
  const existing = activeEffectsStore[key] || {};
  const now = Date.now();
  const current = existing[effectType]?.endTime > now ? existing[effectType] : null;
  const remainingMs = current ? current.endTime - now : 0;
  const stackedMultiplier = Math.max(1, Number(current?.multiplier) || 1) * Math.max(1, Number(data.multiplier) || 1);
  const multiplierCap = Math.min(99, effectType === 'luck' || effectType === 'deep-luck'
    ? MAX_LUCK_EFFECT_MULTIPLIER
    : Math.max(MAX_STACKED_EFFECT_MULTIPLIER, Number(current?.maxMultiplier) || 0, Number(data.maxMultiplier) || 0));
  existing[effectType] = {
    ...data,
    multiplier: Math.min(multiplierCap, stackedMultiplier),
    maxMultiplier: multiplierCap,
    endTime: now + remainingMs + Math.max(0, Number(data.endTime) - now)
  };
  activeEffectsStore[key] = existing;
  return existing[effectType];
}

function getActiveEffectMultiplier(username, effectType) {
  const effect = getUserActiveEffects(username)[effectType];
  return effect && Date.now() < effect.endTime ? Math.min(99, Math.max(1, Number(effect.multiplier) || 1)) : 1;
}

function getLuckMultiplier(username, dimension = null) {
  if (getActiveEffectMultiplier(username, 'finn-luck') > 1) return 99;
  const activeEvent = getActiveGameEvent();
  const eventLuckMultiplier = activeEvent?.luckStartsAt && Date.now() < activeEvent.luckStartsAt
    ? 1
    : activeEvent?.luckMultiplier || 1;
  return Math.min(MAX_TOTAL_LUCK_MULTIPLIER, getActiveEffectMultiplier(username, 'luck')
    * getActiveEffectMultiplier(username, 'deep-luck')
    * (dimension === 'deep-sea' ? 4 : 1)
    * eventLuckMultiplier);
}

function computeSpinMultiplier() {
  return 1;
}

function selectWeightedOption(options, luckMultiplier = 1) {
  const normalizedLuckMultiplier = Math.max(1, Number(luckMultiplier) || 1);
  const weightFor = option => option.chance <= 20
    ? option.chance
    : option.chance / normalizedLuckMultiplier;
  const totalWeight = options.reduce((total, option) => total + weightFor(option), 0);
  const roll = Math.random() * totalWeight;
  let cursor = 0;
  const result = options.find(option => {
    cursor += weightFor(option);
    return roll <= cursor;
  }) || options[0];
  return {
    result,
    totalWeight,
    rollChance: (weightFor(result) / totalWeight) * 100
  };
}

function createDiveSession() {
  const positions = [];
  for (const y of [16, 50, 84]) {
    for (const x of [12, 37, 63, 88]) positions.push({ x, y });
  }
  for (let index = positions.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [positions[index], positions[swapIndex]] = [positions[swapIndex], positions[index]];
  }
  const nodes = positions.slice(0, 10).map(({ x, y }, index) => ({
    id: `signal-${index}-${crypto.randomBytes(3).toString('hex')}`,
    x: x + (Math.random() - 0.5) * 6,
    y: y + (Math.random() - 0.5) * 6,
    collected: false
  }));
  return { nodes, cooldownUntil: 0 };
}

function getDiveState(session) {
  return {
    nodes: session.nodes,
    remaining: session.nodes.filter(node => !node.collected).length,
    cooldownUntil: session.cooldownUntil
  };
}

async function executeQuery(text, params = []) {
  if (!pool) throw new Error('Database unavailable');
  return pool.query(text, params);
}

function parseJsonField(value, fallback) {
  if (value === null || value === undefined) return fallback;
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function normalizeRecord(value, fallback = {}) {
  const parsed = parseJsonField(value, fallback);
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : fallback;
}

function normalizeList(value) {
  const parsed = parseJsonField(value, []);
  return Array.isArray(parsed) ? parsed : [];
}

function normalizeInventory(value) {
  const inventory = normalizeRecord(value);
  const rarities = normalizeRecord(inventory.rarities);
  delete rarities['kayla-walters'];
  return { ...inventory, rarities };
}

async function findUser(username) {
  if (!username) return null;
  const normalized = username.trim();
  if (pool) {
    const result = await executeQuery('SELECT * FROM users WHERE username = $1', [normalized]);
    if (!result.rows.length) return null;
    const user = result.rows[0];
    const inventory = normalizeInventory(user.inventory);
    const potions = normalizeRecord(user.potions, { luck: 0, 'luck-ii': 0, coin: 0, speed: 0 });
    const items = normalizeRecord(user.items, { fragments: 0, clovers: 0, essence: 0, light_essence: 0, finn_energy: 0, molten_rock: 0, ancient_ore: 0, old_potato_sticker: 0, empty_vial: 0, treasure_chest: 0, event_controller: 0, x_ticket: 0, giant_present: 0, update_9_present_granted: false });
    const titles = getUnlockedTitles({ ...user, inventory });
    return {
      username: user.username,
      password: user.password,
      coins: Number(user.coins) || 0,
      spins: Number(user.spins) || 0,
      playtime_seconds: Number(user.playtime_seconds) || 0,
      inventory,
      achievements: normalizeList(user.achievements),
      potions,
      items,
      titles,
      redeemed_codes: normalizeList(user.redeemed_codes),
      portal_unlocked: true,
      active_title: user.active_title || null,
      created_at: user.created_at,
      last_login: user.last_login,
      rules_agreed_at: user.rules_agreed_at || null,
      is_admin: isAdministratorUser(user),
      is_owner: ['mr_fernanski', 'testadmin'].includes(normalizeUsername(user.username)) || normalizeList(user.titles).includes('owner'),
      is_banned: user.is_banned || false,
      ban_reason: user.ban_reason || '',
      sea_realm_unlocked: true,
      forge_realm_unlocked: true,
      rift_realm_unlocked: true
    };
  }
  const stored = inMemoryStore.users[normalized] || null;
  if (!stored) return null;
  return {
    ...stored,
      playtime_seconds: Number(stored.playtime_seconds) || 0,
    inventory: normalizeInventory(stored.inventory),
    achievements: normalizeList(stored.achievements),
    potions: normalizeRecord(stored.potions, { luck: 0, 'luck-ii': 0, coin: 0, speed: 0 }),
    items: normalizeRecord(stored.items, { fragments: 0, clovers: 0, essence: 0, light_essence: 0, finn_energy: 0, molten_rock: 0, ancient_ore: 0, old_potato_sticker: 0, empty_vial: 0, treasure_chest: 0, event_controller: 0, x_ticket: 0, giant_present: 0, update_9_present_granted: false }),
    titles: getUnlockedTitles(stored),
    redeemed_codes: normalizeList(stored.redeemed_codes),
    is_admin: isAdministratorUser(stored),
    is_owner: ['mr_fernanski', 'testadmin'].includes(normalizeUsername(stored.username)) || normalizeList(stored.titles).includes('owner'),
    is_banned: stored.is_banned || false,
    ban_reason: stored.ban_reason || '',
    portal_unlocked: true,
    active_title: stored.active_title || null,
    rules_agreed_at: stored.rules_agreed_at || null,
    sea_realm_unlocked: true,
    forge_realm_unlocked: true,
    rift_realm_unlocked: true
  };
}

async function saveUser(user) {
  const normalized = user.username.trim();
  if (pool) {
    const result = await executeQuery(
      `INSERT INTO users (username, password, coins, spins, inventory, achievements, potions, items, titles, redeemed_codes, active_title, portal_unlocked, sea_realm_unlocked, forge_realm_unlocked, rift_realm_unlocked, is_admin, created_at, last_login, playtime_seconds)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
       ON CONFLICT (username) DO NOTHING
       RETURNING username`,
      [
        normalized,
        user.password,
        user.coins,
        user.spins,
        JSON.stringify(user.inventory),
        JSON.stringify(user.achievements),
        JSON.stringify(user.potions || { luck: 0, 'luck-ii': 0, coin: 0, speed: 0 }),
        JSON.stringify(user.items || { fragments: 0, clovers: 0, essence: 0, molten_rock: 0, ancient_ore: 0, old_potato_sticker: 0, empty_vial: 0, treasure_chest: 0, event_controller: 0, x_ticket: 0, giant_present: 0, update_9_present_granted: false }),
        JSON.stringify(user.titles || []),
        JSON.stringify(user.redeemed_codes || []),
        user.active_title || null,
        user.portal_unlocked || false,
        user.sea_realm_unlocked || false,
        user.forge_realm_unlocked || false,
        user.rift_realm_unlocked || false,
        user.is_admin,
        user.created_at || new Date().toISOString(),
        user.last_login || new Date().toISOString(),
        Number(user.playtime_seconds) || 0
      ]
    );
    return result.rowCount === 1;
  }
  if (inMemoryStore.users[normalized]) return false;
  inMemoryStore.users[normalized] = user;
  return true;
}

async function updateUser(username, updates) {
  const normalized = username.trim();
  if (pool) {
    const keys = Object.keys(updates);
    const values = keys.map(key => updates[key]);
    const setClause = keys.map((key, index) => `${key} = $${index + 1}`).join(', ');
    const query = `UPDATE users SET ${setClause} WHERE username = $${keys.length + 1}`;
    await executeQuery(query, [...values, normalized]);
    return;
  }
  const existing = inMemoryStore.users[normalized] || {};
  inMemoryStore.users[normalized] = { ...existing, ...updates };
}

async function ensureUpdateNinePresent(username, user) {
  const usernameKey = normalizeUsername(username);
  if (user.items?.update_9_present_granted || updateNinePresentGrantsInFlight.has(usernameKey)) return user;
  updateNinePresentGrantsInFlight.add(usernameKey);
  try {
    if (pool) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const result = await client.query('SELECT items FROM users WHERE username = $1 FOR UPDATE', [username]);
        const items = normalizeRecord(result.rows[0]?.items);
        if (!items.update_9_present_granted) {
          items.giant_present = (Number(items.giant_present) || 0) + 1;
          items.update_9_present_granted = true;
          await client.query('UPDATE users SET items = $1 WHERE username = $2', [JSON.stringify(items), username]);
        }
        await client.query('COMMIT');
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    } else {
      const stored = inMemoryStore.users[username];
      if (stored) {
        const items = normalizeRecord(stored.items);
        if (!items.update_9_present_granted) {
          items.giant_present = (Number(items.giant_present) || 0) + 1;
          items.update_9_present_granted = true;
          stored.items = items;
        }
      }
    }
    return await findUser(username) || user;
  } finally {
    updateNinePresentGrantsInFlight.delete(usernameKey);
  }
}

async function recordPlayerPlaytime(username, now = Date.now(), flush = false) {
  const key = normalizeUsername(username);
  const lastTick = playtimeLastTick.get(key);
  if (!key || !Number.isFinite(lastTick) || playtimeWritesInFlight.has(key)) return;
  const elapsedSeconds = Math.floor((now - lastTick) / 1000);
  if (elapsedSeconds < 1 || (!flush && elapsedSeconds < 10)) return;
  playtimeWritesInFlight.add(key);
  playtimeLastTick.set(key, lastTick + elapsedSeconds * 1000);
  try {
    const user = await findUser(username);
    if (user) {
      const totalSeconds = (Number(user.playtime_seconds) || 0) + elapsedSeconds;
      await updateUser(username, { playtime_seconds: totalSeconds });
      io.to(`user:${key}`).emit('playtime-update', { seconds: totalSeconds });
    }
  } finally {
    playtimeWritesInFlight.delete(key);
  }
}

async function claimLimitedCode(code, username, maxUses, updates) {
  const accountUsername = username.trim();
  if (!pool) {
    const claims = limitedCodeClaims.get(code) || new Set();
    if (claims.has(accountUsername)) return { status: 'already-used' };
    if (claims.size >= maxUses) return { status: 'exhausted' };
    claims.add(accountUsername);
    limitedCodeClaims.set(code, claims);
    try {
      await updateUser(username, updates);
      return { status: 'claimed', remaining: Math.max(0, maxUses - claims.size) };
    } catch (error) {
      claims.delete(accountUsername);
      throw error;
    }
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1)::bigint)', [code]);
    const usage = await client.query('SELECT COUNT(*)::int AS uses FROM limited_code_redemptions WHERE code = $1', [code]);
    const priorClaim = await client.query('SELECT 1 FROM limited_code_redemptions WHERE code = $1 AND username = $2', [code, accountUsername]);
    if (priorClaim.rowCount) {
      await client.query('ROLLBACK');
      return { status: 'already-used' };
    }
    if (usage.rows[0].uses >= maxUses) {
      await client.query('ROLLBACK');
      return { status: 'exhausted' };
    }

    await client.query('INSERT INTO limited_code_redemptions (code, username) VALUES ($1, $2)', [code, accountUsername]);
    const keys = Object.keys(updates);
    const values = keys.map(key => updates[key]);
    const setClause = keys.map((key, index) => `${key} = $${index + 1}`).join(', ');
    await client.query(`UPDATE users SET ${setClause} WHERE username = $${keys.length + 1}`, [...values, username.trim()]);
    await client.query('COMMIT');
    return { status: 'claimed', remaining: Math.max(0, maxUses - usage.rows[0].uses - 1) };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function ensureDatabase() {
  if (!pool) {
    if (IS_PRODUCTION) {
      throw new Error('Neon database is required in production. Configure NEON_DATABASE_URL or DATABASE_URL.');
    }
    return;
  }
  await executeQuery(`
    CREATE TABLE IF NOT EXISTS users (
      username TEXT PRIMARY KEY,
      password TEXT NOT NULL,
      coins BIGINT NOT NULL DEFAULT 0,
      spins BIGINT NOT NULL DEFAULT 0,
      inventory JSONB NOT NULL DEFAULT '{}'::jsonb,
      achievements JSONB NOT NULL DEFAULT '[]'::jsonb,
      is_admin BOOLEAN NOT NULL DEFAULT false,
      potions JSONB NOT NULL DEFAULT '{"luck":0,"luck-ii":0,"speed":0}'::jsonb,
      items JSONB NOT NULL DEFAULT '{"fragments":0,"clovers":0,"essence":0,"light_essence":0,"finn_energy":0,"molten_rock":0,"ancient_ore":0,"old_potato_sticker":0,"empty_vial":0,"treasure_chest":0,"event_controller":0,"x_ticket":0,"giant_present":0,"update_9_present_granted":false}'::jsonb,
      titles JSONB NOT NULL DEFAULT '[]'::jsonb,
      redeemed_codes JSONB NOT NULL DEFAULT '[]'::jsonb,
      active_title TEXT,
      portal_unlocked BOOLEAN NOT NULL DEFAULT true,
      sea_realm_unlocked BOOLEAN NOT NULL DEFAULT true,
      forge_realm_unlocked BOOLEAN NOT NULL DEFAULT true,
      rift_realm_unlocked BOOLEAN NOT NULL DEFAULT true,
      is_banned BOOLEAN NOT NULL DEFAULT false,
      ban_reason TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_login TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      playtime_seconds BIGINT NOT NULL DEFAULT 0
    )
  `);
  await executeQuery(`
    CREATE TABLE IF NOT EXISTS chat_messages (
      id BIGSERIAL PRIMARY KEY,
      username TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      title TEXT,
      title_color TEXT NOT NULL DEFAULT '#7dd3fc',
      system BOOLEAN NOT NULL DEFAULT false,
      is_global BOOLEAN NOT NULL DEFAULT false,
      is_announcement BOOLEAN NOT NULL DEFAULT false,
      reply_to_username TEXT,
      reply_to_message TEXT,
      attachment_data TEXT,
      profile_data TEXT,
      is_admin_chat BOOLEAN NOT NULL DEFAULT false
    )
  `);
  await executeQuery(`
    CREATE TABLE IF NOT EXISTS inbox_messages (
      id BIGSERIAL PRIMARY KEY,
      sender TEXT NOT NULL REFERENCES users(username) ON DELETE CASCADE,
      recipient TEXT NOT NULL REFERENCES users(username) ON DELETE CASCADE,
      message TEXT NOT NULL DEFAULT '',
      gift_type TEXT,
      gift_key TEXT,
      gift_amount BIGINT NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      read_at TIMESTAMPTZ,
      claimed_at TIMESTAMPTZ
    )
  `);
  await executeQuery('ALTER TABLE inbox_messages ADD COLUMN IF NOT EXISTS claimed_at TIMESTAMPTZ');
  await executeQuery('ALTER TABLE inbox_messages ALTER COLUMN gift_amount TYPE BIGINT USING gift_amount::BIGINT');
  await executeQuery('CREATE INDEX IF NOT EXISTS inbox_messages_recipient_idx ON inbox_messages (recipient, created_at DESC)');
  await executeQuery(`
    CREATE TABLE IF NOT EXISTS limited_code_redemptions (
      code TEXT NOT NULL,
      username TEXT NOT NULL REFERENCES users(username) ON DELETE CASCADE,
      redeemed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (code, username)
    )
  `);
  await executeQuery(`
    CREATE TABLE IF NOT EXISTS halloween_rarity_serials (
      rarity_key TEXT PRIMARY KEY,
      last_serial INTEGER NOT NULL DEFAULT 0
    )
  `);
  await executeQuery(`
    CREATE TABLE IF NOT EXISTS app_settings (
      setting_key TEXT PRIMARY KEY,
      setting_value JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await executeQuery(`
    CREATE TABLE IF NOT EXISTS admin_audit_log (
      id BIGSERIAL PRIMARY KEY,
      actor TEXT NOT NULL,
      action TEXT NOT NULL,
      target TEXT NOT NULL DEFAULT '',
      details TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await executeQuery('CREATE INDEX IF NOT EXISTS admin_audit_log_created_at_idx ON admin_audit_log (created_at DESC)');
  await executeQuery(`
    ALTER TABLE users
      ADD COLUMN IF NOT EXISTS coins BIGINT NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS spins BIGINT NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS inventory JSONB NOT NULL DEFAULT '{"rarities":{}}'::jsonb,
      ADD COLUMN IF NOT EXISTS achievements JSONB NOT NULL DEFAULT '[]'::jsonb,
      ADD COLUMN IF NOT EXISTS is_admin BOOLEAN NOT NULL DEFAULT false,
      ADD COLUMN IF NOT EXISTS potions JSONB NOT NULL DEFAULT '{"luck":0,"luck-ii":0,"speed":0}'::jsonb,
      ADD COLUMN IF NOT EXISTS items JSONB NOT NULL DEFAULT '{"fragments":0,"clovers":0,"essence":0,"light_essence":0,"finn_energy":0,"molten_rock":0,"ancient_ore":0,"old_potato_sticker":0,"empty_vial":0,"treasure_chest":0,"event_controller":0,"x_ticket":0,"giant_present":0,"update_9_present_granted":false}'::jsonb,
      ADD COLUMN IF NOT EXISTS titles JSONB NOT NULL DEFAULT '[]'::jsonb,
      ADD COLUMN IF NOT EXISTS redeemed_codes JSONB NOT NULL DEFAULT '[]'::jsonb,
      ADD COLUMN IF NOT EXISTS active_title TEXT,
      ADD COLUMN IF NOT EXISTS portal_unlocked BOOLEAN NOT NULL DEFAULT true,
      ADD COLUMN IF NOT EXISTS sea_realm_unlocked BOOLEAN NOT NULL DEFAULT true,
      ADD COLUMN IF NOT EXISTS forge_realm_unlocked BOOLEAN NOT NULL DEFAULT true,
      ADD COLUMN IF NOT EXISTS rift_realm_unlocked BOOLEAN NOT NULL DEFAULT true,
      ADD COLUMN IF NOT EXISTS is_banned BOOLEAN NOT NULL DEFAULT false,
      ADD COLUMN IF NOT EXISTS ban_reason TEXT NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      ADD COLUMN IF NOT EXISTS last_login TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      ADD COLUMN IF NOT EXISTS playtime_seconds BIGINT NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS rules_agreed_at TIMESTAMPTZ
  `);
  await executeQuery(`
    ALTER TABLE users
      ALTER COLUMN coins TYPE BIGINT USING coins::BIGINT,
      ALTER COLUMN spins TYPE BIGINT USING spins::BIGINT
  `);
  await executeQuery(`
    ALTER TABLE users
      ALTER COLUMN portal_unlocked SET DEFAULT true,
      ALTER COLUMN sea_realm_unlocked SET DEFAULT true,
      ALTER COLUMN forge_realm_unlocked SET DEFAULT true,
      ALTER COLUMN rift_realm_unlocked SET DEFAULT true
  `);
  await executeQuery(`
    UPDATE users SET portal_unlocked = true, sea_realm_unlocked = true,
      forge_realm_unlocked = true, rift_realm_unlocked = true
  `);
  await executeQuery(`
    ALTER TABLE chat_messages
      ADD COLUMN IF NOT EXISTS title TEXT,
      ADD COLUMN IF NOT EXISTS title_color TEXT NOT NULL DEFAULT '#7dd3fc',
      ADD COLUMN IF NOT EXISTS system BOOLEAN NOT NULL DEFAULT false,
      ADD COLUMN IF NOT EXISTS is_global BOOLEAN NOT NULL DEFAULT false,
      ADD COLUMN IF NOT EXISTS is_announcement BOOLEAN NOT NULL DEFAULT false,
      ADD COLUMN IF NOT EXISTS reply_to_username TEXT,
      ADD COLUMN IF NOT EXISTS reply_to_message TEXT,
      ADD COLUMN IF NOT EXISTS attachment_data TEXT,
      ADD COLUMN IF NOT EXISTS profile_data TEXT,
      ADD COLUMN IF NOT EXISTS is_admin_chat BOOLEAN NOT NULL DEFAULT false
  `);
  await executeQuery('CREATE INDEX IF NOT EXISTS chat_messages_created_at_idx ON chat_messages (created_at DESC)');
  await executeQuery("UPDATE users SET inventory = inventory #- ARRAY['rarities', 'kayla-walters'] WHERE inventory ? 'rarities' AND (inventory->'rarities') ? 'kayla-walters'");
}

const GAME_EVENTS = {
    'confetti-party': {
      title: 'Confetti Party',
      coinMultiplier: 2.5,
      bonusCoins: 400,
      durationSeconds: 300,
      rewardSummary: '2.5× coins · +400 coins per roll',
      description: 'Confetti celebration, 2.5× coins, and +400 coins per roll while active'
    },
    'festive-time': {
      title: 'Festive Time',
      coinMultiplier: 25,
      luckMultiplier: 25,
      durationSeconds: 300,
      panelOnly: true,
      rewardSummary: '25× luck · 25× coins',
      description: 'A festive snowfall and presents bring 25× luck and 25× coins while active'
    },
    'year-8-graduation': {
      title: 'Year 8 Graduation',
      coinMultiplier: 3,
      bonusCoins: 2500,
      luckMultiplier: 3,
      durationSeconds: 60,
      panelOnly: true,
      rewardSummary: '3× luck · 3× coins · +2,500 coins per roll · one X Ticket for every player',
      description: 'A one-minute send-off with fireworks, a farewell message, boosted rolls, and an X Ticket for every player'
    },
    blackhole: {
      title: 'Blackhole',
      coinMultiplier: 3,
      bonusCoins: 500,
      luckMultiplier: 3,
      durationSeconds: 60,
      ownerOnly: true,
      rewardSummary: '3× luck · 3× coins · +500 coins per roll · 1 Light Essence + 2,500 coins at close',
      description: 'A singularity grants 3× luck, 3× coins, +500 per roll, and a closing reward of Light Essence plus 2,500 coins'
    },
    'nuclear-fallout': {
      title: 'Nuclear Fallout',
      coinMultiplier: 6,
      bonusCoins: 2000,
      luckMultiplier: 5,
      luckStartsAfterSeconds: 4,
      durationSeconds: 30,
      ownerOnly: true,
      rewardSummary: '6× coins · +2,000 coins per roll · 5× luck after radioactive rain begins',
      description: 'Nuclear Fallout grants 6× coins and +2,000 per roll; 5× luck begins when radioactive rain starts'
    },
  'starlight-surge': {
    title: 'Starlight Surge',
    coinMultiplier: 2.5,
    bonusCoins: 0,
    luckMultiplier: 3,
    durationSeconds: 300,
    rewardSummary: '3× luck · 2.5× coins',
    description: '3× luck and 2.5× coins while active'
  },
  'meteor-shower': {
    title: 'Meteor Shower',
    coinMultiplier: 3.5,
    bonusCoins: 400,
    durationSeconds: 300,
    rewardSummary: '3.5× coins · +400 coins per roll',
    description: 'Three meteor waves, 3.5× coins, and +400 coins per roll while active'
  },
  'abyssal-resonance': {
    title: 'Abyssal Resonance',
    coinMultiplier: 2.5,
    bonusCoins: 400,
    luckMultiplier: 4,
    durationSeconds: 300,
    rewardSummary: '4× luck · 2.5× coins · +400 coins per roll',
    description: '4× luck, 2.5× coins, and +400 coins per roll while active'
  },
  'prismfall': {
    title: 'Prismfall',
    coinMultiplier: 2,
    bonusCoins: 350,
    luckMultiplier: 5,
    durationSeconds: 300,
    panelOnly: true,
    rewardSummary: '5× luck · 2× coins · +350 coins per roll',
    description: '5× luck, 2× coins, and +350 coins per roll while active'
  },
  'gravity-well': {
    title: 'Gravity Well',
    coinMultiplier: 5,
    bonusCoins: 500,
    durationSeconds: 300,
    panelOnly: true,
    rewardSummary: '5× coins · +500 coins per roll',
    description: '5× coins and +500 coins per roll as gravity bends the star map'
  }
};

let activeGameEvent = null;
let activeGameEventTimeout = null;
const YEAR_8_EVENT_UNLOCK_AT = Date.parse('2026-12-09T11:00:00.000Z');

function isYear8EventUnlocked(now = Date.now()) {
  return now >= YEAR_8_EVENT_UNLOCK_AT;
}

async function awardXTicketToAllPlayers() {
  if (pool) {
    await executeQuery(`
      UPDATE users
      SET items = jsonb_set(
        CASE WHEN jsonb_typeof(items) = 'object' THEN items ELSE '{}'::jsonb END,
        '{x_ticket}',
        to_jsonb(
          CASE WHEN COALESCE(items->>'x_ticket', '') ~ '^[0-9]+$'
            THEN (items->>'x_ticket')::BIGINT
            ELSE 0
          END + 1
        ),
        true
      )
    `);
  } else {
    for (const storedUser of Object.values(inMemoryStore.users)) {
      const items = normalizeRecord(storedUser.items);
      items.x_ticket = (Number(items.x_ticket) || 0) + 1;
      storedUser.items = items;
    }
  }
  io.emit('year-8-ticket-awarded');
}
let adminHeadline = { active: false, text: '', label: 'NOTICE', detail: '', color: '#eff6ff', speed: 18 };

function normalizeAdminHeadline(value) {
  const text = String(value?.text || '').trim().slice(0, 220);
  const label = String(value?.label || 'NOTICE').trim().slice(0, 36) || 'NOTICE';
  const detail = String(value?.detail || '').trim().slice(0, 120);
  const requestedColor = String(value?.color || '').trim();
  const color = /^#[0-9a-f]{6}$/i.test(requestedColor) ? requestedColor : '#eff6ff';
  const speed = Math.min(36, Math.max(10, Math.round(Number(value?.speed) || 18)));
  return { active: Boolean(value?.active && text), text, label, detail, color, speed };
}

async function loadAdminHeadline() {
  let storedValue = null;
  if (pool) {
    const result = await executeQuery('SELECT setting_value FROM app_settings WHERE setting_key = $1', ['admin_headline']);
    storedValue = result.rows[0]?.setting_value || null;
  } else {
    try {
      const settings = JSON.parse(await fs.readFile(LOCAL_SETTINGS_PATH, 'utf8'));
      storedValue = settings.adminHeadline || null;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  if (storedValue) adminHeadline = normalizeAdminHeadline(storedValue);
}

async function persistAdminHeadline() {
  if (pool) {
    await executeQuery(
      'INSERT INTO app_settings (setting_key, setting_value, updated_at) VALUES ($1, $2::jsonb, NOW()) ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = NOW()',
      ['admin_headline', JSON.stringify(adminHeadline)]
    );
    return;
  }

  let settings = {};
  try {
    settings = JSON.parse(await fs.readFile(LOCAL_SETTINGS_PATH, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  settings.adminHeadline = adminHeadline;
  const temporaryPath = `${LOCAL_SETTINGS_PATH}.${process.pid}.tmp`;
  await fs.writeFile(temporaryPath, JSON.stringify(settings), 'utf8');
  await fs.rename(temporaryPath, LOCAL_SETTINGS_PATH);
}

function endActiveGameEvent() {
  if (!activeGameEvent) return;
  const endedEvent = activeGameEvent;
  activeGameEvent = null;
  clearTimeout(activeGameEventTimeout);
  activeGameEventTimeout = null;
  io.emit('theme-event', {
    eventName: endedEvent.eventName,
    title: endedEvent.title,
    initiatedBy: endedEvent.initiatedBy,
    active: false,
    endedAt: new Date().toISOString()
  });
  if (endedEvent.eventName === 'blackhole') grantBlackholeRewards().catch(error => console.error('Blackhole reward error:', error.message || error));
}

async function grantBlackholeRewards() {
  const sockets = await io.fetchSockets();
  const usernames = new Map();
  sockets.forEach(socket => {
    const username = socket.request?.session?.username;
    if (username) usernames.set(normalizeUsername(username), username);
  });
  for (const username of usernames.values()) {
    const user = await findUser(username);
    if (!user) continue;
    const items = normalizeRecord(user.items);
    items.light_essence = (Number(items.light_essence) || 0) + 1;
    const coins = addProgressionValue(user.coins, 2500);
    await updateUser(username, { items: JSON.stringify(items), coins });
    const updatedUser = await findUser(username);
    io.to(`user:${normalizeUsername(username)}`).emit('blackhole-reward', { item: 'Light Essence', amount: 1, user: sanitizeUser(updatedUser) });
  }
}

const FINN_HOURLY_REWARDS = [
  { kind: 'coins', name: 'Coins', min: 50000, max: 250000 },
  { kind: 'item', key: 'fragments', name: 'Portal Fragments', min: 2, max: 6 },
  { kind: 'item', key: 'light_essence', name: 'Light Essence', min: 1, max: 2 },
  { kind: 'item', key: 'event_controller', name: 'Event Controller', min: 1, max: 2 },
  { kind: 'potion', key: 'coin-ii', name: 'Coin Potion II', min: 1, max: 2 },
  { kind: 'potion', key: 'luck-v', name: 'Luck Potion V', min: 1, max: 2 },
  { kind: 'potion', key: 'finn-potion', name: 'Finn Potion', min: 1, max: 1 },
  { kind: 'rarity', key: 'lord-finn', name: 'Lord Finn', min: 1, max: 1 }
];

async function runFinnHourlyEvent() {
  const startedAt = new Date().toISOString();
  io.emit('finn-hourly-event', {
    startedAt,
    dialogue: [
      'A tear opens behind the gateway. Lord Finn steps through, carrying gifts before the darkness can follow.',
      'The third realm flickers. Finn appears for one hour, placing a reward in each traveler’s hands.',
      'A violet signal floods the portal. Lord Finn arrives with a gift and a warning: the thing is getting closer.'
    ][Math.floor(Math.random() * 3)]
  });

  const sockets = await io.fetchSockets();
  const onlineUsers = new Map();
  sockets.forEach(socket => {
    const username = socket.request?.session?.username;
    if (username) onlineUsers.set(normalizeUsername(username), username);
  });

  for (const username of onlineUsers.values()) {
    try {
      const user = await findUser(username);
      if (!user) continue;
      const choice = FINN_HOURLY_REWARDS[Math.floor(Math.random() * FINN_HOURLY_REWARDS.length)];
      const amount = choice.min + Math.floor(Math.random() * (choice.max - choice.min + 1));
      const reward = { kind: choice.kind, key: choice.key || null, name: choice.name, amount };
      const updates = {};
      if (choice.kind === 'coins') {
        updates.coins = addProgressionValue(user.coins, amount);
        reward.amount = updates.coins - normalizeProgressionValue(user.coins);
      } else if (choice.kind === 'item') {
        const items = normalizeRecord(user.items);
        items[choice.key] = (Number(items[choice.key]) || 0) + amount;
        updates.items = JSON.stringify(items);
      } else if (choice.kind === 'potion') {
        const potions = normalizeRecord(user.potions);
        potions[choice.key] = (Number(potions[choice.key]) || 0) + amount;
        updates.potions = JSON.stringify(potions);
      } else if (choice.kind === 'rarity') {
        const inventory = normalizeInventory(user.inventory);
        inventory.rarities[choice.key] = (Number(inventory.rarities[choice.key]) || 0) + amount;
        updates.inventory = JSON.stringify(inventory);
      }
      await updateUser(username, updates);
      const updatedUser = await findUser(username);
      io.to(`user:${normalizeUsername(username)}`).emit('finn-hourly-reward', {
        startedAt,
        reward,
        user: sanitizeUser(updatedUser)
      });
    } catch (error) {
      console.error(`Hourly Lord Finn reward failed for ${username}:`, error.message || error);
    }
  }
}

function scheduleFinnHourlyEvent() {
  const remaining = 60 * 60 * 1000 - (Date.now() % (60 * 60 * 1000));
  const timer = setTimeout(async () => {
    try {
      await runFinnHourlyEvent();
    } catch (error) {
      console.error('Hourly Lord Finn event error:', error.message || error);
    }
    scheduleFinnHourlyEvent();
  }, remaining);
  timer.unref?.();
}

function getActiveGameEvent() {
  if (activeGameEvent?.expiresAt && Date.now() >= activeGameEvent.expiresAt) {
    endActiveGameEvent();
  }
  return activeGameEvent;
}

function startGameEvent(eventName, initiatedBy, durationOverrideSeconds = null, source = 'panel') {
  const config = GAME_EVENTS[eventName];
  if (!config) return null;
  endActiveGameEvent();
  const durationSeconds = eventName === 'year-8-graduation'
    ? 60
    : source === 'panel'
    ? null
    : Number.isFinite(Number(durationOverrideSeconds)) && Number(durationOverrideSeconds) > 0
      ? Math.min(1800, Math.floor(Number(durationOverrideSeconds)))
      : config.durationSeconds;
  const startedAt = Date.now();
  activeGameEvent = {
    eventName,
    title: config.title,
    initiatedBy,
    source,
    durationSeconds,
    luckStartsAt: config.luckMultiplier
      ? startedAt + (Number(config.luckStartsAfterSeconds) || 0) * 1000
      : null,
    coinMultiplier: Math.min(99, Number(config.coinMultiplier) || 1),
    bonusCoins: config.bonusCoins,
    luckMultiplier: Math.min(99, Number(config.luckMultiplier) || 1),
    rewardSummary: config.rewardSummary,
    description: config.description,
    startedAt: new Date(startedAt).toISOString(),
    expiresAt: durationSeconds ? startedAt + durationSeconds * 1000 : null
  };
  io.emit('theme-event', { ...activeGameEvent, active: true });
  if (durationSeconds) {
    activeGameEventTimeout = setTimeout(endActiveGameEvent, durationSeconds * 1000);
    activeGameEventTimeout.unref?.();
  }
  return activeGameEvent;
}

function stopGameEvent(eventName) {
  if (!activeGameEvent || activeGameEvent.eventName !== eventName) return false;
  endActiveGameEvent();
  return true;
}

let connectedUsers = 0;

async function getRecentChatMessages(limit = 60, globalOnly = null) {
  if (pool) {
    const result = await executeQuery(
      `SELECT id, username, message, created_at, title, title_color, system, is_global, is_announcement, reply_to_username, reply_to_message, attachment_data, profile_data
       FROM chat_messages WHERE is_admin_chat = false${globalOnly === null ? '' : ' AND is_global = $1'}
       ORDER BY created_at DESC LIMIT $${globalOnly === null ? 1 : 2}`,
      globalOnly === null ? [limit] : [globalOnly, limit]
    );
    return result.rows.reverse().map(row => ({
      id: row.id,
      username: row.username,
      message: row.message,
      title: row.title,
      titleColor: row.title_color || '#7dd3fc',
      timestamp: row.created_at,
      system: row.system || false,
      isGlobalDrop: row.is_global || false,
      isAnnouncement: row.is_announcement || false,
      attachment: row.attachment_data ? JSON.parse(row.attachment_data) : null,
      profile: row.profile_data ? JSON.parse(row.profile_data) : null,
      replyTo: row.reply_to_username && row.reply_to_message
        ? { username: row.reply_to_username, message: row.reply_to_message }
        : null
    }));
  }
  return inMemoryStore.chatMessages
    .filter(message => !message.isAdminChat && (globalOnly === null || Boolean(message.isGlobalDrop) === globalOnly))
    .slice(-limit);
}

async function getRecentAdminChatMessages(limit = 100) {
  if (pool) {
    const result = await executeQuery(
      `SELECT id, username, message, created_at, title, title_color, attachment_data
       FROM chat_messages WHERE is_admin_chat = true
       ORDER BY created_at DESC LIMIT $1`,
      [limit]
    );
    return result.rows.reverse().map(row => ({
      id: row.id,
      username: row.username,
      message: row.message,
      timestamp: row.created_at,
      title: row.title,
      titleColor: row.title_color || '#7dd3fc',
      attachment: row.attachment_data ? JSON.parse(row.attachment_data) : null
    }));
  }
  return inMemoryStore.adminChatMessages.slice(-limit);
}

async function getGlobalRarityCounts() {
  const users = pool
    ? (await executeQuery('SELECT inventory FROM users')).rows
    : Object.values(inMemoryStore.users);
  const counts = Object.fromEntries(GLOBAL_RARITIES.map(rarity => [rarity.key, 0]));
  users.forEach(user => {
    const rarities = normalizeInventory(user.inventory).rarities;
    GLOBAL_RARITIES.forEach(rarity => {
      counts[rarity.key] += Number(rarities[rarity.key]) || 0;
    });
  });
  return GLOBAL_RARITIES.map(rarity => ({ ...rarity, obtained: counts[rarity.key] }));
}

function normalizeChatReply(replyTo) {
  if (!replyTo || typeof replyTo !== 'object') return null;
  const replyUsername = String(replyTo.username || '').trim().slice(0, 32);
  const replyMessage = String(replyTo.message || '').trim().slice(0, 240);
  return replyUsername && replyMessage ? { username: replyUsername, message: replyMessage } : null;
}

function validateChatAttachment(attachment, canAttach) {
  if (attachment == null) return { attachment: null };
  const allowedTypes = canAttach
    ? new Set([...CHAT_IMAGE_TYPES, 'application/pdf', 'text/plain'])
    : CHAT_IMAGE_TYPES;
  const type = String(attachment?.type || '').toLowerCase();
  const data = String(attachment?.data || '');
  if (!allowedTypes.has(type) || !data.startsWith(`data:${type};base64,`)) {
    return { error: canAttach ? 'Choose a supported image, PDF, or text file.' : 'Players may attach images only.' };
  }
  const encoded = data.slice(data.indexOf(',') + 1);
  if (!encoded || !/^[a-z0-9+/]+={0,2}$/i.test(encoded)) {
    return { error: 'Attachments must be smaller than 480 KB.' };
  }
  if (type.startsWith('image/')) {
    if (!getValidatedInlineImage(data, CHAT_IMAGE_TYPES, CHAT_ATTACHMENT_MAX_BYTES)) {
      return { error: 'Choose a valid image smaller than 480 KB.' };
    }
  } else {
    const bytes = Buffer.from(encoded, 'base64');
    const validDocument = bytes.length > 0
      && bytes.length <= CHAT_ATTACHMENT_MAX_BYTES
      && bytes.toString('base64') === encoded
      && (type === 'application/pdf'
        ? bytes.subarray(0, 5).toString('ascii') === '%PDF-'
        : !bytes.includes(0));
    if (!validDocument) return { error: 'Attachments must be smaller than 480 KB and match their file type.' };
  }
  return {
    attachment: {
      name: String(attachment.name || 'attachment').replace(/[\\/\u0000-\u001f]/g, '_').slice(0, 100),
      type,
      data
    }
  };
}

function containsProfanity(message) {
  const normalized = String(message || '').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[0]/g, 'o')
    .replace(/[1!|]/g, 'i')
    .replace(/[3]/g, 'e')
    .replace(/[4@]/g, 'a')
    .replace(/[5$]/g, 's')
    .replace(/[7]/g, 't');
  const blockedWords = ['wtf', 'fuck', 'fucker', 'fucking', 'shit', 'shitty', 'bitch', 'bastard', 'ass', 'asshole', 'arse', 'arsehole', 'damn', 'crap', 'dick', 'pussy', 'cunt', 'motherfucker', 'jackass'];
  return blockedWords.some(word => {
    const spacedWord = word.split('').join('[^a-z0-9]*');
    return new RegExp(`(?:^|[^a-z0-9])${spacedWord}(?:$|[^a-z0-9])`, 'i').test(normalized);
  });
}

function warnForProfanity(username) {
  io.emit('chat-moderation-warning', {
    username: String(username || 'Player').slice(0, 32),
    message: 'Do not do it again.',
    timestamp: new Date().toISOString()
  });
}

async function saveChatMessage(username, message, title = null, titleColor = '#7dd3fc', system = false, isGlobalDrop = false, isAnnouncement = false, replyTo = null, attachment = null, isAdminChat = false) {
  const sender = !system && username ? await findUser(username) : null;
  const record = {
    id: null,
    username: username || 'Guest',
    message,
    title,
    titleColor,
    timestamp: new Date().toISOString(),
    system,
    isGlobalDrop,
    isAnnouncement,
    replyTo: normalizeChatReply(replyTo),
    profile: sender ? getPublicProfile(sender) : null,
    attachment,
    isAdminChat
  };

  if (pool) {
    const result = await executeQuery(
      'INSERT INTO chat_messages (username, message, title, title_color, system, is_global, is_announcement, reply_to_username, reply_to_message, attachment_data, profile_data, is_admin_chat) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id',
      [record.username, record.message, title, titleColor, system, isGlobalDrop, isAnnouncement, record.replyTo?.username || null, record.replyTo?.message || null, attachment ? JSON.stringify(attachment) : null, record.profile ? JSON.stringify(record.profile) : null, isAdminChat]
    );
    record.id = result.rows[0].id;
  } else {
    record.id = crypto.randomUUID();
    const messages = isAdminChat ? inMemoryStore.adminChatMessages : inMemoryStore.chatMessages;
    messages.push(record);
    const maxMessages = isAdminChat ? 100 : 200;
    if (messages.length > maxMessages) {
      messages.shift();
    }
  }

  return record;
}

async function clearChatHistory() {
  if (pool) {
    await executeQuery('TRUNCATE chat_messages');
  }
  inMemoryStore.chatMessages = [];
  inMemoryStore.adminChatMessages = [];
}

function prepareInboxGiftTransfers(sender, recipient, giftType, giftKey, amount) {
  if (!giftType || giftType === 'none') return { senderUpdates: {}, recipientUpdates: {} };
  if (giftType === 'coins') {
    const senderCoins = Number(sender.coins) || 0;
    const recipientCoins = Number(recipient.coins) || 0;
    if (senderCoins < amount) return { error: 'You do not have enough coins to send that gift.' };
    if (recipientCoins + amount > MAX_PROGRESSION_VALUE) return { error: 'The recipient cannot hold that many coins.' };
    return { senderUpdates: { coins: senderCoins - amount }, recipientUpdates: { coins: recipientCoins + amount } };
  }

  if (giftType === 'item' && INBOX_ITEM_GIFTS.has(giftKey)) {
    const senderItems = normalizeRecord(sender.items);
    const recipientItems = normalizeRecord(recipient.items);
    const senderCount = Number(senderItems[giftKey]) || 0;
    const recipientCount = Number(recipientItems[giftKey]) || 0;
    if (senderCount < amount) return { error: 'You do not have enough of that item to send.' };
    if (recipientCount + amount > 999) return { error: 'The recipient cannot hold any more of that item.' };
    senderItems[giftKey] = senderCount - amount;
    recipientItems[giftKey] = recipientCount + amount;
    return {
      senderUpdates: { items: JSON.stringify(senderItems) },
      recipientUpdates: { items: JSON.stringify(recipientItems) }
    };
  }

  if (giftType === 'potion' && POTION_CATALOG[giftKey]) {
    const senderPotions = normalizeRecord(sender.potions);
    const recipientPotions = normalizeRecord(recipient.potions);
    const senderCount = Number(senderPotions[giftKey]) || 0;
    const recipientCount = Number(recipientPotions[giftKey]) || 0;
    if (senderCount < amount) return { error: 'You do not have enough of that potion to send.' };
    if (recipientCount + amount > 999) return { error: 'The recipient cannot hold any more of that potion.' };
    senderPotions[giftKey] = senderCount - amount;
    recipientPotions[giftKey] = recipientCount + amount;
    return {
      senderUpdates: { potions: JSON.stringify(senderPotions) },
      recipientUpdates: { potions: JSON.stringify(recipientPotions) }
    };
  }

  if (giftType === 'rarity' && getGiftableRarity(giftKey)) {
    const senderInventory = normalizeInventory(sender.inventory);
    const recipientInventory = normalizeInventory(recipient.inventory);
    const senderCount = Number(senderInventory.rarities[giftKey]) || 0;
    const recipientCount = Number(recipientInventory.rarities[giftKey]) || 0;
    if (senderCount < amount) return { error: 'You do not have enough of that rarity to send.' };
    if (recipientCount + amount > 999) return { error: 'The recipient cannot hold any more of that rarity.' };
    senderInventory.rarities[giftKey] = senderCount - amount;
    return {
      senderUpdates: { inventory: JSON.stringify(senderInventory) },
      recipientUpdates: {}
    };
  }

  return { error: 'Choose a valid gift type and item.' };
}

function getGiftableRarity(giftKey) {
  return [...CORE_RARITIES, ...DIVE_OPTIONS, ...HALLOWEEN_RARITIES]
    .find(option => option.key === giftKey && !option.isItem) || null;
}

function prepareInboxGiftClaim(recipient, giftType, giftKey, amount) {
  if (giftType === 'coins') {
    const coins = Number(recipient.coins) || 0;
    if (coins + amount > MAX_PROGRESSION_VALUE) return { error: 'You cannot hold any more coins.' };
    return { updates: { coins: coins + amount } };
  }
  if (giftType === 'item' && INBOX_ITEM_GIFTS.has(giftKey)) {
    const items = normalizeRecord(recipient.items);
    const count = Number(items[giftKey]) || 0;
    if (count + amount > 999) return { error: 'You cannot hold any more of that item.' };
    items[giftKey] = count + amount;
    return { updates: { items: JSON.stringify(items) } };
  }
  if (giftType === 'potion' && POTION_CATALOG[giftKey]) {
    const potions = normalizeRecord(recipient.potions);
    const count = Number(potions[giftKey]) || 0;
    if (count + amount > 999) return { error: 'You cannot hold any more of that potion.' };
    potions[giftKey] = count + amount;
    return { updates: { potions: JSON.stringify(potions) } };
  }
  if (giftType === 'rarity') {
    const rarity = getGiftableRarity(giftKey);
    if (!rarity) return { error: 'That rarity can no longer be claimed.' };
    const inventory = normalizeInventory(recipient.inventory);
    const count = Number(inventory.rarities[giftKey]) || 0;
    if (count + amount > 999) return { error: 'You cannot hold any more of that rarity.' };
    inventory.rarities[giftKey] = count + amount;
    return { updates: { inventory: JSON.stringify(inventory), titles: JSON.stringify(getUnlockedTitles({ ...recipient, inventory })) } };
  }
  return { error: 'This inbox entry has no claimable gift.' };
}

async function isAdminSocket(socket) {
  const username = socket.request?.session?.username;
  if (!username) return false;
  const user = await findUser(username);
  return user && hasAdminPanelAccess(user);
}

async function broadcastAdminChatMessage(message) {
  const sockets = await io.in('admin-chat').fetchSockets();
  await Promise.all(sockets.map(async socket => {
    if (await isAdminSocket(socket)) {
      socket.emit('admin-chat-message', message);
    } else {
      await socket.leave('admin-chat');
    }
  }));
}

async function notifyChatTargets(message) {
  const targets = new Set(String(message?.message || '').match(/@([A-Za-z0-9][A-Za-z0-9_-]{1,31})/g)?.map(value => value.slice(1).toLowerCase()) || []);
  const sockets = await io.fetchSockets();
  const onlineUsers = new Map();
  sockets.forEach(socket => {
    const username = socket.request?.session?.username;
    if (username) onlineUsers.set(normalizeUsername(username), username);
  });
  const notification = {
    username: message.username,
    message: String(message.message || '').slice(0, 120),
    timestamp: message.timestamp
  };
  targets.forEach(username => {
    const onlineUsername = onlineUsers.get(username);
    if (onlineUsername) io.to(`user:${normalizeUsername(onlineUsername)}`).emit('mention-notification', notification);
  });
  const replyUsername = normalizeUsername(message.replyTo?.username);
  if (replyUsername && onlineUsers.has(replyUsername) && replyUsername !== normalizeUsername(message.username)) {
    io.to(`user:${replyUsername}`).emit('reply-notification', notification);
  }
}

async function broadcastOnlineRoster() {
  const sockets = await io.fetchSockets();
  const players = new Map();
  sockets.forEach(socket => {
    const username = socket.request?.session?.username;
    if (!username) return;
    const key = normalizeUsername(username);
    players.set(key, { username, status: socket.data.activity || 'At the RNG console' });
  });
  io.emit('online-count', players.size);
  io.emit('online-roster', [...players.values()]);
}

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      scriptSrc: ["'self'"],
      scriptSrcAttr: ["'none'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "wss:", "ws:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false
}));

// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
  // removed invalid 'validate' option which causes runtime errors
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests. Please slow down.' },
  standardHeaders: true,
  legacyHeaders: false,
  skip: req => req.originalUrl.split('?')[0] === '/api/spin',
});

const spinLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 180,
  message: { success: false, error: 'Rolling too quickly. Please wait a moment and try again.' },
  standardHeaders: true,
  legacyHeaders: false
});

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Session configuration
const sessionStore = new MemoryStore({
  checkPeriod: 86400000,
  ttl: 365 * 24 * 60 * 60 * 1000
});

const sessionMiddleware = session({
  store: sessionStore,
  secret: process.env.SESSION_SECRET || 'rng3-next-generation-secret-2026',
  resave: false,
  saveUninitialized: false,
  rolling: true,
  name: 'rng3.sid',
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 365 * 24 * 60 * 60 * 1000,
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
  }
});

app.use(sessionMiddleware);

// Serve the game shell and client code fresh during active development/deploys.
app.use(express.static(path.join(__dirname), {
  setHeaders: (res, filePath) => {
    if (/\.(html|js|css)$/i.test(filePath)) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    }
  }
}));

// Trust proxy for rate limiting
app.set('trust proxy', 1);

// Apply rate limiting
app.use(['/api/login', '/api/register'], authLimiter);
app.use('/api/spin', spinLimiter);
app.use('/api', apiLimiter);

let gameShutdown = false;
let gameUpdated = false;
app.use('/api', async (req, res, next) => {
  const apiPath = req.originalUrl.split('?')[0].replace(/^\/api/, '') || '/';
  const maintenancePaths = ['/login', '/register', '/session', '/logout', '/rules-agreement', '/admin/shutdown', '/admin/headline'];
  if (gameUpdated && !['/session', '/logout'].includes(apiPath)) {
    return res.status(503).json({ success: false, updated: true, error: 'Game has been updated. Please refresh your page.' });
  }
  if (gameShutdown && !maintenancePaths.includes(apiPath)) {
    return res.status(503).json({ success: false, shutdown: true, error: 'Update or Fix in progress please wait' });
  }
  if (!req.session?.username || ['/login', '/register', '/session', '/logout'].includes(apiPath)) {
    return next();
  }
  try {
    const user = await findUser(req.session.username);
    if (user?.is_banned) {
      return res.status(403).json({ success: false, banned: true, banReason: user.ban_reason || '' });
    }
    next();
  } catch (error) {
    next(error);
  }
});

// CORS for development
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
      res.sendStatus(200);
    } else {
      next();
    }
  });
}
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    version: '3.0.0',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

function sanitizeUser(user) {
  const inventory = normalizeInventory(user.inventory);
  const potions = normalizeRecord(user.potions, { luck: 0, speed: 0 });
  const items = normalizeRecord(user.items, { fragments: 0, clovers: 0, essence: 0, light_essence: 0, finn_energy: 0, molten_rock: 0, ancient_ore: 0, old_potato_sticker: 0, empty_vial: 0, treasure_chest: 0, event_controller: 0, x_ticket: 0, giant_present: 0, update_9_present_granted: false });
  const titles = getUnlockedTitles(user);
  
  return {
    username: user.username,
    coins: normalizeProgressionValue(user.coins),
    spins: normalizeProgressionValue(user.spins),
    playtime_seconds: Number(user.playtime_seconds) || 0,
    rules_agreed_at: user.rules_agreed_at || null,
    inventory,
    achievements: normalizeList(user.achievements),
    potions: potions,
    items: items,
    titles: titles,
    active_title: titles.includes(user.active_title) ? user.active_title : null,
    profile: getPublicProfile(user),
    active_effects: user.username ? getUserActiveEffects(user.username) : {},
    portal_unlocked: true,
    sea_realm_unlocked: true,
    forge_realm_unlocked: true,
    rift_realm_unlocked: true,
    accountAge: user.created_at ? new Date(user.created_at).toLocaleDateString() : '-',
    inventoryValue: calculateInventoryValue(inventory),
    inventoryTotal: Object.values(inventory.rarities).reduce((sum, count) => sum + (Number(count) || 0), 0),
    is_admin: isAdministratorUser(user),
    is_banned: user.is_banned || false,
    ban_reason: user.ban_reason || ''
  };
}

function calculateInventoryValue(inventory) {
  const parsed = normalizeInventory(inventory);
  const rarities = (parsed || {}).rarities || {};
  const valueMap = {
    '17-news': 150,
    '17-news-reborn': 300,
    'daniel-poole': 450,
    'dominik-procter': 450,
    'gabe-muir': 450,
    'inesh-jayasinghe': 550,
    'leo-thacker': 700,
    'sam-whitworth': 700,
    'john-tan': 1050,
    'rison-pandigama': 1250,
    'atticus-lok': 1750,
    'baxter-walter': 2250,
    'mr-fermanski': 3333,
    'ellerslie-schoolcast': 5000,
    'the-ceo': 7000,
    'fisher-baxter': 12000
  };
  return Object.entries(rarities).reduce((sum, [key, count]) => sum + (valueMap[key] || 0) * count, 0);
}

function establishSession(req, username) {
  return new Promise((resolve, reject) => {
    req.session.regenerate(error => {
      if (error) return reject(error);
      req.session.username = username;
      req.session.save(saveError => saveError ? reject(saveError) : resolve());
    });
  });
}

app.post('/api/register', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password || username.trim().length < 3 || password.length < 6) {
    return res.status(400).json({ success: false, error: 'Username must be at least 3 chars and password at least 6 chars.' });
  }

  const normalized = username.trim();
  let existing;
  try {
    existing = await findUser(normalized);
  } catch (error) {
    console.error('Register lookup error:', error.message || error);
    return res.status(503).json({ success: false, error: 'Account database is unavailable. Please try again.' });
  }
  if (existing) {
    return res.status(409).json({ success: false, error: 'Username already exists.' });
  }

  const user = {
    username: normalized,
    password: hashPassword(password),
    coins: 0,
    spins: 0,
    playtime_seconds: 0,
    inventory: { rarities: {} },
    achievements: [],
    potions: { luck: 0, 'luck-ii': 0, coin: 0, speed: 0 },
    items: { fragments: 0, clovers: 0, essence: 0, light_essence: 0, finn_energy: 0, molten_rock: 0, ancient_ore: 0, old_potato_sticker: 0, empty_vial: 0, treasure_chest: 0, event_controller: 0, x_ticket: 0, giant_present: 1, update_9_present_granted: true },
    titles: normalized.toLowerCase() === 'mr_fernanski' || normalized === 'testadmin' ? ['owner'] : [],
    portal_unlocked: true,
    sea_realm_unlocked: true,
    forge_realm_unlocked: true,
    rift_realm_unlocked: true,
    is_admin: normalized.toLowerCase() === 'mr_fernanski' || normalized === 'testadmin',
    created_at: new Date().toISOString(),
    last_login: new Date().toISOString()
  };

  try {
    if (!(await saveUser(user))) {
      return res.status(409).json({ success: false, error: 'Username already exists.' });
    }
    await establishSession(req, normalized);
    res.json({ success: true, user: sanitizeUser(user) });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, error: 'Registration failed.' });
  }
});

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ success: false, error: 'Username and password are required.' });
  }

  const normalized = username.trim();
  try {
    const user = await findUser(normalized);
    if (!user || user.password !== hashPassword(password)) {
      return res.status(401).json({ success: false, error: 'Invalid username or password.' });
    }
    if (user.is_banned) {
      return res.status(403).json({ success: false, banned: true, banReason: user.ban_reason || '', error: 'This account is banned.' });
    }

    const lastLogin = new Date().toISOString();
    await updateUser(normalized, { last_login: lastLogin });
    await establishSession(req, normalized);
    const updatedUser = await ensureUpdateNinePresent(normalized, user);
    res.json({ success: true, user: sanitizeUser({ ...updatedUser, last_login: lastLogin }) });
  } catch (error) {
    console.error('Login error:', error.message || error);
    res.status(503).json({ success: false, error: 'Account database is unavailable. Please try again.' });
  }
});

app.post('/api/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true });
  });
});

app.get('/api/version', (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.json({ version: SERVER_VERSION });
});

app.get('/api/session', async (req, res) => {
  if (!req.session || !req.session.username) {
    return res.json({ success: false, user: null });
  }
  let user;
  try {
    user = await findUser(req.session.username);
    if (user) user = await ensureUpdateNinePresent(req.session.username, user);
  } catch (error) {
    console.error('Session lookup error:', error.message || error);
    return res.status(503).json({ success: false, error: 'Account database is unavailable. Please try again.' });
  }
  if (!user) {
    return res.json({ success: false, user: null });
  }
  res.json({ success: true, user: sanitizeUser(user) });
});

app.post('/api/rules-agreement', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Please log in to agree to the guidelines.' });
  try {
    let user = await findUser(req.session.username);
    if (!user) return res.status(401).json({ success: false, error: 'Account not found. Please log in again.' });
    if (!user.rules_agreed_at) {
      if (pool) {
        await executeQuery(
          'UPDATE users SET rules_agreed_at = NOW() WHERE username = $1 AND rules_agreed_at IS NULL',
          [req.session.username]
        );
      } else {
        inMemoryStore.users[req.session.username].rules_agreed_at = new Date().toISOString();
      }
      user = await findUser(req.session.username);
    }
    res.json({ success: true, user: sanitizeUser(user) });
  } catch (error) {
    console.error('Rules agreement error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to save your agreement. Please try again.' });
  }
});

app.get('/api/health', async (req, res) => {
  try {
    if (pool) await executeQuery('SELECT 1');
    if (IS_PRODUCTION && !pool) throw new Error('Production database is not configured.');
    res.json({
      success: true,
      status: 'ok',
      database: pool ? (/\.neon\.tech/i.test(DATABASE_URL) ? 'neon' : 'postgres') : 'memory-dev',
      version: '3.0.0',
      uptime: process.uptime()
    });
  } catch (error) {
    console.error('Health check failed:', error.message || error);
    res.status(503).json({ success: false, status: 'degraded', database: 'unavailable' });
  }
});

app.get('/api/inventory', async (req, res) => {
  if (!req.session || !req.session.username) {
    return res.status(401).json({ success: false, error: 'Unauthorized.' });
  }
  let user;
  try {
    user = await findUser(req.session.username);
  } catch (error) {
    console.error('Inventory lookup error:', error.message || error);
    return res.status(503).json({ success: false, error: 'Account database is unavailable. Please try again.' });
  }
  if (!user) {
    return res.status(404).json({ success: false, error: 'User not found.' });
  }
  res.json({ success: true, inventory: user.inventory || { rarities: {} }, inventoryValue: calculateInventoryValue(user.inventory), coins: user.coins });
});

app.get('/api/profile', async (req, res) => {
  if (!req.session || !req.session.username) {
    return res.status(401).json({ success: false, error: 'Unauthorized.' });
  }
  const user = await findUser(req.session.username);
  if (!user) {
    return res.status(404).json({ success: false, error: 'User not found.' });
  }
  res.json({
    success: true,
    user: sanitizeUser(user)
  });
});

app.get('/api/recap', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Login required.' });
  try {
    const user = await findUser(req.session.username);
    if (!user) return res.status(404).json({ success: false, error: 'Player not found.' });
    const population = pool
      ? (await executeQuery('SELECT coins, spins, playtime_seconds, inventory FROM users')).rows
      : Object.values(inMemoryStore.users);
    const allRarities = [...new Map([...CORE_RARITIES, ...DIVE_OPTIONS, ...HALLOWEEN_RARITIES]
      .filter(rarity => !rarity.isItem)
      .map(rarity => [rarity.key, rarity])).values()];
    const populationStats = population.map(player => {
      const rarities = normalizeInventory(player.inventory).rarities;
      return {
        coins: Number(player.coins) || 0,
        spins: Number(player.spins) || 0,
        playtime: Number(player.playtime_seconds) || 0,
        rarities,
        uniqueRarities: allRarities.filter(rarity => Number(rarities[rarity.key]) > 0).length
      };
    });
    const playerRarities = normalizeInventory(user.inventory).rarities;
    const compareTop = (field, value) => Math.max(1, Math.ceil(
      populationStats.filter(player => player[field] >= value).length / Math.max(1, populationStats.length) * 100
    ));
    const titles = getUnlockedTitles(user);
    const items = normalizeRecord(user.items);
    const potions = normalizeRecord(user.potions);
    const itemCount = Object.entries(items).reduce((total, [key, count]) =>
      key === 'update_9_present_granted' ? total : total + (Number(count) || 0), 0);
    const potionCount = Object.values(potions).reduce((total, count) => total + (Number(count) || 0), 0);
    const rarityValues = new Map(allRarities.map(rarity => [rarity.key, Number(rarity.reward) || 0]));
    const recapInventoryValue = Object.entries(playerRarities).reduce((total, [key, count]) =>
      total + (rarityValues.get(key) || 0) * (Number(count) || 0), 0);
    const ownedRarities = allRarities
      .filter(rarity => Number(playerRarities[rarity.key]) > 0)
      .map(rarity => ({
        key: rarity.key,
        name: rarity.name,
        chance: rarity.chance,
        count: Number(playerRarities[rarity.key]) || 0,
        ownersPercent: Math.round(populationStats.filter(player => Number(player.rarities[rarity.key]) > 0).length / Math.max(1, populationStats.length) * 100)
      }))
      .sort((left, right) => left.chance - right.chance);
    res.json({
      success: true,
      population: populationStats.length,
      stats: {
        coins: Number(user.coins) || 0,
        rolls: Number(user.spins) || 0,
        playtimeSeconds: Number(user.playtime_seconds) || 0,
        rarityDrops: Object.values(playerRarities).reduce((total, count) => total + (Number(count) || 0), 0),
        uniqueRarities: ownedRarities.length,
        inventoryValue: recapInventoryValue,
        titles: titles.length,
        items: itemCount,
        potions: potionCount,
        topCoinsPercent: compareTop('coins', Number(user.coins) || 0),
        topRollsPercent: compareTop('spins', Number(user.spins) || 0),
        topPlaytimePercent: compareTop('playtime', Number(user.playtime_seconds) || 0),
        topCollectionPercent: Math.max(1, Math.ceil(
          populationStats.filter(player => player.uniqueRarities >= ownedRarities.length).length
          / Math.max(1, populationStats.length) * 100
        ))
      },
      totalRarities: allRarities.length,
      accountAge: user.created_at ? new Date(user.created_at).toLocaleDateString() : '-',
      titles,
      itemInventory: items,
      potionInventory: potions,
      rarities: ownedRarities
    });
  } catch (error) {
    console.error('Player recap error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to load your recap.' });
  }
});

app.post('/api/items/giant-present/open', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Login required.' });
  const username = req.session.username.trim();
  const claimKey = normalizeUsername(username);
  if (giantPresentOpensInFlight.has(claimKey)) return res.status(409).json({ success: false, error: 'Your Giant Present is already opening.' });
  if (Date.now() < CHRISTMAS_PRESENT_OPENS_AT) {
    return res.status(423).json({
      success: false,
      opensAt: new Date(CHRISTMAS_PRESENT_OPENS_AT).toISOString(),
      error: 'The Giant Present opens on December 25. Merry Christmas!'
    });
  }
  giantPresentOpensInFlight.add(claimKey);
  try {
    const bonusCoins = 1_000_000_000 + Math.floor(Math.random() * 999_000_000_001);
    let updatedUser;
    if (pool) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const result = await client.query('SELECT * FROM users WHERE username = $1 FOR UPDATE', [username]);
        const user = result.rows[0];
        if (!user) {
          await client.query('ROLLBACK');
          return res.status(404).json({ success: false, error: 'Player not found.' });
        }
        const items = normalizeRecord(user.items);
        if ((Number(items.giant_present) || 0) < 1) {
          await client.query('ROLLBACK');
          return res.status(400).json({ success: false, error: 'You do not have a Giant Present.' });
        }
        const coins = Number(user.coins) || 0;
        if (coins + bonusCoins > MAX_PROGRESSION_VALUE) {
          await client.query('ROLLBACK');
          return res.status(400).json({ success: false, error: 'Your coin balance is too high to hold this present’s reward.' });
        }
        items.giant_present -= 1;
        items.x_ticket = (Number(items.x_ticket) || 0) + 1;
        const inventory = normalizeInventory(user.inventory);
        inventory.rarities['corrupted-lord-finn'] = (Number(inventory.rarities['corrupted-lord-finn']) || 0) + 1;
        const titles = getUnlockedTitles({ ...user, inventory });
        await client.query(
          'UPDATE users SET items = $1, inventory = $2, coins = $3, titles = $4 WHERE username = $5',
          [JSON.stringify(items), JSON.stringify(inventory), coins + bonusCoins, JSON.stringify(titles), username]
        );
        await client.query('COMMIT');
        updatedUser = { ...user, items, inventory, coins: coins + bonusCoins, titles };
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    } else {
      const user = await findUser(username);
      if (!user) return res.status(404).json({ success: false, error: 'Player not found.' });
      const items = normalizeRecord(user.items);
      if ((Number(items.giant_present) || 0) < 1) return res.status(400).json({ success: false, error: 'You do not have a Giant Present.' });
      const coins = Number(user.coins) || 0;
      if (coins + bonusCoins > MAX_PROGRESSION_VALUE) {
        return res.status(400).json({ success: false, error: 'Your coin balance is too high to hold this present’s reward.' });
      }
      items.giant_present -= 1;
      items.x_ticket = (Number(items.x_ticket) || 0) + 1;
      const inventory = normalizeInventory(user.inventory);
      inventory.rarities['corrupted-lord-finn'] = (Number(inventory.rarities['corrupted-lord-finn']) || 0) + 1;
      const titles = getUnlockedTitles({ ...user, inventory });
      await updateUser(username, { items: JSON.stringify(items), inventory: JSON.stringify(inventory), coins: coins + bonusCoins, titles: JSON.stringify(titles) });
      updatedUser = await findUser(username);
    }
    res.json({ success: true, message: 'Merry Christmas!', bonusCoins, contents: ['Corrupted Lord Finn', 'The X Ticket'], user: sanitizeUser(updatedUser) });
  } catch (error) {
    console.error('Giant Present opening error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to open the Giant Present.' });
  } finally {
    giantPresentOpensInFlight.delete(claimKey);
  }
});

app.post('/api/profile/customize', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  const avatar = String(req.body?.avatar || '');
  if (!PROFILE_AVATARS.includes(avatar) && !getValidatedInlineImage(avatar, PROFILE_IMAGE_TYPES, PROFILE_AVATAR_MAX_BYTES)) {
    return res.status(400).json({ success: false, error: 'Choose a valid profile picture.' });
  }
  try {
    const user = await findUser(req.session.username);
    if (!user) return res.status(404).json({ success: false, error: 'User not found.' });
    const items = normalizeRecord(user.items);
    items.profile = { avatar };
    await updateUser(user.username, { items: JSON.stringify(items) });
    const updated = await findUser(user.username);
    if (riftLobbyPlayers.has(normalizeUsername(user.username))) {
      Object.assign(riftLobbyPlayers.get(normalizeUsername(user.username)), getRiftPlayerIdentity(updated));
      broadcastRiftLobby();
    }
    res.json({ success: true, user: sanitizeUser(updated) });
  } catch (error) {
    console.error('Profile customization error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to save profile changes.' });
  }
});

app.post('/api/spin', async (req, res) => {
  if (!req.session || !req.session.username) {
    return res.status(401).json({ success: false, error: 'Unauthorized.' });
  }

  let user;
  try {
    user = await findUser(req.session.username);
  } catch (error) {
    console.error('Spin lookup error:', error.message || error);
    return res.status(503).json({ success: false, error: 'Account database is unavailable. Please try again.' });
  }
  if (!user) {
    return res.status(404).json({ success: false, error: 'User not found.' });
  }
  if (req.body?.autoRoll && (Number(user.spins) || 0) < 100) {
    return res.status(403).json({ success: false, error: 'Auto Roll unlocks after 100 total rolls.' });
  }

  const dimension = String(req.body?.dimension || '').toLowerCase();
  if (dimension === 'deep-sea') {
    return res.status(400).json({ success: false, error: 'Click sonar signals in the Sea Realm to collect rewards.' });
  }
  const luckMultiplier = getLuckMultiplier(req.session.username, dimension);
  const selection = selectWeightedOption(getActiveCoreRarities(), luckMultiplier);
  const result = selection.result;

  let inventory = user.inventory;
  if (typeof inventory === 'string') {
    try {
      inventory = JSON.parse(inventory);
    } catch {
      inventory = null;
    }
  }
  if (!inventory || typeof inventory !== 'object' || Array.isArray(inventory)) {
    inventory = {};
  }
  if (!inventory.rarities || typeof inventory.rarities !== 'object' || Array.isArray(inventory.rarities)) {
    inventory.rarities = {};
  }
  const ownedCount = Number(inventory.rarities[result.key]);
  inventory.rarities[result.key] = Number.isFinite(ownedCount) && ownedCount >= 0 ? ownedCount + 1 : 1;
  result.serialNumber = await assignHalloweenSerial(result.key, inventory);

  const event = getActiveGameEvent();
  const multiplier = Math.min(99, computeSpinMultiplier() * (event?.coinMultiplier || 1) * getActiveEffectMultiplier(req.session.username, 'coin'));
  const rawReward = result.reward;
  const eventBonus = event?.bonusCoins || 0;
  const finalReward = Math.round(Math.round(rawReward * multiplier) + eventBonus);

  const newSpins = addProgressionValue(user.spins, 1);
  const newCoins = addProgressionValue(user.coins, finalReward);
  let currentTitles = user.titles;
  if (typeof currentTitles === 'string') {
    try {
      currentTitles = JSON.parse(currentTitles);
    } catch {
      currentTitles = [];
    }
  }
  const updatedTitles = getUnlockedTitles({
    ...user,
    inventory,
    spins: newSpins,
    coins: newCoins,
    titles: Array.isArray(currentTitles) ? currentTitles : []
  });
  const updatedUser = {
    ...user,
    inventory,
    spins: newSpins,
    coins: newCoins,
    titles: updatedTitles
  };

  try {
    await updateUser(req.session.username, {
      inventory: JSON.stringify(inventory),
      spins: newSpins,
      coins: newCoins,
      titles: JSON.stringify(updatedTitles)
    });

    const globalRevealToken = result.isGlobal ? createGlobalRevealToken(user.username, result) : null;

    const responsePayload = {
      success: true,
      result: {
        ...result,
        rollChance: selection.rollChance,
        multiplier,
        luckMultiplier,
        reward: finalReward,
        eventBonus,
        eventName: event?.title || null,
        globalRevealToken
      },
      user: sanitizeUser(updatedUser)
    };

    res.json(responsePayload);
  } catch (error) {
    console.error('Spin persistence error:', error.message || error);
    res.status(503).json({ success: false, error: 'Your roll could not be saved. Please try again.' });
  }
});

app.post('/api/announce-global-reveal', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  const key = normalizeUsername(req.session.username);
  const pending = pendingGlobalReveals.get(key);
  const token = String(req.body?.token || '');
  if (!pending || pending.expiresAt < Date.now() || pending.token !== token) {
    pendingGlobalReveals.delete(key);
    return res.status(409).json({ success: false, error: 'That global reveal is no longer available.' });
  }
  pendingGlobalReveals.delete(key);
  try {
    const serialText = pending.serialNumber ? ` · Serial #${String(pending.serialNumber).padStart(6, '0')}` : '';
    const message = `${req.session.username} rolled ${pending.rarityName}${serialText}!`;
    const chatRecord = await saveChatMessage(req.session.username, message, pending.rarityName, pending.color, false, true);
    io.emit('global-chat-message', chatRecord);
    res.json({ success: true });
  } catch (error) {
    console.error('Global reveal announcement error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to announce the global reveal.' });
  }
});

// Code Redemption
app.post('/api/redeem-code', async (req, res) => {
  if (!req.session || !req.session.username) {
    return res.status(401).json({ success: false, error: 'Unauthorized.' });
  }

  const normalizedCode = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
  if (!normalizedCode) {
    return res.status(400).json({ success: false, error: 'Code required.' });
  }

  const codeRewards = {
    'THETHREEQUEL': { title: 'veteran' },
    'UPD3ISHERE!!': { coins: 20000, item: { key: 'ancient_ore', amount: 5 }, rewardMessage: '5 Ancient Ore and 20,000 coins' },
    'CRAFTINGISBACK': { coins: 100000, item: { key: 'empty_vial', amount: 1 }, rewardMessage: '1 Empty Vial and 100,000 coins' },
    'LORDFINNHASRETURNED': { coins: 100000, potion: { key: 'coin', amount: 3 }, rewardMessage: '100,000 coins and 3 Coin Potions' },
    'SORRYFORTHEDELAY': { potion: { key: 'coin-ii', amount: 1 }, rewardMessage: '1 Coin Potion II' },
    'UPDATE5ISHERE': { coins: 500000, item: { key: 'fragments', amount: 5 }, rewardMessage: '500,000 coins and 5 Portal Fragments' },
    'THEDARKESTKNIGHTRETURNS': {
      coins: 1000000,
      items: [{ key: 'light_essence', amount: 10 }],
      potions: [{ key: 'coin-ii', amount: 2 }, { key: 'luck-v', amount: 2 }],
      rewardMessage: '1,000,000 coins, 10 Light Essence, 2 Coin Potion II, and 2 Luck Potion V'
    }
  };

  const reward = codeRewards[normalizedCode];
  if (!reward) {
    return res.status(400).json({ success: false, error: 'Invalid code.' });
  }
  if (reward.expiresAt && Date.now() >= reward.expiresAt) {
    return res.status(400).json({ success: false, error: 'This Halloween code has expired.' });
  }

  try {
    const user = await findUser(req.session.username);
    const titles = typeof user.titles === 'string' ? JSON.parse(user.titles) : (user.titles || []);
    const redeemedCodes = normalizeList(user.redeemed_codes);

    if (redeemedCodes.includes(normalizedCode) || (reward.title && titles.includes(reward.title))) {
      return res.json({ success: false, error: 'Already redeemed.' });
    }

    if (reward.title) titles.push(reward.title);
    redeemedCodes.push(normalizedCode);
    const updates = { redeemed_codes: JSON.stringify(redeemedCodes) };
    if (reward.title) updates.titles = JSON.stringify(titles);
    if (reward.coins) updates.coins = addProgressionValue(user.coins, reward.coins);
    if (reward.items?.length) {
      const items = normalizeRecord(user.items);
      reward.items.forEach(({ key, amount }) => {
        items[key] = (Number(items[key]) || 0) + amount;
      });
      updates.items = JSON.stringify(items);
    }
    if (reward.potions?.length) {
      const potions = normalizeRecord(user.potions);
      reward.potions.forEach(({ key, amount }) => {
        potions[key] = (Number(potions[key]) || 0) + amount;
      });
      updates.potions = JSON.stringify(potions);
    }
    if (reward.item) {
      const items = normalizeRecord(user.items);
      items[reward.item.key] = (Number(items[reward.item.key]) || 0) + reward.item.amount;
      updates.items = JSON.stringify(items);
    }
    if (reward.potion) {
      const potions = normalizeRecord(user.potions);
      potions[reward.potion.key] = (Number(potions[reward.potion.key]) || 0) + reward.potion.amount;
      updates.potions = JSON.stringify(potions);
    }
    if (reward.maxUses) {
      const claim = await claimLimitedCode(normalizedCode, req.session.username, reward.maxUses, updates);
      if (claim.status !== 'claimed') {
        return res.status(409).json({
          success: false,
          error: claim.status === 'already-used' ? 'Already redeemed.' : 'This limited code has already been fully redeemed.'
        });
      }
      reward.usesRemaining = claim.remaining;
    } else {
      await updateUser(req.session.username, updates);
    }
    
    const updated = await findUser(req.session.username);
    res.json({ success: true, title: reward.title || null, reward: reward.rewardMessage || null, usesRemaining: reward.usesRemaining, user: sanitizeUser(updated) });
  } catch (error) {
    console.error('Redeem error:', error);
    res.status(500).json({ success: false, error: 'Redemption failed.' });
  }
});

// Buy Potion
app.post('/api/buy-potion', async (req, res) => {
  if (!req.session || !req.session.username) {
    return res.status(401).json({ success: false, error: 'Unauthorized.' });
  }

  const { potionType } = req.body || {};
  const quantity = Number(req.body?.quantity ?? 1);
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99) {
    return res.status(400).json({ success: false, error: 'Choose a quantity from 1 to 99.' });
  }
  const potion = POTION_CATALOG[potionType];
  if (!potion || potion.craftOnly) {
    return res.status(400).json({ success: false, error: 'Invalid potion.' });
  }

  try {
    const user = await findUser(req.session.username);
    const totalCost = potion.cost * quantity;
    const totalVialCost = (potion.vialCost || 0) * quantity;
    if (user.coins < totalCost) {
      return res.json({ success: false, error: 'Not enough coins.' });
    }

    const potions = typeof user.potions === 'string' ? JSON.parse(user.potions) : (user.potions || {});
    const items = normalizeRecord(user.items, { empty_vial: 0 });
    if ((Number(items.empty_vial) || 0) < totalVialCost) {
      return res.json({ success: false, error: `Requires ${totalVialCost} Empty Vial to craft ${potion.name}.` });
    }
    if (totalVialCost) items.empty_vial -= totalVialCost;
    potions[potionType] = (Number(potions[potionType]) || 0) + quantity;

    await updateUser(req.session.username, {
      coins: user.coins - totalCost,
      potions: JSON.stringify(potions),
      ...(totalVialCost ? { items: JSON.stringify(items) } : {})
    });

    const updated = await findUser(req.session.username);
    res.json({ success: true, quantity, totalCost, user: sanitizeUser(updated) });
  } catch (error) {
    console.error('Buy potion error:', error);
    res.status(500).json({ success: false, error: 'Purchase failed.' });
  }
});

app.get('/api/shop/rotation', (req, res) => {
  if (!req.session?.username) {
    return res.status(401).json({ success: false, error: 'Unauthorized.' });
  }
  res.json({ success: true, rotation: getShopRotation() });
});

// Buy Shop Item
app.post('/api/buy-shop-item', async (req, res) => {
  if (!req.session || !req.session.username) {
    return res.status(401).json({ success: false, error: 'Unauthorized.' });
  }

  const { itemName } = req.body || {};
  const quantity = Number(req.body?.quantity ?? 1);
  if (quantity !== 1) {
    return res.status(400).json({ success: false, error: 'Rotating shop items can only be purchased one at a time.' });
  }
  const rotation = getShopRotation();
  if (itemName !== rotation.name) {
    return res.status(409).json({ success: false, error: 'That item is no longer in stock.', rotation });
  }
  const cost = rotation.cost;

  try {
    const user = await findUser(req.session.username);
    if (user.coins < cost) {
      return res.json({ success: false, error: 'Not enough coins.' });
    }

    const items = typeof user.items === 'string' ? JSON.parse(user.items) : (user.items || {});
    
    const itemKey = {
      'Portal Fragment': 'fragments', 'Clover Leaf': 'clovers', 'Sea Essence': 'essence',
      'Molten Rock': 'molten_rock', 'Ancient Ore': 'ancient_ore', 'Light Essence': 'light_essence'
    }[itemName];
    if (!itemKey) return res.status(400).json({ success: false, error: 'That item cannot be purchased.' });
    items[itemKey] = (Number(items[itemKey]) || 0) + 1;

    await updateUser(req.session.username, {
      coins: user.coins - cost,
      items: JSON.stringify(items)
    });

    const updated = await findUser(req.session.username);
    res.json({ success: true, quantity, totalCost: cost, user: sanitizeUser(updated) });
  } catch (error) {
    console.error('Buy item error:', error);
    res.status(500).json({ success: false, error: 'Purchase failed.' });
  }
});

app.post('/api/use-potion', async (req, res) => {
  if (!req.session || !req.session.username) {
    return res.status(401).json({ success: false, error: 'Unauthorized.' });
  }
  const { potionType } = req.body || {};
  const potion = POTION_CATALOG[potionType];
  if (!potion) {
    return res.status(400).json({ success: false, error: 'Invalid potion.' });
  }

  try {
    const user = await findUser(req.session.username);
    const potions = typeof user.potions === 'string' ? JSON.parse(user.potions) : (user.potions || { luck: 0, speed: 0 });
    if ((potions[potionType] || 0) <= 0) {
      return res.json({ success: false, error: 'No potion available.' });
    }

    potions[potionType] -= 1;
    const potionEndTime = Date.now() + potion.duration * 1000;
    if (potionType === 'finn-potion') {
      setUserActiveEffect(req.session.username, 'coin', {
        multiplier: 10,
        maxMultiplier: 10,
        endTime: potionEndTime
      });
      setUserActiveEffect(req.session.username, 'finn-luck', {
        multiplier: 100,
        maxMultiplier: 99,
        endTime: potionEndTime
      });
    } else {
      setUserActiveEffect(req.session.username, potion.effectKey, {
        multiplier: potion.multiplier,
        maxMultiplier: potion.maxMultiplier,
        endTime: potionEndTime
      });
    }

    await updateUser(req.session.username, {
      potions: JSON.stringify(potions)
    });

    const updated = await findUser(req.session.username);
    res.json({ success: true, user: sanitizeUser(updated), effect: { multiplier: potion.multiplier, luckMultiplier: potion.luckMultiplier || null, duration: potion.duration, effect: potion.effect } });
  } catch (error) {
    console.error('Use potion error:', error);
    res.status(500).json({ success: false, error: 'Unable to use potion.' });
  }
});

app.post('/api/set-active-title', async (req, res) => {
  if (!req.session || !req.session.username) {
    return res.status(401).json({ success: false, error: 'Unauthorized.' });
  }
  const { titleId } = req.body || {};
  if (!titleId) {
    return res.status(400).json({ success: false, error: 'Title ID required.' });
  }

  try {
    const user = await findUser(req.session.username);
    const titles = getUnlockedTitles(user);
    if (!titles.includes(titleId)) {
      return res.status(400).json({ success: false, error: 'Title not owned.' });
    }
    await updateUser(req.session.username, { active_title: titleId, titles: JSON.stringify(titles) });
    const updated = await findUser(req.session.username);
    res.json({ success: true, user: sanitizeUser(updated) });
  } catch (error) {
    console.error('Set active title error:', error);
    res.status(500).json({ success: false, error: 'Unable to set title.' });
  }
});

app.post('/api/realms/sea/unlock', async (req, res) => {
  if (!req.session?.username) {
    return res.status(401).json({ success: false, error: 'Unauthorized.' });
  }

  try {
    const user = await findUser(req.session.username);
    if (!user) return res.status(404).json({ success: false, error: 'User not found.' });
    await updateUser(user.username, { portal_unlocked: true, sea_realm_unlocked: true });
    const updated = await findUser(req.session.username);
    res.json({ success: true, alreadyUnlocked: Boolean(user.sea_realm_unlocked), user: sanitizeUser(updated) });
  } catch (error) {
    console.error('Sea Realm unlock error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to unlock the realm. Please try again.' });
  }
});

app.post('/api/realms/forge/unlock', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  try {
    const user = await findUser(req.session.username);
    if (!user) return res.status(404).json({ success: false, error: 'User not found.' });
    await updateUser(user.username, { portal_unlocked: true, forge_realm_unlocked: true });
    const updated = await findUser(req.session.username);
    res.json({ success: true, alreadyUnlocked: Boolean(user.forge_realm_unlocked), user: sanitizeUser(updated) });
  } catch (error) {
    console.error('Forge Realm unlock error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to unlock the Forge Realm.' });
  }
});

app.post('/api/realms/rift/unlock', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  try {
    const user = await findUser(req.session.username);
    if (!user) return res.status(404).json({ success: false, error: 'User not found.' });
    await updateUser(user.username, { portal_unlocked: true, rift_realm_unlocked: true });
    const updated = await findUser(req.session.username);
    res.json({ success: true, alreadyUnlocked: Boolean(user.rift_realm_unlocked), user: sanitizeUser(updated) });
  } catch (error) {
    console.error('Rift Realm unlock error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to unlock the Rift Realm.' });
  }
});

app.post('/api/finn-boss/defeat', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  try {
    const user = await findUser(req.session.username);
    if (!user) return res.status(404).json({ success: false, error: 'User not found.' });
    if (!user.portal_unlocked) return res.status(403).json({ success: false, error: 'Unlock the Portal Gateway before claiming Corrupted Lord Finn victory rewards.' });
    const items = normalizeRecord(user.items);
    const alreadyRewarded = items.finn_boss_defeated === true;
    let reward = null;
    if (!alreadyRewarded) {
      items.finn_energy = (Number(items.finn_energy) || 0) + 1;
      items.finn_boss_defeated = true;
      await updateUser(req.session.username, {
        items: JSON.stringify(items),
        coins: addProgressionValue(user.coins, 100000)
      });
      reward = { item: 'Finn Energy', amount: 1, coins: 100000 };
    }
    const updated = await findUser(req.session.username);
    res.json({ success: true, reward, alreadyRewarded, user: sanitizeUser(updated) });
  } catch (error) {
    console.error('Finn boss reward error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to award Finn Energy.' });
  }
});

app.get('/api/rift/profile', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  try {
    const user = await findUser(req.session.username);
    if (!user?.rift_realm_unlocked) return res.status(403).json({ success: false, error: 'Unlock the Rift Realm first.' });
    res.json({
      success: true,
      profile: getRiftProfile(user),
      shop: Object.entries(RIFT_SHOP_ITEMS)
        .filter(([, item]) => (!item.ownerOnly || isOwnerUser(user)) && (!item.adminOnly || isAdministratorUser(user)))
        .map(([key, item]) => ({ key, ...item })),
      quests: RIFT_QUESTS,
      quest: getRiftQuestState(user),
      raid: getRiftRaidSnapshot()
    });
  } catch (error) {
    console.error('Rift profile error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to load Rift progression.' });
  }
});

app.post('/api/rift/quest/accept', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  const quest = RIFT_QUESTS.find(entry => entry.id === String(req.body?.questId || ''));
  if (!quest) return res.status(400).json({ success: false, error: 'Choose a valid Rift quest.' });
  const usernameKey = normalizeUsername(req.session.username);
  if (riftEconomyInFlight.has(usernameKey)) return res.status(409).json({ success: false, error: 'Another Rift transaction is in progress.' });
  riftEconomyInFlight.add(usernameKey);
  try {
    const user = await findUser(req.session.username);
    if (!user?.rift_realm_unlocked) return res.status(403).json({ success: false, error: 'Unlock the Rift Realm first.' });
    const currentQuest = getRiftQuestState(user);
    if (currentQuest && currentQuest.status !== 'claimed') {
      return res.status(409).json({ success: false, error: 'Finish and claim your current Rift quest first.' });
    }
    const items = normalizeRecord(user.items);
    items.rift_quest = { id: quest.id, status: 'active' };
    await updateUser(user.username, { items: JSON.stringify(items) });
    const updated = await findUser(user.username);
    res.json({ success: true, quest: getRiftQuestState(updated), profile: getRiftProfile(updated) });
  } catch (error) {
    console.error('Rift quest acceptance error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to accept that Rift quest.' });
  } finally {
    riftEconomyInFlight.delete(usernameKey);
  }
});

app.post('/api/rift/quest/claim', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  const usernameKey = normalizeUsername(req.session.username);
  if (riftEconomyInFlight.has(usernameKey)) return res.status(409).json({ success: false, error: 'Another Rift transaction is in progress.' });
  riftEconomyInFlight.add(usernameKey);
  try {
    const user = await findUser(req.session.username);
    if (!user?.rift_realm_unlocked) return res.status(403).json({ success: false, error: 'Unlock the Rift Realm first.' });
    const activeQuest = getRiftQuestState(user);
    const quest = RIFT_QUESTS.find(entry => entry.id === activeQuest?.id);
    if (!quest || activeQuest.status !== 'complete') return res.status(400).json({ success: false, error: 'Complete a Rift quest before claiming its reward.' });
    const items = normalizeRecord(user.items);
    items.rift_shards = (Number(items.rift_shards ?? items.rift_coins) || 0) + quest.shards;
    delete items.rift_coins;
    items.rift_xp = (Number(items.rift_xp) || 0) + quest.xp;
    items.rift_quest = { id: quest.id, status: 'claimed' };
    await updateUser(user.username, { items: JSON.stringify(items) });
    const updated = await findUser(user.username);
    res.json({ success: true, quest: getRiftQuestState(updated), profile: getRiftProfile(updated), user: sanitizeUser(updated), reward: { shards: quest.shards, xp: quest.xp } });
  } catch (error) {
    console.error('Rift quest claim error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to claim that Rift quest reward.' });
  } finally {
    riftEconomyInFlight.delete(usernameKey);
  }
});

app.post('/api/rift/stats/allocate', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  const stat = String(req.body?.stat || '');
  const amount = Number(req.body?.amount ?? 1);
  if (!['damage', 'speed', 'luck'].includes(stat) || !Number.isSafeInteger(amount) || amount < 1 || amount > 10) {
    return res.status(400).json({ success: false, error: 'Choose a valid stat and 1–10 points.' });
  }
  try {
    const user = await findUser(req.session.username);
    if (!user?.rift_realm_unlocked) return res.status(403).json({ success: false, error: 'Unlock the Rift Realm first.' });
    const profile = getRiftProfile(user);
    if (profile.availablePoints < amount) return res.status(400).json({ success: false, error: 'Not enough Rift stat points.' });
    if (profile.stats[stat] + amount > 99) return res.status(400).json({ success: false, error: 'Rift stats are capped at 99.' });
    const items = normalizeRecord(user.items);
    const stats = normalizeRecord(items.rift_stats);
    stats[stat] = (Number(stats[stat]) || 0) + amount;
    items.rift_stats = stats;
    await updateUser(user.username, { items: JSON.stringify(items) });
    const updated = await findUser(user.username);
    if (stat === 'speed') updateRiftLobbyMovement(updated);
    res.json({ success: true, profile: getRiftProfile(updated), user: sanitizeUser(updated) });
  } catch (error) {
    console.error('Rift stat allocation error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to allocate Rift stat points.' });
  }
});

app.post('/api/rift/shop/buy', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  const itemKey = String(req.body?.item || '');
  const item = Object.hasOwn(RIFT_SHOP_ITEMS, itemKey) ? RIFT_SHOP_ITEMS[itemKey] : null;
  if (!item) return res.status(400).json({ success: false, error: 'Choose a valid Rift shop item.' });
  const usernameKey = normalizeUsername(req.session.username);
  if (riftEconomyInFlight.has(usernameKey)) return res.status(409).json({ success: false, error: 'Another Rift transaction is in progress.' });
  riftEconomyInFlight.add(usernameKey);
  try {
    const user = await findUser(req.session.username);
    if (!user?.rift_realm_unlocked) return res.status(403).json({ success: false, error: 'Unlock the Rift Realm first.' });
    if (item.ownerOnly && !isOwnerUser(user)) return res.status(403).json({ success: false, error: 'That Rift item is reserved for the Owner Vault.' });
    if (item.adminOnly && !isAdministratorUser(user)) return res.status(403).json({ success: false, error: 'That Rift item is reserved for the Admin Vault.' });
    const items = normalizeRecord(user.items);
    const shards = Math.max(0, Math.floor(Number(items.rift_shards ?? items.rift_coins) || 0));
    if (shards < item.cost) return res.status(400).json({ success: false, error: 'Not enough Rift Shards.' });
    const potions = normalizeRecord(items.rift_potions);
    if (item.type === 'weapon') {
      const owned = Array.isArray(items.rift_weapons) ? items.rift_weapons.filter(key => Object.hasOwn(RIFT_SHOP_ITEMS, key)) : [];
      if (owned.includes(itemKey) || items.rift_weapon === itemKey) return res.status(400).json({ success: false, error: 'You already own that weapon.' });
      items.rift_weapons = [...new Set([...owned, items.rift_weapon, itemKey].filter(key => Object.hasOwn(RIFT_SHOP_ITEMS, key) && RIFT_SHOP_ITEMS[key].type === 'weapon'))];
      items.rift_weapon = itemKey;
    } else if (item.type === 'ability') {
      const owned = Array.isArray(items.rift_abilities) ? items.rift_abilities.filter(key => Object.hasOwn(RIFT_SHOP_ITEMS, key)) : [];
      if (owned.includes(itemKey) || items.rift_ability === itemKey) return res.status(400).json({ success: false, error: 'You already own that ability.' });
      items.rift_abilities = [...new Set([...owned, items.rift_ability, itemKey].filter(key => Object.hasOwn(RIFT_SHOP_ITEMS, key) && RIFT_SHOP_ITEMS[key].type === 'ability'))];
      items.rift_ability = itemKey;
    } else {
      if ((Number(potions[item.inventoryKey]) || 0) >= 99) return res.status(400).json({ success: false, error: 'Potion stack limit reached.' });
      potions[item.inventoryKey] = (Number(potions[item.inventoryKey]) || 0) + 1;
      items.rift_potions = potions;
    }
    items.rift_shards = shards - item.cost;
    delete items.rift_coins;
    await updateUser(user.username, { items: JSON.stringify(items) });
    const updated = await findUser(user.username);
    res.json({ success: true, profile: getRiftProfile(updated), user: sanitizeUser(updated), item: item.name });
  } catch (error) {
    console.error('Rift shop purchase error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to purchase that Rift item.' });
  } finally {
    riftEconomyInFlight.delete(usernameKey);
  }
});

app.post('/api/rift/shop/equip', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  const itemKey = String(req.body?.item || '');
  const item = Object.hasOwn(RIFT_SHOP_ITEMS, itemKey) ? RIFT_SHOP_ITEMS[itemKey] : null;
  if (!item || !['weapon', 'ability'].includes(item.type)) return res.status(400).json({ success: false, error: 'Choose a valid Rift weapon or ability.' });
  const usernameKey = normalizeUsername(req.session.username);
  if (riftEconomyInFlight.has(usernameKey)) return res.status(409).json({ success: false, error: 'Another Rift transaction is in progress.' });
  riftEconomyInFlight.add(usernameKey);
  try {
    const user = await findUser(req.session.username);
    if (!user?.rift_realm_unlocked) return res.status(403).json({ success: false, error: 'Unlock the Rift Realm first.' });
    if (item.ownerOnly && !isOwnerUser(user)) return res.status(403).json({ success: false, error: 'That Rift item is reserved for the Owner Vault.' });
    if (item.adminOnly && !isAdministratorUser(user)) return res.status(403).json({ success: false, error: 'That Rift item is reserved for the Admin Vault.' });
    const items = normalizeRecord(user.items);
    const inventoryKey = item.type === 'weapon' ? 'rift_weapons' : 'rift_abilities';
    const equippedKey = item.type === 'weapon' ? 'rift_weapon' : 'rift_ability';
    const owned = Array.isArray(items[inventoryKey]) ? items[inventoryKey] : [];
    if (!owned.includes(itemKey) && items[equippedKey] !== itemKey) return res.status(403).json({ success: false, error: 'Purchase that item before equipping it.' });
    items[equippedKey] = itemKey;
    await updateUser(user.username, { items: JSON.stringify(items) });
    const updated = await findUser(user.username);
    const identity = getRiftPlayerIdentity(updated);
    const lobbyPlayer = riftLobbyPlayers.get(normalizeUsername(user.username));
    if (lobbyPlayer) {
      lobbyPlayer.weapon = identity.weapon;
      lobbyPlayer.weaponModel = identity.weaponModel;
    }
    res.json({ success: true, profile: getRiftProfile(updated), user: sanitizeUser(updated), item: item.name });
    if (lobbyPlayer) broadcastRiftLobby();
  } catch (error) {
    console.error('Rift item equip error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to equip that Rift item.' });
  } finally {
    riftEconomyInFlight.delete(usernameKey);
  }
});

app.post('/api/rift/convert', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  const amount = Number(req.body?.shards);
  if (!Number.isSafeInteger(amount) || amount < 1) {
    return res.status(400).json({ success: false, error: 'Enter a whole number of at least 1 Rift Shard.' });
  }
  const usernameKey = normalizeUsername(req.session.username);
  if (riftEconomyInFlight.has(usernameKey)) return res.status(409).json({ success: false, error: 'Another Rift transaction is in progress.' });
  riftEconomyInFlight.add(usernameKey);
  try {
    const user = await findUser(req.session.username);
    if (!user?.rift_realm_unlocked) return res.status(403).json({ success: false, error: 'Unlock the Rift Realm first.' });
    const items = normalizeRecord(user.items);
    const currentShards = Math.max(0, Math.floor(Number(items.rift_shards ?? items.rift_coins) || 0));
    if (currentShards < amount) return res.status(400).json({ success: false, error: 'You do not have enough Rift Shards.' });
    const currentCoins = Math.max(0, Math.floor(Number(user.coins) || 0));
    const coinsToAdd = amount * 100_000_000;
    if (!Number.isSafeInteger(coinsToAdd) || !Number.isSafeInteger(currentCoins + coinsToAdd) || currentCoins + coinsToAdd > MAX_PROGRESSION_VALUE) {
      return res.status(400).json({ success: false, error: 'Your coin balance would exceed the account limit.' });
    }
    items.rift_shards = currentShards - amount;
    delete items.rift_coins;
    await updateUser(user.username, {
      items: JSON.stringify(items),
      coins: currentCoins + coinsToAdd
    });
    const updated = await findUser(user.username);
    res.json({
      success: true,
      converted: { shards: amount, coins: coinsToAdd },
      profile: getRiftProfile(updated),
      user: sanitizeUser(updated)
    });
  } catch (error) {
    console.error('Rift shard conversion error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to convert Rift Shards.' });
  } finally {
    riftEconomyInFlight.delete(usernameKey);
  }
});

app.post('/api/rift/potion/use', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  const potionKey = String(req.body?.potion || '');
  const potion = Object.values(RIFT_SHOP_ITEMS).find(item => item.inventoryKey === potionKey);
  if (!potion) return res.status(400).json({ success: false, error: 'Choose a valid Rift potion.' });
  try {
    const user = await findUser(req.session.username);
    if (!user?.rift_realm_unlocked) return res.status(403).json({ success: false, error: 'Unlock the Rift Realm first.' });
    const items = normalizeRecord(user.items);
    const potions = normalizeRecord(items.rift_potions);
    if ((Number(potions[potionKey]) || 0) < 1) return res.status(400).json({ success: false, error: 'You do not have that Rift potion.' });
    potions[potionKey] -= 1;
    items.rift_potions = potions;
    items.rift_buff = {
      name: potion.name,
      speedMultiplier: potion.speedMultiplier,
      luckMultiplier: potion.luckMultiplier,
      endsAt: Date.now() + 120000
    };
    await updateUser(user.username, { items: JSON.stringify(items) });
    const updated = await findUser(user.username);
    updateRiftLobbyMovement(updated);
    res.json({ success: true, profile: getRiftProfile(updated), user: sanitizeUser(updated) });
  } catch (error) {
    console.error('Rift potion use error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to use that Rift potion.' });
  }
});

app.post('/api/rift/chest/open', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  try {
    const user = await findUser(req.session.username);
    if (!user?.rift_realm_unlocked) return res.status(403).json({ success: false, error: 'Unlock the Rift Realm first.' });
    const items = normalizeRecord(user.items);
    if ((Number(items.rift_chest) || 0) < 1) return res.status(400).json({ success: false, error: 'Defeat a Rift boss to earn a Rift Chest.' });
    items.rift_chest -= 1;
    const profile = getRiftProfile(user);
    const buff = normalizeRecord(items.rift_buff);
    const luckMultiplier = Number(buff.endsAt) > Date.now() ? Math.min(99, Math.max(1, Number(buff.luckMultiplier) || 1)) : 1;
    const luckBonus = Math.min(99, profile.stats.luck * 0.1 + (luckMultiplier - 1) * 0.5);
    const roll = Math.random() * 100 / (1 + luckBonus * 0.04);
    let reward;
    if (roll < 0.005) {
      const inventory = normalizeInventory(user.inventory);
      inventory.rarities['corrupted-lord-finn'] = (Number(inventory.rarities['corrupted-lord-finn']) || 0) + 1;
      reward = { type: 'rarity', key: 'corrupted-lord-finn', name: 'Corrupted Lord Finn', color: '#ef4444', riftOnly: true };
      await updateUser(user.username, { items: JSON.stringify(items), inventory: JSON.stringify(inventory) });
    } else if (roll < 0.025) {
      const inventory = normalizeInventory(user.inventory);
      inventory.rarities['lord-finn'] = (Number(inventory.rarities['lord-finn']) || 0) + 1;
      reward = { type: 'rarity', key: 'lord-finn', name: 'Lord Finn', color: '#ff5fd2' };
      await updateUser(user.username, { items: JSON.stringify(items), inventory: JSON.stringify(inventory) });
    } else if (roll < 35) {
      const potionKeys = [...new Set(Object.values(RIFT_SHOP_ITEMS).filter(item => item.inventoryKey).map(item => item.inventoryKey))];
      const key = potionKeys[Math.floor(Math.random() * potionKeys.length)];
      const potions = normalizeRecord(items.rift_potions);
      potions[key] = (Number(potions[key]) || 0) + 1;
      items.rift_potions = potions;
      reward = { type: 'potion', key, name: RIFT_SHOP_ITEMS[Object.keys(RIFT_SHOP_ITEMS).find(shopKey => RIFT_SHOP_ITEMS[shopKey].inventoryKey === key)]?.name || `${key} Potion` };
      await updateUser(user.username, { items: JSON.stringify(items) });
    } else {
      const drops = [
        { key: 'ancient_ore', name: 'Ancient Ore', amount: 1 },
        { key: 'light_essence', name: 'Light Essence', amount: 1 },
        { key: 'molten_rock', name: 'Molten Rock', amount: 10 },
        { key: 'empty_vial', name: 'Empty Vial', amount: 2 },
        { key: 'finn_energy', name: 'Finn Energy', amount: 1 }
      ];
      const drop = drops[Math.floor(Math.random() * drops.length)];
      items[drop.key] = (Number(items[drop.key]) || 0) + drop.amount;
      reward = { type: 'item', ...drop };
      await updateUser(user.username, { items: JSON.stringify(items) });
    }
    const updated = await findUser(user.username);
    res.json({ success: true, reward, profile: getRiftProfile(updated), user: sanitizeUser(updated) });
  } catch (error) {
    console.error('Rift chest error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to open a Rift Chest.' });
  }
});

app.post('/api/enter-dimension', async (req, res) => {
  if (!req.session || !req.session.username) {
    return res.status(401).json({ success: false, error: 'Unauthorized.' });
  }
  const { dimension } = req.body || {};
  if (!['deep-sea', 'forge-realm', 'rift-realm'].includes(dimension)) {
    return res.status(400).json({ success: false, error: 'Invalid dimension.' });
  }

  try {
    const user = await findUser(req.session.username);
    if (!user) return res.status(404).json({ success: false, error: 'User not found.' });
    await updateUser(user.username, {
      portal_unlocked: true,
      sea_realm_unlocked: true,
      forge_realm_unlocked: true,
      rift_realm_unlocked: true
    });
    const updated = await findUser(user.username);
    res.json({ success: true, user: sanitizeUser(updated) });
  } catch (error) {
    console.error('Enter dimension error:', error);
    res.status(500).json({ success: false, error: 'Unable to enter dimension.' });
  }
});

app.post('/api/forge/craft', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  try {
    const user = await findUser(req.session.username);
    if (!user?.forge_realm_unlocked) return res.status(403).json({ success: false, error: 'Forge Realm access is required.' });
    const items = normalizeRecord(user.items);
    const potions = normalizeRecord(user.potions);
    const recipe = String(req.body?.recipe || '');
    if (recipe === 'luck-v') {
      if ((Number(items.empty_vial) || 0) < 1 || (Number(potions.luck) || 0) < 3) {
        return res.status(400).json({ success: false, error: 'Requires 1 Empty Vial and 3 Luck Potion I.' });
      }
      items.empty_vial -= 1;
      potions.luck -= 3;
      potions['luck-v'] = (Number(potions['luck-v']) || 0) + 1;
    } else if (recipe === 'event-controller') {
      if ((Number(items.clovers) || 0) < 10 || (Number(items.old_potato_sticker) || 0) < 3) {
        return res.status(400).json({ success: false, error: 'Requires 10 Clover Leaves and 3 Old Potato Stickers.' });
      }
      items.clovers -= 10;
      items.old_potato_sticker -= 3;
      items.event_controller = (Number(items.event_controller) || 0) + 1;
    } else if (recipe === 'coin-ii') {
      if ((Number(items.fragments) || 0) < 5 || (Number(items.empty_vial) || 0) < 2) {
        return res.status(400).json({ success: false, error: 'Requires 5 Portal Fragments and 2 Empty Vials.' });
      }
      items.fragments -= 5;
      items.empty_vial -= 2;
      potions['coin-ii'] = (Number(potions['coin-ii']) || 0) + 1;
    } else {
      return res.status(400).json({ success: false, error: 'Unknown Forge recipe.' });
    }
    await updateUser(req.session.username, { items: JSON.stringify(items), potions: JSON.stringify(potions) });
    const updated = await findUser(req.session.username);
    res.json({ success: true, user: sanitizeUser(updated) });
  } catch (error) {
    console.error('Forge craft error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to craft that item.' });
  }
});

app.post('/api/forge/use-event-controller', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  try {
    const user = await findUser(req.session.username);
    if (!user?.forge_realm_unlocked) return res.status(403).json({ success: false, error: 'Forge Realm access is required.' });
    const eventName = String(req.body?.eventName || '');
    if (!Object.prototype.hasOwnProperty.call(GAME_EVENTS, eventName)) {
      return res.status(400).json({ success: false, error: 'Choose a valid event.' });
    }
    if (GAME_EVENTS[eventName].ownerOnly) {
      return res.status(403).json({ success: false, error: 'This event can only be started from the Owner Panel.' });
    }
    if (GAME_EVENTS[eventName].panelOnly) {
      return res.status(403).json({ success: false, error: 'This event can only be started from an Admin or Owner Panel.' });
    }
    if (gameShutdown) return res.status(503).json({ success: false, error: 'Events are unavailable during shutdown.' });
    const items = normalizeRecord(user.items);
    if ((Number(items.event_controller) || 0) < 1) return res.status(400).json({ success: false, error: 'You need an Event Controller.' });
    items.event_controller -= 1;
    await updateUser(req.session.username, { items: JSON.stringify(items) });
    const event = startGameEvent(eventName, user.username, 120, 'event-controller');
    const updated = await findUser(req.session.username);
    res.json({ success: true, event: { title: event.title, durationSeconds: event.durationSeconds }, user: sanitizeUser(updated) });
  } catch (error) {
    console.error('Event Controller error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to activate the Event Controller.' });
  }
});

app.post('/api/sea/dive/start', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  try {
    const user = await findUser(req.session.username);
    if (!user?.sea_realm_unlocked) {
      return res.status(403).json({ success: false, error: 'Unlock the Sea Realm before diving.' });
    }
    const key = normalizeUsername(req.session.username);
    let session = activeDiveSessions.get(key);
    const now = Date.now();
    if (session?.nodes.every(node => node.collected) && now < session.cooldownUntil) {
      return res.status(429).json({ success: false, serverTime: now, retryAfterMs: session.cooldownUntil - now, cooldownUntil: session.cooldownUntil, dive: getDiveState(session), error: 'You must wait two minutes between dives.' });
    }
    if (!session || session.nodes.every(node => node.collected)) {
      session = createDiveSession();
      activeDiveSessions.set(key, session);
    }
    res.json({ success: true, serverTime: Date.now(), dive: getDiveState(session) });
  } catch (error) {
    console.error('Dive start error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to start the dive.' });
  }
});

app.post('/api/sea/dive/collect', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  const key = normalizeUsername(req.session.username);
  const session = activeDiveSessions.get(key);
  if (!session) return res.status(409).json({ success: false, error: 'Start a dive before collecting signals.' });
  const node = session.nodes.find(candidate => candidate.id === String(req.body?.nodeId || '') && !candidate.collected);
  if (!node) return res.status(409).json({ success: false, error: 'That signal was already collected or is no longer available.' });

  node.collected = true;
  const username = req.session.username;
  const user = await findUser(username);
  const selection = selectWeightedOption(getActiveDiveOptions(), getLuckMultiplier(username, 'deep-sea'));
  const result = { ...selection.result, rollChance: selection.rollChance };
  const inventory = normalizeInventory(user.inventory);
  const items = normalizeRecord(user.items, { fragments: 0, clovers: 0, essence: 0, old_potato_sticker: 0, empty_vial: 0, treasure_chest: 0 });
  const potions = normalizeRecord(user.potions, { luck: 0, 'luck-ii': 0, coin: 0, speed: 0 });
  if (result.itemType === 'potion') {
    const potionType = ['luck', 'luck-ii', 'coin', 'speed'][Math.floor(Math.random() * 4)];
    potions[potionType] = (Number(potions[potionType]) || 0) + 1;
    result.name = `${POTION_CATALOG[potionType].name} Cache`;
    result.potionType = potionType;
  } else if (result.key === 'treasure-chest') {
    items.treasure_chest = (Number(items.treasure_chest) || 0) + 1;
  } else {
    inventory.rarities[result.key] = (Number(inventory.rarities[result.key]) || 0) + 1;
  }
  result.serialNumber = await assignHalloweenSerial(result.key, inventory);
  const event = getActiveGameEvent();
  const coinMultiplier = Math.min(99, (event?.coinMultiplier || 1) * getActiveEffectMultiplier(username, 'coin'));
  const reward = Math.round(Math.round((Number(result.reward) || 0) * coinMultiplier) + (event?.bonusCoins || 0));
  const coins = addProgressionValue(user.coins, reward);
  result.reward = reward;
  const titles = getUnlockedTitles({ ...user, inventory, items, coins });
  await updateUser(username, {
    inventory: JSON.stringify(inventory),
    items: JSON.stringify(items),
    potions: JSON.stringify(potions),
    coins,
    titles: JSON.stringify(titles)
  });
  const updatedUser = await findUser(username);
  if (result.isGlobal) {
    result.globalRevealToken = createGlobalRevealToken(user.username, result);
  }
  if (session.nodes.every(candidate => candidate.collected)) session.cooldownUntil = Date.now() + 120000;
  res.json({ success: true, serverTime: Date.now(), dive: getDiveState(session), result: { ...result, user: sanitizeUser(updatedUser) } });
});

app.post('/api/sea/open-treasure-chest', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  try {
    const user = await findUser(req.session.username);
    if (!user?.sea_realm_unlocked) return res.status(403).json({ success: false, error: 'Sea Realm access is required.' });
    const items = normalizeRecord(user.items, { treasure_chest: 0, old_potato_sticker: 0, empty_vial: 0 });
    if ((Number(items.treasure_chest) || 0) < 1) {
      return res.status(400).json({ success: false, error: 'You do not have a Treasure Chest.' });
    }
    items.treasure_chest -= 1;
    items.old_potato_sticker = (Number(items.old_potato_sticker) || 0) + 1;
    items.empty_vial = (Number(items.empty_vial) || 0) + 1;
    const titles = getUnlockedTitles({ ...user, items });
    await updateUser(req.session.username, { items: JSON.stringify(items), titles: JSON.stringify(titles) });
    const updatedUser = await findUser(req.session.username);
    res.json({ success: true, contents: ['Old Potato Sticker', 'Empty Vial'], user: sanitizeUser(updatedUser) });
  } catch (error) {
    console.error('Treasure chest error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to open the Treasure Chest.' });
  }
});

app.get('/api/admin/users', async (req, res) => {
  if (!req.session || !req.session.username) {
    return res.status(401).json({ success: false, error: 'Unauthorized.' });
  }
  const user = await findUser(req.session.username);
  if (!user || !user.is_admin) {
    return res.status(403).json({ success: false, error: 'Admin access required.' });
  }

  try {
    if (pool) {
      const result = await executeQuery('SELECT * FROM users ORDER BY username ASC');
      const users = result.rows.map(sanitizeUser);
      return res.json({ success: true, users });
    }
    const users = Object.values(inMemoryStore.users).map(sanitizeUser);
    res.json({ success: true, users });
  } catch (error) {
    console.error('Admin users error:', error);
    res.status(500).json({ success: false, error: 'Unable to load users.' });
  }
});

app.get('/api/admin/inbox-log', async (req, res) => {
    if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
    const user = await findUser(req.session.username);
    if (!user || !hasAdminPanelAccess(user)) return res.status(403).json({ success: false, error: 'Admin Panel access required.' });
    try {
      if (pool) {
        const result = await executeQuery(
          `SELECT id, sender, recipient, message, gift_type AS "giftType", gift_key AS "giftKey",
                  gift_amount AS "giftAmount", created_at AS "createdAt"
           FROM inbox_messages ORDER BY created_at DESC, id DESC LIMIT 200`
        );
        return res.json({ success: true, messages: result.rows });
      }
      const messages = [...inMemoryStore.inboxMessages]
        .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
        .slice(0, 200)
        .map(message => ({
          id: message.id,
          sender: message.sender,
          recipient: message.recipient,
          message: message.message,
          giftType: message.giftType,
          giftKey: message.giftKey,
          giftAmount: message.giftAmount,
          createdAt: message.createdAt
        }));
      res.json({ success: true, messages });
    } catch (error) {
      console.error('Admin inbox log error:', error.message || error);
      res.status(503).json({ success: false, error: 'Unable to load inbox activity.' });
    }
  });

app.get('/api/admin/audit', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  const user = await findUser(req.session.username);
  if (!user || !hasAdminPanelAccess(user)) return res.status(403).json({ success: false, error: 'Admin Panel access required.' });
  try {
    if (pool) {
      const result = await executeQuery(
        'SELECT actor, action, target, details, created_at AS "createdAt" FROM admin_audit_log ORDER BY created_at DESC LIMIT 100'
      );
      return res.json({ success: true, records: result.rows });
    }
    res.json({ success: true, records: inMemoryStore.adminAudit.slice(0, 100) });
  } catch (error) {
    console.error('Admin audit load error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to load admin activity.' });
  }
});

app.get('/api/admin/rules-agreements', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  try {
    const user = await findUser(req.session.username);
    if (!user || !hasAdminPanelAccess(user)) {
      return res.status(403).json({ success: false, error: 'Admin Panel access required.' });
    }
    if (pool) {
      const result = await executeQuery(
        'SELECT username, rules_agreed_at AS "agreedAt" FROM users ORDER BY username ASC'
      );
      return res.json({ success: true, records: result.rows });
    }
    const records = Object.values(inMemoryStore.users)
      .map(account => ({ username: account.username, agreedAt: account.rules_agreed_at || null }))
      .sort((left, right) => left.username.localeCompare(right.username));
    res.json({ success: true, records });
  } catch (error) {
    console.error('Rules agreement log error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to load the Rules Agreement Log.' });
  }
});

async function renamePlayerAccount(oldUsername, newUsername) {
  if (pool) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const inserted = await client.query(
        `INSERT INTO users (username, password, coins, spins, inventory, achievements, is_admin, potions, items, titles, redeemed_codes, active_title, portal_unlocked, sea_realm_unlocked, forge_realm_unlocked, rift_realm_unlocked, is_banned, ban_reason, created_at, last_login, playtime_seconds, rules_agreed_at)
         SELECT $1, password, coins, spins, inventory, achievements, is_admin, potions, items, titles, redeemed_codes, active_title, portal_unlocked, sea_realm_unlocked, forge_realm_unlocked, rift_realm_unlocked, is_banned, ban_reason, created_at, last_login, playtime_seconds, rules_agreed_at
         FROM users WHERE username = $2 RETURNING username`,
        [newUsername, oldUsername]
      );
      if (!inserted.rowCount) throw new Error('Player account changed before the rename completed.');
      await client.query('UPDATE inbox_messages SET sender = $1 WHERE sender = $2', [newUsername, oldUsername]);
      await client.query('UPDATE inbox_messages SET recipient = $1 WHERE recipient = $2', [newUsername, oldUsername]);
      await client.query('UPDATE limited_code_redemptions SET username = $1 WHERE username = $2', [newUsername, oldUsername]);
      await client.query('UPDATE chat_messages SET username = $1 WHERE username = $2', [newUsername, oldUsername]);
      await client.query('UPDATE chat_messages SET reply_to_username = $1 WHERE reply_to_username = $2', [newUsername, oldUsername]);
      await client.query('DELETE FROM users WHERE username = $1', [oldUsername]);
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } else {
    const account = inMemoryStore.users[oldUsername];
    if (!account) throw new Error('Player account not found.');
    delete inMemoryStore.users[oldUsername];
    inMemoryStore.users[newUsername] = { ...account, username: newUsername };
    inMemoryStore.chatMessages.forEach(message => {
      if (message.username === oldUsername) message.username = newUsername;
      if (message.replyTo?.username === oldUsername) message.replyTo.username = newUsername;
    });
    inMemoryStore.inboxMessages.forEach(message => {
      if (message.sender === oldUsername) message.sender = newUsername;
      if (message.recipient === oldUsername) message.recipient = newUsername;
    });
  }

  const oldKey = normalizeUsername(oldUsername);
  const newKey = normalizeUsername(newUsername);
  if (playtimeLastTick.has(oldKey)) {
    playtimeLastTick.set(newKey, playtimeLastTick.get(oldKey));
    playtimeLastTick.delete(oldKey);
  }
  if (activeEffectsStore[oldKey]) {
    activeEffectsStore[newKey] = activeEffectsStore[oldKey];
    delete activeEffectsStore[oldKey];
  }
  if (activeDiveSessions.has(oldKey)) {
    activeDiveSessions.set(newKey, activeDiveSessions.get(oldKey));
    activeDiveSessions.delete(oldKey);
  }
  if (pendingGlobalReveals.has(oldKey)) {
    pendingGlobalReveals.set(newKey, pendingGlobalReveals.get(oldKey));
    pendingGlobalReveals.delete(oldKey);
  }
  limitedCodeClaims.forEach(claimants => {
    if (claimants.delete(oldUsername)) claimants.add(newUsername);
  });

  const sessions = await new Promise(resolve => sessionStore.all((error, records) => resolve(error ? {} : records || {})));
  await Promise.all(Object.entries(sessions).filter(([, storedSession]) => normalizeUsername(storedSession.username) === oldKey).map(([sessionId, storedSession]) => new Promise(resolve => {
    storedSession.username = newUsername;
    sessionStore.set(sessionId, storedSession, () => resolve());
  })));

  const oldRoom = `user:${oldKey}`;
  const newRoom = `user:${newKey}`;
  const sockets = await io.in(oldRoom).fetchSockets();
  await Promise.all(sockets.map(async socket => {
    if (socket.request?.session && normalizeUsername(socket.request.session.username) === oldKey) {
      socket.request.session.username = newUsername;
      await new Promise(resolve => socket.request.session.save(() => resolve()));
    }
    await socket.leave(oldRoom);
    await socket.join(newRoom);
  }));
}

app.post('/api/admin/users/:username', async (req, res) => {
  if (!req.session?.username) {
    return res.status(401).json({ success: false, error: 'Unauthorized.' });
  }

  try {
    const admin = await findUser(req.session.username);
    if (!admin?.is_admin) {
      return res.status(403).json({ success: false, error: 'Admin access required.' });
    }

    const target = await findUser(req.params.username);
    if (!target) {
      return res.status(404).json({ success: false, error: 'Player not found.' });
    }

    const { type, amount, potion, item, banned, reason, grant } = req.body || {};
    if (type === 'password') {
      const newPassword = String(req.body?.newPassword || '');
      if (newPassword.length < 8 || newPassword.length > 128) {
        return res.status(400).json({ success: false, error: 'New password must be 8–128 characters.' });
      }
      await updateUser(target.username, { password: hashPassword(newPassword) });
      await recordAdminAudit(admin.username, 'Changed player password', target.username);
      return res.json({ success: true, username: target.username });
    }
    if (type === 'username') {
      const targetIsAdmin = target.is_admin || getUnlockedTitles(target).includes('admin');
      const isRenamingSelf = normalizeUsername(target.username) === normalizeUsername(admin.username);
      if (targetIsAdmin && !isRenamingSelf) {
        return res.status(403).json({ success: false, error: 'Admin account usernames cannot be changed here.' });
      }
      const newUsername = String(req.body?.newUsername || '').trim();
      if (!/^[A-Za-z0-9][A-Za-z0-9_-]{2,31}$/.test(newUsername)) {
        return res.status(400).json({ success: false, error: 'Use 3–32 letters, numbers, underscores, or hyphens; start with a letter or number.' });
      }
      if (normalizeUsername(newUsername) === normalizeUsername(target.username)) {
        return res.status(400).json({ success: false, error: 'Choose a different username.' });
      }
      const usernameTaken = pool
        ? (await executeQuery('SELECT 1 FROM users WHERE LOWER(username) = LOWER($1) LIMIT 1', [newUsername])).rows.length > 0
        : Object.keys(inMemoryStore.users).some(username => normalizeUsername(username) === normalizeUsername(newUsername));
      if (usernameTaken) return res.status(409).json({ success: false, error: 'That username is already taken.' });
      const previousUsername = target.username;
      try {
        await renamePlayerAccount(previousUsername, newUsername);
      } catch (error) {
        console.error('Player username change error:', error.message || error);
        return res.status(503).json({ success: false, error: 'Unable to rename this player and preserve their account history.' });
      }
      if (isRenamingSelf) {
        req.session.username = newUsername;
        await new Promise(resolve => req.session.save(error => {
          if (error) console.error('Owner session rename save error:', error.message || error);
          resolve();
        }));
      }
      await recordAdminAudit(admin.username, 'Changed player username', newUsername, `Previous username: ${previousUsername}`);
      return res.json({ success: true, username: newUsername, user: isRenamingSelf ? sanitizeUser(await findUser(newUsername)) : null });
    }
    let updates;
    if (type === 'ban') {
      if (target.is_admin || normalizeUsername(target.username) === normalizeUsername(admin.username)) {
        return res.status(400).json({ success: false, error: 'Administrator accounts cannot be banned here.' });
      }
      if (typeof banned !== 'boolean') {
        return res.status(400).json({ success: false, error: 'Choose whether this player should be banned.' });
      }
      updates = {
        is_banned: banned,
        ban_reason: banned ? String(reason || '').trim().slice(0, 250) : ''
      };
    } else if (type === 'title') {
      if (normalizeUsername(admin.username) !== 'mr_fernanski') {
        return res.status(403).json({ success: false, error: 'Only Mr Fernanski can grant special titles.' });
      }
      const titleId = String(req.body?.titleId || 'admin');
      if (!['admin', 'birthday-boy'].includes(titleId)) return res.status(400).json({ success: false, error: 'Choose a valid special title.' });
      if (typeof grant !== 'boolean') return res.status(400).json({ success: false, error: 'Choose whether to grant the title.' });
      const titles = getUnlockedTitles(target).filter(title => title !== titleId);
      if (grant) titles.push(titleId);
      updates = {
        titles: JSON.stringify(titles),
        ...(!grant && target.active_title === titleId ? { active_title: null } : {})
      };
    } else if (type === 'forge-realm') {
      if (typeof grant !== 'boolean') return res.status(400).json({ success: false, error: 'Choose whether Forge access should be enabled.' });
      updates = { forge_realm_unlocked: grant };
    } else if (type === 'rift-realm') {
      if (typeof grant !== 'boolean') return res.status(400).json({ success: false, error: 'Choose whether Rift access should be enabled.' });
      updates = { rift_realm_unlocked: grant };
    } else {
      const quantity = Number(amount);
      if (!Number.isSafeInteger(quantity) || quantity < 0) {
        return res.status(400).json({ success: false, error: 'Enter a valid whole-number amount.' });
      }
      if (type === 'coins') {
        if (quantity > MAX_PROGRESSION_VALUE) {
          return res.status(400).json({ success: false, error: 'Coin balance is too large.' });
        }
        updates = { coins: quantity };
      } else if (type === 'spins') {
        if (quantity > MAX_PROGRESSION_VALUE) {
          return res.status(400).json({ success: false, error: 'Roll count is too large.' });
        }
        updates = { spins: quantity };
      } else if (type === 'potion' && Object.prototype.hasOwnProperty.call(POTION_CATALOG, potion) && quantity >= 1 && quantity <= 99) {
        const potions = normalizeRecord(target.potions, { luck: 0, 'luck-ii': 0, coin: 0, speed: 0 });
        potions[potion] = Math.min(999, (Number(potions[potion]) || 0) + quantity);
        updates = { potions: JSON.stringify(potions) };
        } else if (type === 'item' && ['fragments', 'clovers', 'essence', 'light_essence', 'finn_energy', 'molten_rock', 'ancient_ore', 'event_controller', 'old_potato_sticker', 'empty_vial', 'treasure_chest', 'giant_present'].includes(item) && quantity >= 1 && quantity <= 99) {
        const items = normalizeRecord(target.items);
        items[item] = Math.min(999, (Number(items[item]) || 0) + quantity);
        updates = { items: JSON.stringify(items) };
      } else {
        return res.status(400).json({ success: false, error: 'Invalid player adjustment.' });
      }
    }

    await updateUser(target.username, updates);
    await recordAdminAudit(admin.username, `Updated player ${type}`, target.username, type === 'ban' ? (banned ? updates.ban_reason : 'Ban removed') : 'Account settings changed');
    const updatedTarget = { ...target, ...updates };
    if (typeof updatedTarget.potions === 'string') updatedTarget.potions = normalizeRecord(updatedTarget.potions);
    if (typeof updatedTarget.items === 'string') updatedTarget.items = normalizeRecord(updatedTarget.items);
    if (type === 'ban') {
      const room = `user:${normalizeUsername(target.username)}`;
      if (banned) {
        const sockets = await io.in(room).fetchSockets();
        sockets.forEach(socket => { socket.data.isBanned = true; });
      }
      io.to(room).emit(banned ? 'player-banned' : 'player-unbanned', { reason: updates.ban_reason });
      if (banned) {
        setTimeout(() => io.in(room).disconnectSockets(true), 500).unref?.();
      }
    }
    res.json({ success: true, user: sanitizeUser(updatedTarget) });
  } catch (error) {
    console.error('Admin player update error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to update player. Check the database and try again.' });
  }
});

app.post('/api/admin/global-drop', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  try {
    const admin = await findUser(req.session.username);
    if (!admin?.is_admin) return res.status(403).json({ success: false, error: 'Admin access required.' });
    const type = String(req.body?.type || '');
    const key = String(req.body?.key || '');
    const amount = Number(req.body?.amount);
    const ownerMessage = String(req.body?.message || '').trim().slice(0, 500);
    if (!Number.isSafeInteger(amount) || amount < 1 || amount > 99) {
      return res.status(400).json({ success: false, error: 'Choose a quantity from 1 to 99.' });
    }

    const rarity = [...CORE_RARITIES, ...DIVE_OPTIONS].find(option => option.key === key && !option.isItem && !option.halloweenOnly && (!option.christmasOnly || isChristmasUpdateActive()));
    const itemKeys = ['fragments', 'clovers', 'essence', 'light_essence', 'finn_energy', 'molten_rock', 'ancient_ore', 'event_controller', 'old_potato_sticker', 'empty_vial', 'treasure_chest', 'giant_present'];
    if (!((type === 'rarity' && rarity) || (type === 'potion' && POTION_CATALOG[key]) || (type === 'item' && itemKeys.includes(key)))) {
      return res.status(400).json({ success: false, error: 'Choose a valid rarity, potion, or item.' });
    }

    const recipients = pool
      ? (await executeQuery('SELECT username FROM users')).rows.map(user => user.username)
      : Object.keys(inMemoryStore.users);

    const itemNames = { fragments: 'Portal Fragment', clovers: 'Clover Leaf', essence: 'Sea Essence', light_essence: 'Light Essence', finn_energy: 'Finn Energy', molten_rock: 'Molten Rock', ancient_ore: 'Ancient Ore', event_controller: 'Event Controller', old_potato_sticker: 'Old Potato Sticker', empty_vial: 'Empty Vial', treasure_chest: 'Treasure Chest', giant_present: 'Giant Present' };
    const name = type === 'rarity' ? rarity.name : type === 'potion' ? POTION_CATALOG[key].name : itemNames[key];
    if (pool) {
      await executeQuery(
        `INSERT INTO inbox_messages (sender, recipient, message, gift_type, gift_key, gift_amount)
         SELECT $1, recipient, $2, $3, $4, $5 FROM unnest($6::text[]) AS targets(recipient)`,
        [admin.username, ownerMessage, type, key, amount, recipients]
      );
    } else {
      recipients.forEach(recipient => inMemoryStore.inboxMessages.push({
        id: crypto.randomUUID(), sender: admin.username, recipient, message: ownerMessage,
        giftType: type, giftKey: key, giftAmount: amount, createdAt: new Date().toISOString(), readAt: null, claimedAt: null
      }));
    }
    recipients.forEach(recipient => io.to(`user:${normalizeUsername(recipient)}`).emit('inbox-message', {
      sender: admin.username, recipient, message: ownerMessage, giftType: type, giftKey: key, giftAmount: amount
    }));
    const announcement = `${admin.username} sent ${amount} × ${name} to every inbox. Claim it there.${ownerMessage ? ` ${ownerMessage}` : ''}`;
    const chatRecord = await saveChatMessage(admin.username, announcement, 'OWNER PANEL DROP', '#fbbf24', false, true);
    await recordAdminAudit(admin.username, 'Sent global drop', '', `${amount} × ${name} to ${recipients.length} players`);
    io.emit('global-chat-message', chatRecord);
    io.emit('global-drop', { type, key, amount, name, pendingClaim: true });
    return res.json({ success: true, count: recipients.length, name, amount, pendingClaim: true });
  } catch (error) {
    console.error('Global drop error:', error.message || error);
    return res.status(503).json({ success: false, error: 'Unable to grant the global drop.' });
  }
});

app.get('/api/players/leaderboard', async (req, res) => {
    if (!req.session?.username) return res.status(401).json({ success: false, error: 'Login required.' });
    try {
      const users = pool
        ? (await executeQuery('SELECT * FROM users ORDER BY spins DESC, username ASC')).rows
        : Object.values(inMemoryStore.users);
      const sockets = await io.fetchSockets();
      const online = new Map();
      sockets.forEach(socket => {
        const username = socket.request?.session?.username;
        if (username) online.set(normalizeUsername(username), { username, status: socket.data.activity || 'At the RNG console' });
      });
      const players = users.map(user => {
        const safe = sanitizeUser(user);
        const presence = online.get(normalizeUsername(safe.username));
        return {
          username: safe.username,
          online: Boolean(presence),
          status: presence?.status || 'Offline',
          coins: safe.coins,
          rolls: safe.spins
        };
      }).sort((left, right) => (Number(right.rolls) || 0) - (Number(left.rolls) || 0) || left.username.localeCompare(right.username));
      res.json({ success: true, onlineCount: online.size, players });
    } catch (error) {
      console.error('Leaderboard load error:', error.message || error);
      res.status(503).json({ success: false, error: 'Unable to load players.' });
    }
  });

app.get('/api/mini-admin/overview', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  try {
    const viewer = await findUser(req.session.username);
    if (!viewer || !hasAdminPanelAccess(viewer)) {
      return res.status(403).json({ success: false, error: 'The Admin title is required.' });
    }
    const users = pool
      ? (await executeQuery('SELECT * FROM users ORDER BY username ASC')).rows
      : Object.values(inMemoryStore.users);
    const sockets = await io.fetchSockets();
    const online = new Map();
    sockets.forEach(socket => {
      const username = socket.request?.session?.username;
      if (username) online.set(normalizeUsername(username), socket.data.activity || 'In the lobby');
    });
    const roster = users.map(user => {
      const safe = sanitizeUser(user);
      return {
        username: safe.username,
        online: online.has(normalizeUsername(safe.username)),
        activity: online.get(normalizeUsername(safe.username)) || 'Offline',
        coins: safe.coins,
        spins: safe.spins,
        inventoryTotal: safe.inventoryTotal,
        isAdmin: Boolean(safe.is_admin || (safe.titles || []).includes('admin')),
        isBanned: Boolean(safe.is_banned),
        banReason: safe.ban_reason || ''
      };
    });
    res.json({ success: true, users: roster, onlineCount: online.size, activeEvent: getActiveGameEvent() });
  } catch (error) {
    console.error('Mini admin overview error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to load player activity.' });
  }
});

app.post('/api/mini-admin/users/:username/ban', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  try {
    const moderator = await findUser(req.session.username);
    if (!hasAdminPanelAccess(moderator)) return res.status(403).json({ success: false, error: 'The Admin title is required.' });
    const target = await findUser(req.params.username);
    if (!target) return res.status(404).json({ success: false, error: 'Player not found.' });
    if (normalizeUsername(target.username) === normalizeUsername(moderator.username)
      || target.is_admin || getUnlockedTitles(target).includes('admin')) {
      return res.status(403).json({ success: false, error: 'Admins cannot change access for themselves or another admin.' });
    }
    const { banned, reason } = req.body || {};
    if (typeof banned !== 'boolean') return res.status(400).json({ success: false, error: 'Choose whether to ban or unban this player.' });
    const banReason = banned ? String(reason || '').trim().slice(0, 250) : '';
    await updateUser(target.username, { is_banned: banned, ban_reason: banReason });
    const room = `user:${normalizeUsername(target.username)}`;
    io.to(room).emit(banned ? 'player-banned' : 'player-unbanned', { reason: banReason });
    if (banned) setTimeout(() => io.in(room).disconnectSockets(true), 500).unref?.();
    await recordAdminAudit(moderator.username, banned ? 'Banned player' : 'Unbanned player', target.username, banReason);
    res.json({ success: true, username: target.username, isBanned: banned, banReason });
  } catch (error) {
    console.error('Mini admin ban error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to update player access.' });
  }
});

app.post('/api/mini-admin/event', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  try {
    const user = await findUser(req.session.username);
    if (!user || !hasAdminPanelAccess(user)) {
      return res.status(403).json({ success: false, error: 'The Admin title is required.' });
    }
    const eventName = String(req.body?.eventName || '');
    const action = req.body?.action === 'stop' ? 'stop' : 'start';
    if (!['starlight-surge', 'meteor-shower', 'abyssal-resonance', 'prismfall', 'gravity-well', 'confetti-party', 'festive-time', 'year-8-graduation'].includes(eventName)) {
      return res.status(400).json({ success: false, error: 'This event is not available in the Admin Panel.' });
    }
    if (eventName === 'year-8-graduation' && !user.is_admin && !isYear8EventUnlocked()) {
      return res.status(423).json({ success: false, error: 'Year 8 Graduation unlocks for Admins on 10 December 2026.' });
    }
    if (gameShutdown) return res.status(503).json({ success: false, error: 'Events are unavailable during shutdown.' });
    if (action === 'stop') {
      if (activeGameEvent?.eventName !== eventName || activeGameEvent.initiatedBy !== user.username) {
        return res.status(403).json({ success: false, error: 'You can only end your own active event.' });
      }
      stopGameEvent(eventName);
      await recordAdminAudit(user.username, 'Ended game event', eventName);
      return res.json({ success: true, stopped: true });
    }
    if (eventName === 'year-8-graduation') await awardXTicketToAllPlayers();
    const event = startGameEvent(eventName, user.username);
    await recordAdminAudit(user.username, 'Started game event', eventName);
    res.json({ success: true, event: { title: event.title } });
  } catch (error) {
    console.error('Mini admin event error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to manage this event.' });
  }
});

app.post('/api/mini-admin/announcement', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  try {
    const user = await findUser(req.session.username);
    if (!user || !hasAdminPanelAccess(user)) {
      return res.status(403).json({ success: false, error: 'The Admin title is required.' });
    }
    const title = String(req.body?.title || '').trim().slice(0, 80);
    const content = String(req.body?.content || '').trim().slice(0, 500);
    if (!title || !content) return res.status(400).json({ success: false, error: 'Enter an announcement title and message.' });
    const record = await saveChatMessage(user.username, `${title}: ${content}`, 'Admin Panel', '#fb7185', false, false, true);
    await recordAdminAudit(user.username, 'Sent admin announcement', '', title);
    io.emit('chat-message', record);
    io.emit('admin-announcement', { title, content });
    res.json({ success: true });
  } catch (error) {
    console.error('Mini admin announcement error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to send the announcement.' });
  }
});

// Unlock Portal
app.post('/api/unlock-portal', async (req, res) => {
  if (!req.session || !req.session.username) {
    return res.status(401).json({ success: false, error: 'Unauthorized.' });
  }

  try {
    const user = await findUser(req.session.username);
    if (!user) return res.status(404).json({ success: false, error: 'User not found.' });
    await updateUser(user.username, {
      portal_unlocked: true,
      sea_realm_unlocked: true,
      forge_realm_unlocked: true,
      rift_realm_unlocked: true
    });

    const updated = await findUser(user.username);
    res.json({ success: true, user: sanitizeUser(updated) });
  } catch (error) {
    console.error('Portal unlock error:', error);
    res.status(500).json({ success: false, error: 'Failed.' });
  }
});

app.post('/api/admin/announcement', async (req, res) => {
  if (!req.session || !req.session.username) {
    return res.status(401).json({ success: false, error: 'Unauthorized.' });
  }

  const user = await findUser(req.session.username);
  if (!user || !user.is_admin) {
    return res.status(403).json({ success: false, error: 'Admin access required.' });
  }

  const { title, content } = req.body || {};
  if (!String(title || '').trim() || !String(content || '').trim()) {
    return res.status(400).json({ success: false, error: 'Title and content required.' });
  }

  const announcement = {
    id: Date.now().toString(),
    title: String(title).trim().slice(0, 100),
    content: String(content).trim().slice(0, 1000),
    timestamp: new Date().toISOString(),
    admin: user.username
  };

  const chatMsg = {
    username: 'ADMIN ALERT',
    message: `${announcement.title}: ${announcement.content}`,
    timestamp: announcement.timestamp,
    system: false,
    isAnnouncement: true,
    title: 'ADMIN ANNOUNCEMENT',
    titleColor: '#fb923c'
  };
  const persisted = await saveChatMessage(chatMsg.username, chatMsg.message, chatMsg.title, chatMsg.titleColor, false, false, true);
  io.emit('admin-announcement', announcement);
  io.emit('chat-message', persisted);
  await recordAdminAudit(user.username, 'Sent announcement', '', announcement.title);

  res.json({ success: true, announcement });
});

app.get('/api/admin/shutdown', async (req, res) => {
  const user = req.session?.username ? await findUser(req.session.username) : null;
  if (!user?.is_admin) return res.status(403).json({ success: false, error: 'Admin access required.' });
  res.json({ success: true, active: gameShutdown });
});

app.get('/api/admin/headline', async (req, res) => {
  const user = req.session?.username ? await findUser(req.session.username) : null;
  if (!hasAdminPanelAccess(user)) return res.status(403).json({ success: false, error: 'Admin Panel access required.' });
  res.json({ success: true, headline: adminHeadline });
});

app.post('/api/admin/headline', async (req, res) => {
  const user = req.session?.username ? await findUser(req.session.username) : null;
  if (!hasAdminPanelAccess(user)) return res.status(403).json({ success: false, error: 'Admin Panel access required.' });
  if (typeof req.body?.active !== 'boolean') {
    return res.status(400).json({ success: false, error: 'Headline visibility must be enabled or disabled.' });
  }
  const text = String(req.body?.text || '').trim().slice(0, 220);
  if (req.body.active && !text) {
    return res.status(400).json({ success: false, error: 'Enter headline text before enabling it.' });
  }
  const previousHeadline = adminHeadline;
  adminHeadline = normalizeAdminHeadline({ ...req.body, active: req.body.active, text });
  try {
    await persistAdminHeadline();
  } catch (error) {
    adminHeadline = previousHeadline;
    console.error('Headline persistence error:', error.message || error);
    return res.status(503).json({ success: false, error: 'Headline could not be saved. Please try again.' });
  }
  io.emit('admin-headline', adminHeadline);
  await recordAdminAudit(user.username, 'Updated moving headline', '', adminHeadline.active ? adminHeadline.label : 'Headline turned off');
  res.json({ success: true, headline: adminHeadline });
});

app.post('/api/admin/shutdown', async (req, res) => {
  const user = req.session?.username ? await findUser(req.session.username) : null;
  if (!user?.is_admin) return res.status(403).json({ success: false, error: 'Admin access required.' });
  if (typeof req.body?.active !== 'boolean') {
    return res.status(400).json({ success: false, error: 'Shutdown state must be true or false.' });
  }
  gameShutdown = req.body.active;
  await recordAdminAudit(user.username, gameShutdown ? 'Enabled maintenance mode' : 'Resumed game services');
  io.emit('shutdown-state', { active: gameShutdown, message: 'Update or Fix in progress please wait' });
  res.json({ success: true, active: gameShutdown });
});

app.post('/api/admin/change-password', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  const owner = await findUser(req.session.username);
  if (!owner?.is_admin) return res.status(403).json({ success: false, error: 'Owner Panel access required.' });
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || '');
  if (hashPassword(currentPassword) !== owner.password) return res.status(400).json({ success: false, error: 'Current password is incorrect.' });
  if (newPassword.length < 8 || newPassword.length > 128) return res.status(400).json({ success: false, error: 'New password must be 8–128 characters.' });
  await updateUser(owner.username, { password: hashPassword(newPassword) });
  await recordAdminAudit(owner.username, 'Changed owner password');
  res.json({ success: true });
});

app.post('/api/admin/update-shutdown', async (req, res) => {
  const owner = req.session?.username ? await findUser(req.session.username) : null;
  if (!owner?.is_admin) return res.status(403).json({ success: false, error: 'Owner Panel access required.' });
  gameUpdated = true;
  await recordAdminAudit(owner.username, 'Started update shutdown');
  io.emit('game-updated', { message: 'Game has been updated. Please refresh your page.' });
  res.json({ success: true });
});

app.post('/api/admin/owner-command', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Unauthorized.' });
  try {
    const owner = await findUser(req.session.username);
    if (!owner?.is_admin) return res.status(403).json({ success: false, error: 'Owner Panel access required.' });
    const command = String(req.body?.command || '');
    if (command === 'clear-chat') {
      await clearChatHistory();
      io.emit('chat-history', []);
      io.emit('global-chat-history', []);
      await recordAdminAudit(owner.username, 'Cleared chat history');
      return res.json({ success: true, message: 'Player and global chats cleared.' });
    }
    if (command === 'end-active-event') {
      const event = getActiveGameEvent();
      if (!event) return res.status(409).json({ success: false, error: 'No event is currently active.' });
      stopGameEvent(event.eventName);
      await recordAdminAudit(owner.username, 'Ended game event', event.eventName);
      return res.json({ success: true, message: `${event.title} ended.` });
    }
    return res.status(400).json({ success: false, error: 'Unknown Owner Panel command.' });
  } catch (error) {
    console.error('Owner command error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to run that Owner Panel command.' });
  }
});

// Admin broadcast message to all players (short chat message)
app.post('/api/broadcast', async (req, res) => {
  if (!req.session || !req.session.username) {
    return res.status(401).json({ success: false, error: 'Unauthorized.' });
  }
  const user = await findUser(req.session.username);
  if (!user || !user.is_admin) {
    return res.status(403).json({ success: false, error: 'Admin access required.' });
  }

  const { message } = req.body || {};
  if (!message || !String(message).trim()) {
    return res.status(400).json({ success: false, error: 'Message required.' });
  }

  const text = String(message).trim().slice(0, 500);
  const chatRecord = await saveChatMessage('BROADCAST', text, 'Broadcast', '#ffd700', true);
  io.emit('chat-message', chatRecord);
  res.json({ success: true });
});

app.get('/api/chat', async (req, res) => {
  if (!req.session || !req.session.username) {
    return res.status(401).json({ success: false, error: 'Login required to view chat.' });
  }
  try {
    res.json({ success: true, messages: await getRecentChatMessages(60, false) });
  } catch (error) {
    console.error('Chat history error:', error);
    res.status(500).json({ success: false, error: 'Unable to load chat.' });
  }
});

app.get('/api/global-chat', async (req, res) => {
  if (!req.session?.username) {
    return res.status(401).json({ success: false, error: 'Login required to view chat.' });
  }
  try {
    res.json({
      success: true,
      messages: await getRecentChatMessages(100, true),
      rarities: await getGlobalRarityCounts()
    });
  } catch (error) {
    console.error('Global chat history error:', error);
    res.status(500).json({ success: false, error: 'Unable to load global drops.' });
  }
});

app.get('/api/inbox', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Login required to view your inbox.' });
  const username = req.session.username.trim();
  const folder = req.query.folder === 'sent' ? 'sent' : 'inbox';
  const previewOnly = req.query.preview === '1';
  try {
    let messages;
    let unreadCount = 0;
    if (pool) {
      const ownerColumn = folder === 'sent' ? 'sender' : 'recipient';
      const otherColumn = folder === 'sent' ? 'recipient' : 'sender';
      let result = { rows: [] };
      if (folder === 'inbox' && previewOnly) {
        const unread = await executeQuery('SELECT COUNT(*)::int AS count FROM inbox_messages WHERE recipient = $1 AND read_at IS NULL', [username]);
        unreadCount = unread.rows[0].count;
      } else if (folder === 'inbox') {
        result = await executeQuery(
          `WITH unread AS (
             SELECT COUNT(*)::int AS count FROM inbox_messages WHERE recipient = $1 AND read_at IS NULL
           ), marked AS (
             UPDATE inbox_messages SET read_at = NOW() WHERE recipient = $1 AND read_at IS NULL RETURNING id
           )
           SELECT id, sender, recipient, message, gift_type, gift_key, gift_amount, created_at, read_at, claimed_at,
                  unread.count AS unread_count
           FROM inbox_messages CROSS JOIN unread
           WHERE recipient = $1 ORDER BY created_at DESC LIMIT 100`,
          [username]
        );
        unreadCount = Number(result.rows[0]?.unread_count) || 0;
      } else if (!previewOnly) {
        result = await executeQuery(
          `SELECT id, sender, recipient, message, gift_type, gift_key, gift_amount, created_at, read_at, claimed_at
           FROM inbox_messages WHERE ${ownerColumn} = $1 ORDER BY created_at DESC LIMIT 100`,
          [username]
        );
      }
      messages = result.rows.map(row => ({
        id: row.id,
        sender: row.sender,
        recipient: row.recipient,
        otherUser: row[otherColumn],
        message: row.message,
        giftType: row.gift_type,
        giftKey: row.gift_key,
        giftAmount: row.gift_amount,
        createdAt: row.created_at,
        readAt: row.read_at,
        claimedAt: row.claimed_at
      }));
    } else {
      if (folder === 'inbox') {
        unreadCount = inMemoryStore.inboxMessages.filter(row => row.recipient === username && !row.readAt).length;
      }
      messages = previewOnly ? [] : inMemoryStore.inboxMessages
        .filter(row => row[folder === 'sent' ? 'sender' : 'recipient'] === username)
        .slice(-100)
        .reverse()
        .map(row => {
          if (folder === 'inbox') row.readAt ||= new Date().toISOString();
          return { ...row, otherUser: folder === 'sent' ? row.recipient : row.sender };
        });
    }
    res.json({ success: true, folder, messages, unreadCount });
  } catch (error) {
    console.error('Inbox load error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to load your inbox.' });
  }
});

app.get('/api/inbox/recipients', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Login required.' });
  try {
    const currentUsername = req.session.username.trim();
    const usernames = pool
      ? (await executeQuery('SELECT username FROM users WHERE username <> $1 ORDER BY username LIMIT 500', [currentUsername])).rows.map(row => row.username)
      : Object.keys(inMemoryStore.users).filter(username => username !== currentUsername).sort((left, right) => left.localeCompare(right)).slice(0, 500);
    res.json({ success: true, usernames });
  } catch (error) {
    console.error('Inbox recipient load error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to load player list.' });
  }
});

app.post('/api/inbox', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Login required to send a message.' });
  const senderName = req.session.username.trim();
  const recipientName = String(req.body?.recipient || '').trim().slice(0, 32);
  const message = String(req.body?.message || '').trim().slice(0, 500);
  const rawGiftType = String(req.body?.giftType || 'none').trim();
  const giftType = rawGiftType === 'none' ? null : rawGiftType;
  const giftKey = giftType ? String(req.body?.giftKey || '').trim() : null;
  const giftAmount = giftType ? Number(req.body?.giftAmount) : 0;

  if (!recipientName || normalizeUsername(recipientName) === normalizeUsername(senderName)) {
    return res.status(400).json({ success: false, error: 'Choose another player as the recipient.' });
  }
  if (!message && !giftType) return res.status(400).json({ success: false, error: 'Write a message or include a gift.' });
  if (giftType && !['coins', 'item', 'potion', 'rarity'].includes(giftType)) {
    return res.status(400).json({ success: false, error: 'Choose coins, an item, a potion, or a rarity as the gift.' });
  }
  const maxGiftAmount = giftType === 'coins' ? MAX_PROGRESSION_VALUE : 99;
  if (giftType && (!Number.isSafeInteger(giftAmount) || giftAmount < 1 || giftAmount > maxGiftAmount)) {
    return res.status(400).json({ success: false, error: `Gift quantity must be from 1 to ${maxGiftAmount.toLocaleString()}.` });
  }
  if (giftType === 'item' && !INBOX_ITEM_GIFTS.has(giftKey)) {
    return res.status(400).json({ success: false, error: 'Choose a valid item gift.' });
  }
  if (giftType === 'potion' && !POTION_CATALOG[giftKey]) {
    return res.status(400).json({ success: false, error: 'Choose a valid potion gift.' });
  }
  if (giftType === 'rarity' && !getGiftableRarity(giftKey)) {
    return res.status(400).json({ success: false, error: 'Choose a valid rarity gift.' });
  }

  try {
    let record;
    if (pool) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const accountNames = [senderName, recipientName].sort((left, right) => left.localeCompare(right));
        const accounts = await client.query(
          'SELECT * FROM users WHERE username = ANY($1::text[]) ORDER BY username FOR UPDATE',
          [accountNames]
        );
        const sender = accounts.rows.find(user => user.username === senderName);
        const recipient = accounts.rows.find(user => user.username === recipientName);
        if (!sender || !recipient) {
          await client.query('ROLLBACK');
          return res.status(404).json({ success: false, error: 'Recipient not found.' });
        }
        const transfer = prepareInboxGiftTransfers(sender, recipient, giftType, giftKey, giftAmount);
        if (transfer.error) {
          await client.query('ROLLBACK');
          return res.status(400).json({ success: false, error: transfer.error });
        }
        const applyUpdates = async (username, updates) => {
          const keys = Object.keys(updates);
          if (!keys.length) return;
          const values = keys.map(key => updates[key]);
          const setClause = keys.map((key, index) => `${key} = $${index + 1}`).join(', ');
          await client.query(`UPDATE users SET ${setClause} WHERE username = $${keys.length + 1}`, [...values, username]);
        };
        await applyUpdates(senderName, transfer.senderUpdates);
        const inserted = await client.query(
          `INSERT INTO inbox_messages (sender, recipient, message, gift_type, gift_key, gift_amount)
           VALUES ($1, $2, $3, $4, $5, $6)
           RETURNING id, sender, recipient, message, gift_type, gift_key, gift_amount, created_at, read_at, claimed_at`,
          [senderName, recipientName, message, giftType, giftKey, giftAmount]
        );
        await client.query('COMMIT');
        const row = inserted.rows[0];
        record = {
          id: row.id, sender: row.sender, recipient: row.recipient, message: row.message,
          giftType: row.gift_type, giftKey: row.gift_key, giftAmount: row.gift_amount,
          createdAt: row.created_at, readAt: row.read_at, claimedAt: row.claimed_at
        };
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    } else {
      const sender = await findUser(senderName);
      const recipient = await findUser(recipientName);
      if (!sender || !recipient) return res.status(404).json({ success: false, error: 'Recipient not found.' });
      const transfer = prepareInboxGiftTransfers(sender, recipient, giftType, giftKey, giftAmount);
      if (transfer.error) return res.status(400).json({ success: false, error: transfer.error });
      await updateUser(senderName, transfer.senderUpdates);
      record = {
        id: crypto.randomUUID(), sender: senderName, recipient: recipientName, message,
        giftType, giftKey, giftAmount, createdAt: new Date().toISOString(), readAt: null, claimedAt: null
      };
      inMemoryStore.inboxMessages.push(record);
    }

    io.to(`user:${normalizeUsername(recipientName)}`).emit('inbox-message', record);
    const updatedSender = await findUser(senderName);
    res.json({ success: true, message: record, user: sanitizeUser(updatedSender) });
  } catch (error) {
    console.error('Inbox send error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to send your message.' });
  }
});

app.post('/api/inbox/:messageId/claim', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Login required.' });
  const username = req.session.username.trim();
  const messageId = String(req.params.messageId || '').slice(0, 64);
  const claimKey = `${normalizeUsername(username)}:${messageId}`;
  if (inboxClaimsInFlight.has(claimKey)) return res.status(409).json({ success: false, error: 'This gift is already being claimed.' });
  inboxClaimsInFlight.add(claimKey);

  try {
    let updatedUser;
    if (pool) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const messageResult = await client.query(
          'SELECT * FROM inbox_messages WHERE id = $1 AND recipient = $2 FOR UPDATE',
          [messageId, username]
        );
        const message = messageResult.rows[0];
        if (!message) {
          await client.query('ROLLBACK');
          return res.status(404).json({ success: false, error: 'Inbox message not found.' });
        }
        if (message.claimed_at || !message.gift_type) {
          await client.query('ROLLBACK');
          return res.status(409).json({ success: false, error: 'This inbox entry has no unclaimed gift.' });
        }
        const recipientResult = await client.query('SELECT * FROM users WHERE username = $1 FOR UPDATE', [username]);
        const recipient = recipientResult.rows[0];
        if (!recipient) {
          await client.query('ROLLBACK');
          return res.status(404).json({ success: false, error: 'Player not found.' });
        }
        const claim = prepareInboxGiftClaim(recipient, message.gift_type, message.gift_key, Number(message.gift_amount));
        if (claim.error) {
          await client.query('ROLLBACK');
          return res.status(400).json({ success: false, error: claim.error });
        }
        const keys = Object.keys(claim.updates);
        const values = keys.map(key => claim.updates[key]);
        const setClause = keys.map((key, index) => `${key} = $${index + 1}`).join(', ');
        await client.query(`UPDATE users SET ${setClause} WHERE username = $${keys.length + 1}`, [...values, username]);
        await client.query('UPDATE inbox_messages SET claimed_at = NOW() WHERE id = $1', [message.id]);
        await client.query('COMMIT');
        updatedUser = await findUser(username);
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    } else {
      const message = inMemoryStore.inboxMessages.find(entry => String(entry.id) === messageId && entry.recipient === username);
      if (!message) return res.status(404).json({ success: false, error: 'Inbox message not found.' });
      if (message.claimedAt || !message.giftType) return res.status(409).json({ success: false, error: 'This inbox entry has no unclaimed gift.' });
      const recipient = await findUser(username);
      if (!recipient) return res.status(404).json({ success: false, error: 'Player not found.' });
      const claim = prepareInboxGiftClaim(recipient, message.giftType, message.giftKey, Number(message.giftAmount));
      if (claim.error) return res.status(400).json({ success: false, error: claim.error });
      message.claimedAt = new Date().toISOString();
      await updateUser(username, claim.updates);
      updatedUser = await findUser(username);
    }
    res.json({ success: true, user: sanitizeUser(updatedUser) });
  } catch (error) {
    console.error('Inbox claim error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to claim this gift.' });
  } finally {
    inboxClaimsInFlight.delete(claimKey);
  }
});

app.post('/api/chat', async (req, res) => {
  if (!req.session || !req.session.username) {
    return res.status(401).json({ success: false, error: 'Login required to chat.' });
  }
  const text = String(req.body?.message || '').trim().slice(0, 500);
  if (!text && !req.body?.attachment) {
    return res.status(400).json({ success: false, error: 'Message cannot be empty.' });
  }
  try {
    const user = await findUser(req.session.username);
    if (containsProfanity(text)) {
      warnForProfanity(req.session.username);
      return res.status(400).json({
        success: false,
        code: 'CHAT_MODERATION',
        error: `${req.session.username}, do not do it again.`
      });
    }
    const attachmentResult = validateChatAttachment(req.body?.attachment, hasAdminPanelAccess(user));
    if (attachmentResult.error) return res.status(400).json({ success: false, error: attachmentResult.error });
    const badge = getChatBadge(user);
    const record = await saveChatMessage(req.session.username, text, badge.title, badge.titleColor, false, false, false, req.body?.replyTo, attachmentResult.attachment);
    io.emit('chat-message', record);
    await notifyChatTargets(record);
    res.json({ success: true, message: record });
  } catch (error) {
    console.error('Chat message error:', error);
    res.status(500).json({ success: false, error: 'Unable to send chat message.' });
  }
});

app.delete('/api/chat/:messageId', async (req, res) => {
  if (!req.session?.username) return res.status(401).json({ success: false, error: 'Login required.' });
  try {
    const user = await findUser(req.session.username);
    if (!user || (!user.is_admin && !getUnlockedTitles(user).includes('admin'))) {
      return res.status(403).json({ success: false, error: 'Admin Panel or Owner Panel access required.' });
    }
    const messageId = String(req.params.messageId || '').slice(0, 64);
    let deleted = false;
    if (pool) {
      const result = await executeQuery('DELETE FROM chat_messages WHERE id = $1 RETURNING id', [messageId]);
      deleted = result.rowCount > 0;
    } else {
      const previousLength = inMemoryStore.chatMessages.length;
      inMemoryStore.chatMessages = inMemoryStore.chatMessages.filter(message => String(message.id) !== messageId);
      deleted = inMemoryStore.chatMessages.length < previousLength;
    }
    if (!deleted) return res.status(404).json({ success: false, error: 'Chat message not found.' });
    io.emit('chat-message-deleted', { id: messageId });
    res.json({ success: true, id: messageId });
  } catch (error) {
    console.error('Chat message delete error:', error.message || error);
    res.status(503).json({ success: false, error: 'Unable to delete that chat message.' });
  }
});

// Socket.IO middleware
io.use((socket, next) => {
  const response = {
    getHeader: () => undefined,
    setHeader: () => {},
    removeHeader: () => {}
  };
  sessionMiddleware(socket.request, response, async error => {
    if (error) return next(error);
    const username = socket.request?.session?.username;
    if (!username) return next();
    try {
      const user = await findUser(username);
      next();
    } catch (lookupError) {
      next(lookupError);
    }
  });
});


// Socket.IO connection handling
io.on('connection', async (socket) => {
  console.log(`🔌 RNG 3 Player connected: ${socket.id}`);
  const socketUsername = socket.request?.session?.username;
  const socketUser = socketUsername ? await findUser(socketUsername) : null;
  if (socketUser?.is_banned) {
    socket.emit('player-banned', { reason: socketUser.ban_reason || '' });
    setTimeout(() => socket.disconnect(true), 500).unref?.();
    return;
  }
  socket.data.isAdmin = Boolean(socketUser?.is_admin);
  socket.data.canAdmin = Boolean(socketUser && hasAdminPanelAccess(socketUser));
  socket.data.isBanned = false;
  socket.data.activity = 'At the RNG console';
  if (socketUsername) {
    const playtimeKey = normalizeUsername(socketUsername);
    if (!playtimeLastTick.has(playtimeKey)) playtimeLastTick.set(playtimeKey, Date.now());
    socket.join(`user:${playtimeKey}`);
  }
  if (socket.data.canAdmin) {
    socket.join('admin-chat');
  }
  broadcastOnlineRoster();

  if (gameShutdown && !socket.data.isAdmin) {
    socket.emit('shutdown-state', { active: true, message: 'Update or Fix in progress please wait' });
  }
  if (gameUpdated) socket.emit('game-updated', { message: 'Game has been updated. Please refresh your page.' });
  socket.emit('admin-headline', adminHeadline);

  socket.emit('chat-history', await getRecentChatMessages(60, false));
  socket.emit('global-chat-history', await getRecentChatMessages(100, true));
  if (socket.data.canAdmin) socket.emit('admin-chat-history', await getRecentAdminChatMessages(100));
  const runningEvent = getActiveGameEvent();
  if (runningEvent) {
    socket.emit('theme-event', { ...runningEvent, active: true });
  }
  socket.emit('system-message', {
    username: 'System',
    message: 'Welcome to RNG 3 chat. Be kind and enjoy the roll!',
    timestamp: new Date().toISOString(),
    system: true
  });

  const removeRiftPlayer = async () => {
    if (!socket.data.riftJoined || !socketUsername) return;
    socket.data.riftJoined = false;
    const usernameKey = normalizeUsername(socketUsername);
    const lobbyEntry = riftLobbyPlayers.get(usernameKey);
    if (lobbyEntry?.socketId === socket.id) riftLobbyPlayers.delete(usernameKey);
    for (const battle of riftBossBattles.values()) {
      if (battle.ended || !battle.members.includes(usernameKey)) continue;
      battle.members = battle.members.filter(key => key !== usernameKey);
      battle.positions.delete(usernameKey);
      battle.memberUsernames.delete(usernameKey);
      battle.playerHealth.delete(usernameKey);
      await socket.leave(battle.room);
      if (!battle.members.length && !battle.isRaid) {
        battle.ended = true;
        io.to(battle.room).emit('rift-boss-ended', {
          battleId: battle.id,
          success: false,
          bossName: RIFT_BOSSES[battle.bossKey].name
        });
        setTimeout(() => riftBossBattles.delete(battle.id), 30000).unref?.();
      } else {
        io.to(battle.room).emit('rift-boss-party-state', getRiftBossSnapshot(battle));
      }
    }
    const partyId = riftPartyByUsername.get(usernameKey);
    if (partyId) {
      const party = riftParties.get(partyId);
      if (party) {
        party.members = party.members.filter(key => key !== usernameKey);
        party.invites.delete(usernameKey);
        if (!party.members.length) {
          riftParties.delete(partyId);
          party.members.forEach(key => riftPartyByUsername.delete(key));
        } else {
          if (party.leader === usernameKey) {
            party.leader = party.members[0];
            party.invites.clear();
          }
          broadcastRiftParty(partyId);
        }
      }
      riftPartyByUsername.delete(usernameKey);
      socket.emit('rift-party-state', { partyId, party: null });
    }
    await socket.leave('rift-lobby');
    broadcastRiftLobby();
    broadcastRiftRaid();
  };

  socket.on('rift-join', async () => {
    if (!socketUsername || socket.data.isBanned) return;
    const user = await findUser(socketUsername);
    if (!user?.portal_unlocked || !user?.rift_realm_unlocked) {
      socket.emit('rift-error', { error: 'Unlock the Portal and Rift Realm before entering the Rift.' });
      return;
    }
    const key = normalizeUsername(socketUsername);
    const identity = getRiftPlayerIdentity(user);
    const movement = getRiftMovementConfig(user);
    const existing = riftLobbyPlayers.get(key);
    if (existing?.socketId && existing.socketId !== socket.id) {
      const previousSocket = io.sockets.sockets.get(existing.socketId);
      if (previousSocket) {
        previousSocket.data.riftJoined = false;
        await previousSocket.leave('rift-lobby');
      }
    }
    riftLobbyPlayers.set(key, {
      ...identity,
      ...movement,
      x: existing?.x ?? 49 + Math.random() * 2,
      y: existing?.y ?? 79 + Math.random() * 2,
      socketId: socket.id,
      lastMoveAt: Date.now()
    });
    socket.data.riftJoined = true;
    await socket.join('rift-lobby');
    const existingPartyId = riftPartyByUsername.get(key);
    if (existingPartyId) await socket.join(`rift-party:${existingPartyId}`);
    socket.emit('rift-lobby-state', getRiftLobbyRoster());
    if (existingPartyId) socket.emit('rift-party-state', { partyId: existingPartyId, party: getRiftPartySnapshot(existingPartyId) });
    socket.emit('rift-chat-history', riftChatMessages);
    socket.emit('rift-raid-state', getRiftRaidSnapshot());
    broadcastRiftLobby();
  });

  socket.on('rift-leave', removeRiftPlayer);

  socket.on('rift-move', data => {
    if (!socket.data.riftJoined || !socketUsername) return;
    const key = normalizeUsername(socketUsername);
    const player = riftLobbyPlayers.get(key);
    if (!player || player.socketId !== socket.id) return;
    const now = Date.now();
    if (now - (socket.data.riftLastMovePacketAt || 0) < 40) return;
    socket.data.riftLastMovePacketAt = now;
    const x = Number(data?.x);
    const y = Number(data?.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const nextX = Math.max(4, Math.min(96, x));
    const nextY = Math.max(8, Math.min(92, y));
    const elapsed = Math.max(0, Math.min(1000, now - player.lastMoveAt));
    const moved = Math.hypot(nextX - player.x, nextY - player.y);
    const speedMultiplier = player.speedBuffEndsAt > now ? (player.speedMultiplier || 1) : 1;
    const maxSpeed = Math.min(99, (player.moveSpeed || 18) * Math.min(99, speedMultiplier));
    if (moved > 0.45 + elapsed * maxSpeed * 1.35 / 1000) {
      socket.emit('rift-position-correction', { x: player.x, y: player.y });
      return;
    }
    player.x = nextX;
    player.y = nextY;
    player.lastMoveAt = now;
    if (moved > 0.02) socket.to('rift-lobby').emit('rift-player-moved', { username: player.username, x: player.x, y: player.y });
  });

  socket.on('rift-chat-send', data => {
    if (!socket.data.riftJoined || !socketUsername || socket.data.isBanned) return;
    const now = Date.now();
    if (now - (socket.data.riftChatAt || 0) < 700) {
      socket.emit('rift-chat-error', { error: 'Please wait a moment before sending another Rift message.' });
      return;
    }
    const message = String(data?.message || '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 180);
    if (!message) return;
    socket.data.riftChatAt = now;
    const player = riftLobbyPlayers.get(normalizeUsername(socketUsername));
    const chatMessage = {
      id: crypto.randomUUID(),
      username: socketUsername,
      title: player?.title || '',
      color: player?.color || '#7dd3fc',
      message,
      timestamp: new Date(now).toISOString()
    };
    riftChatMessages.push(chatMessage);
    if (riftChatMessages.length > 100) riftChatMessages.splice(0, riftChatMessages.length - 100);
    io.to('rift-lobby').emit('rift-chat-message', chatMessage);
  });

  socket.on('rift-party-create', async () => {
    if (!socket.data.riftJoined || !socketUsername) return;
    const key = normalizeUsername(socketUsername);
    if (riftPartyByUsername.has(key)) {
      socket.emit('rift-party-state', { partyId: riftPartyByUsername.get(key), party: getRiftPartySnapshot(riftPartyByUsername.get(key)) });
      return;
    }
    const partyId = `rift-party-${nextRiftPartyId++}`;
    const party = { id: partyId, leader: key, members: [key], invites: new Map() };
    riftParties.set(partyId, party);
    riftPartyByUsername.set(key, partyId);
    const memberSockets = await io.in(`user:${key}`).fetchSockets();
    await Promise.all(memberSockets.filter(memberSocket => memberSocket.data.riftJoined).map(memberSocket => memberSocket.join(`rift-party:${partyId}`)));
    broadcastRiftParty(partyId);
  });

  socket.on('rift-party-invite', async data => {
    if (!socket.data.riftJoined || !socketUsername) return;
    const leaderKey = normalizeUsername(socketUsername);
    const partyId = riftPartyByUsername.get(leaderKey);
    const party = riftParties.get(partyId);
    const targetKey = normalizeUsername(String(data?.username || ''));
    const target = riftLobbyPlayers.get(targetKey);
    if (!party || party.leader !== leaderKey || !target || targetKey === leaderKey) {
      socket.emit('rift-error', { error: 'Invite a player currently in the Rift lobby from your party.' });
      return;
    }
    if (riftPartyByUsername.has(targetKey)) {
      socket.emit('rift-error', { error: 'That player is already in a party.' });
      return;
    }
    if (party.members.length >= 4) {
      socket.emit('rift-error', { error: 'Rift parties can have up to four members.' });
      return;
    }
    party.invites.set(targetKey, Date.now() + 60000);
    io.to(`user:${targetKey}`).emit('rift-party-invite', {
      partyId,
      from: socketUsername,
      partyName: 'Rift Party',
      expiresAt: Date.now() + 60000
    });
    socket.emit('rift-party-invite-sent', { username: target.username });
  });

  socket.on('rift-party-respond', async data => {
    if (!socket.data.riftJoined || !socketUsername) return;
    const key = normalizeUsername(socketUsername);
    const partyId = String(data?.partyId || '');
    const party = riftParties.get(partyId);
    const inviteExpiresAt = party?.invites.get(key);
    if (!party || !Number.isFinite(inviteExpiresAt) || inviteExpiresAt < Date.now() || riftPartyByUsername.has(key) || !riftLobbyPlayers.has(key)) return;
    party.invites.delete(key);
    if (data?.accept !== true) {
      broadcastRiftParty(partyId);
      return;
    }
    if (party.members.length >= 4) {
      socket.emit('rift-error', { error: 'That Rift party is full.' });
      return;
    }
    party.members.push(key);
    riftPartyByUsername.set(key, partyId);
    const sockets = await io.in(`user:${key}`).fetchSockets();
    await Promise.all(sockets.filter(memberSocket => memberSocket.data.riftJoined).map(memberSocket => memberSocket.join(`rift-party:${partyId}`)));
    broadcastRiftParty(partyId);
  });

  socket.on('rift-party-leave', async () => {
    if (!socketUsername) return;
    const key = normalizeUsername(socketUsername);
    const partyId = riftPartyByUsername.get(key);
    if (!partyId) return;
    const party = riftParties.get(partyId);
    if (!party) return;
    party.members = party.members.filter(member => member !== key);
    riftPartyByUsername.delete(key);
    const memberSockets = await io.in(`user:${key}`).fetchSockets();
    await Promise.all(memberSockets.map(memberSocket => memberSocket.leave(`rift-party:${partyId}`)));
    socket.emit('rift-party-state', { partyId, party: null });
    if (!party.members.length) {
      riftParties.delete(partyId);
    }
    else {
      if (party.leader === key) {
        party.leader = party.members[0];
        party.invites.clear();
      }
      broadcastRiftParty(partyId);
    }
  });

  socket.on('rift-raid-join', async () => {
    if (!socket.data.riftJoined || !socketUsername || socket.data.isBanned) return;
    const raid = riftRaid;
    const battle = raid?.active ? riftBossBattles.get(raid.battleId) : null;
    if (!battle || battle.ended || Date.now() >= battle.expiresAt) {
      socket.emit('rift-error', { error: 'The hourly Rift raid is not active right now.' });
      return;
    }
    const user = await findUser(socketUsername);
    if (!user?.rift_realm_unlocked) {
      socket.emit('rift-error', { error: 'Unlock the Rift Realm before joining the raid.' });
      return;
    }
    const key = normalizeUsername(socketUsername);
    const activeRegularBattle = [...riftBossBattles.values()].find(entry => !entry.ended && !entry.isRaid && entry.members.includes(key));
    if (activeRegularBattle) {
      socket.emit('rift-error', { error: 'Leave your current boss encounter before joining the hourly raid.' });
      return;
    }
    const partyId = riftPartyByUsername.get(key);
    const party = partyId ? riftParties.get(partyId) : null;
    const members = (party?.members || [key]).filter(memberKey => riftLobbyPlayers.has(memberKey) &&
      ![...riftBossBattles.values()].some(entry => !entry.ended && !entry.isRaid && entry.members.includes(memberKey)));
    if (!members.includes(key)) members.push(key);
    for (const memberKey of members) {
      const needsStart = !battle.members.includes(memberKey) || (battle.playerHealth.get(memberKey) || 0) <= 0;
      if (!battle.members.includes(memberKey)) {
        const index = battle.members.length;
        battle.members.push(memberKey);
        battle.memberUsernames.set(memberKey, riftLobbyPlayers.get(memberKey).username);
        battle.positions.set(memberKey, { x: 50 + ((index % 5) - 2) * 7, y: 82 - Math.floor(index / 5) * 7 });
        battle.playerHealth.set(memberKey, 100);
        battle.lastMoveAt.set(memberKey, Date.now());
      } else if ((battle.playerHealth.get(memberKey) || 0) <= 0) {
        battle.playerHealth.set(memberKey, 100);
      }
      const memberSockets = await io.in(`user:${memberKey}`).fetchSockets();
      const activeSockets = memberSockets.filter(memberSocket => memberSocket.data.riftJoined);
      await Promise.all(activeSockets.map(memberSocket => memberSocket.join(battle.room)));
      if (needsStart) activeSockets.forEach(memberSocket => memberSocket.emit('rift-boss-started', getRiftBossSnapshot(battle)));
    }
    updateRiftRaidHealth(battle);
    io.to(battle.room).emit('rift-boss-state', getRiftBossSnapshot(battle));
    io.to(battle.room).emit('rift-boss-party-state', getRiftBossSnapshot(battle));
    broadcastRiftRaid();
  });

  socket.on('rift-raid-force-start', async () => {
    if (!socket.data.riftJoined || !socketUsername || socket.data.isBanned) return;
    const user = await findUser(socketUsername);
    if (!isOwnerUser(user)) {
      socket.emit('rift-error', { error: 'Only the owner can force-start a Rift raid.' });
      return;
    }
    if (riftRaid?.active) {
      socket.emit('rift-error', { error: 'A Rift raid is already active. Join it from the raid banner.' });
      return;
    }
    const now = Date.now();
    nextRiftRaidAt = now + RIFT_RAID_INTERVAL_MS;
    const battle = startRiftRaid(now);
    socket.emit('rift-raid-forced', { battleId: battle.id });
  });

  socket.on('rift-boss-start', async data => {
    if (!socket.data.riftJoined || !socketUsername || socket.data.isBanned) return;
    const user = await findUser(socketUsername);
    if (!user?.portal_unlocked || !user?.rift_realm_unlocked) {
      socket.emit('rift-error', { error: 'Unlock the Rift Realm before challenging its bosses.' });
      return;
    }
    const bossKey = String(data?.bossKey || '');
    const boss = Object.hasOwn(RIFT_BOSSES, bossKey) ? RIFT_BOSSES[bossKey] : null;
    if (!boss || boss.raidOnly) {
      socket.emit('rift-error', { error: 'Choose a valid Rift boss.' });
      return;
    }
    const usernameKey = normalizeUsername(socketUsername);
    const lobbyPlayer = riftLobbyPlayers.get(usernameKey);
    if (!lobbyPlayer || Math.hypot(lobbyPlayer.x - 50, lobbyPlayer.y - 42) > 12) {
      socket.emit('rift-error', { error: 'Walk up to the Challenge Portal in the lobby before starting a boss fight.' });
      return;
    }
    const partyId = riftPartyByUsername.get(usernameKey);
    const party = partyId ? riftParties.get(partyId) : null;
    if (party && party.leader !== usernameKey) {
      socket.emit('rift-error', { error: 'Only your party leader can start a boss encounter.' });
      return;
    }
    const members = (party?.members || [usernameKey]).filter(key => riftLobbyPlayers.has(key));
    if (!members.length) return;
    if (members.some(key => [...riftBossBattles.values()].some(battle => !battle.ended && battle.members.includes(key)))) {
      socket.emit('rift-error', { error: 'A party member is already in a Rift encounter.' });
      return;
    }
    const active = [...riftBossBattles.values()].find(battle => !battle.ended && battle.partyId === (partyId || `solo:${usernameKey}`));
    if (active) {
      socket.emit('rift-error', { error: 'Your party is already fighting a Rift boss.' });
      return;
    }
    const memberUsers = await Promise.all(members.map(key => {
      const member = riftLobbyPlayers.get(key);
      return findUser(member?.username || key);
    }));
    memberUsers.forEach((memberUser, index) => {
      if (memberUser && riftLobbyPlayers.has(members[index])) {
        riftLobbyPlayers.get(members[index]).riftLevel = getRiftProfile(memberUser).level;
      }
    });
    const maxHp = getRiftBossStartingHealth(bossKey, memberUsers);
    const id = `rift-battle-${nextRiftBattleId++}`;
    const room = `rift-battle:${id}`;
    const now = Date.now();
    const battle = {
      id, room, partyId: partyId || `solo:${usernameKey}`, bossKey, hp: maxHp, maxHp,
      members, memberUsernames: new Map(members.map(key => [key, riftLobbyPlayers.get(key).username])),
      positions: new Map(members.map((key, index) => [key, { x: 50 + (index - (members.length - 1) / 2) * 7, y: 82 }])),
      playerHealth: new Map(members.map(key => [key, 100])),
      dashUntil: new Map(), dashCooldownAt: new Map(),
      projectiles: [], nextProjectileId: 0, lastProjectileTickAt: now,
      lastAttackAt: new Map(), abilityCooldownAt: new Map(), abilityBuffs: new Map(), shieldUntil: new Map(),
      lastMoveAt: new Map(members.map(key => [key, now])),
      state: 'transition', phase: 1, cycle: -1, attackPulse: 0,
      pattern: '', stateUntil: now + 1300, nextPatternAt: now + 1300, stunHits: 0, isRaid: false, ended: false
    };
    riftBossBattles.set(id, battle);
    for (const memberKey of members) {
      const memberSockets = await io.in(`user:${memberKey}`).fetchSockets();
      await Promise.all(memberSockets.filter(memberSocket => memberSocket.data.riftJoined).map(memberSocket => memberSocket.join(room)));
    }
    io.to(room).emit('rift-boss-started', getRiftBossSnapshot(battle));
  });

  socket.on('rift-boss-dash', data => {
    const battle = riftBossBattles.get(String(data?.battleId || ''));
    const usernameKey = normalizeUsername(socketUsername);
    if (!battle || battle.ended || !battle.members.includes(usernameKey) || (battle.playerHealth.get(usernameKey) || 0) <= 0 || !socket.data.riftJoined) return;
    const now = Date.now();
    if (now < (battle.dashCooldownAt.get(usernameKey) || 0)) return;
    const durationMs = 320;
    battle.dashCooldownAt.set(usernameKey, now + 1600);
    battle.dashUntil.set(usernameKey, now + durationMs);
    io.to(battle.room).emit('rift-boss-dashed', {
      battleId: battle.id,
      username: socketUsername,
      durationMs
    });
  });

  socket.on('rift-boss-move', data => {
    const battle = riftBossBattles.get(String(data?.battleId || ''));
    const usernameKey = normalizeUsername(socketUsername);
    if (!battle || battle.ended || !battle.members.includes(usernameKey) || (battle.playerHealth.get(usernameKey) || 0) <= 0 || !socket.data.riftJoined) return;
    const now = Date.now();
    if (now - (socket.data.riftBossMoveAt || 0) < 35) return;
    socket.data.riftBossMoveAt = now;
    const x = Number(data?.x);
    const y = Number(data?.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const position = { x: Math.max(5, Math.min(95, x)), y: Math.max(5, Math.min(95, y)) };
    const lobbyPlayer = riftLobbyPlayers.get(usernameKey);
    const elapsed = Math.max(0, Math.min(1000, now - (battle.lastMoveAt.get(usernameKey) || now)));
    const speedMultiplier = lobbyPlayer?.speedBuffEndsAt > now ? Number(lobbyPlayer.speedMultiplier) || 1 : 1;
    const maxSpeed = Math.min(99, (Number(lobbyPlayer?.moveSpeed) || 18) * speedMultiplier * ((battle.dashUntil.get(usernameKey) || 0) > now ? 3.5 : 1));
    const previousPosition = battle.positions.get(usernameKey) || { x: 50, y: 82 };
    const distance = Math.hypot(position.x - previousPosition.x, position.y - previousPosition.y);
    if (distance > 0.45 + maxSpeed * elapsed * 1.35 / 1000) {
      socket.emit('rift-boss-position-correction', { battleId: battle.id, x: previousPosition.x, y: previousPosition.y });
      return;
    }
    battle.positions.set(usernameKey, position);
    battle.lastMoveAt.set(usernameKey, now);
    if (lobbyPlayer) {
      lobbyPlayer.x = position.x;
      lobbyPlayer.y = position.y;
    }
    socket.to(battle.room).emit('rift-boss-player-moved', { username: socketUsername, x: position.x, y: position.y });
  });

  socket.on('rift-boss-attack', async data => {
    const battle = riftBossBattles.get(String(data?.battleId || ''));
    const usernameKey = normalizeUsername(socketUsername);
    if (!battle || battle.ended || !battle.members.includes(usernameKey) || !socket.data.riftJoined || (battle.playerHealth.get(usernameKey) || 0) <= 0) return;
    advanceRiftBossState(battle);
    if (battle.state !== 'stunned' || Date.now() >= battle.stateUntil) {
      socket.emit('rift-error', { error: 'You can only attack when the boss is stunned.' });
      return;
    }
    if (Date.now() - (battle.lastAttackAt.get(usernameKey) || 0) < 450) return;
    const position = battle.positions.get(usernameKey);
    if (!position || Math.hypot((position.x - 50) * 0.75, position.y - 24) > 24) {
      socket.emit('rift-error', { error: 'Move close to the boss to land your attack.' });
      return;
    }
    battle.lastAttackAt.set(usernameKey, Date.now());
    const user = await findUser(socketUsername);
    if (!user) return;
    const profile = getRiftProfile(user);
    const items = normalizeRecord(user?.items);
    const buff = normalizeRecord(items.rift_buff);
    const damageMultiplier = Number(buff.endsAt) > Date.now() ? Math.min(99, Math.max(1, Number(buff.damageMultiplier) || 1)) : 1;
    const weapon = RIFT_SHOP_ITEMS[items.rift_weapon];
    const weaponMultiplier = weapon?.type === 'weapon' ? weapon.damageMultiplier : 1;
    const abilityBuff = battle.abilityBuffs.get(usernameKey);
    const abilityMultiplier = abilityBuff && abilityBuff.endsAt > Date.now() && abilityBuff.hits > 0 ? abilityBuff.multiplier : 1;
    const exposedMultiplier = battle.exposedUntil > Date.now() ? battle.exposedMultiplier || 1.3 : 1;
    let damage = Math.round((55 + profile.stats.damage * 12) * Math.min(99, damageMultiplier * (Number(weaponMultiplier) || 1) * abilityMultiplier * exposedMultiplier));
    if (battle.isRaid) damage = Math.min(damage, Math.max(1, Math.floor(battle.maxHp * 0.02)));
    if (abilityMultiplier > 1 && abilityBuff) {
      abilityBuff.hits -= 1;
      if (abilityBuff.hits <= 0) battle.abilityBuffs.delete(usernameKey);
    }
    battle.hp = Math.max(0, battle.hp - damage);
    battle.stunHits += 1;
    if (battle.hp <= 0) {
      io.to(battle.room).emit('rift-boss-state', getRiftBossSnapshot(battle));
      await finishRiftBossBattle(battle);
      return;
    }
    if (battle.stunHits >= 2) {
      battle.state = 'transition';
      battle.stateUntil = Date.now() + 450;
    }
    io.to(battle.room).emit('rift-boss-hit', {
      username: user.username,
      damage,
      hitsRemaining: Math.max(0, 2 - battle.stunHits)
    });
    io.to(battle.room).emit('rift-boss-state', getRiftBossSnapshot(battle));
  });

  socket.on('rift-boss-ability', async data => {
    const battle = riftBossBattles.get(String(data?.battleId || ''));
    const usernameKey = normalizeUsername(socketUsername);
    if (!battle || battle.ended || !battle.members.includes(usernameKey) || !socket.data.riftJoined || (battle.playerHealth.get(usernameKey) || 0) <= 0) return;
    const user = await findUser(socketUsername);
    if (!user?.rift_realm_unlocked) return;
    const items = normalizeRecord(user.items);
    const abilityKey = String(items.rift_ability || '');
    const ability = RIFT_SHOP_ITEMS[abilityKey];
    if (!ability || ability.type !== 'ability'
      || (ability.ownerOnly && !isOwnerUser(user))
      || (ability.adminOnly && !isAdministratorUser(user))) {
      socket.emit('rift-error', { error: 'Equip a Rift ability before using it.' });
      return;
    }
    const now = Date.now();
    const cooldownUntil = battle.abilityCooldownAt.get(usernameKey) || 0;
    if (cooldownUntil > now) {
      socket.emit('rift-error', { error: `That ability is recharging for ${Math.ceil((cooldownUntil - now) / 1000)}s.` });
      return;
    }
    battle.abilityCooldownAt.set(usernameKey, now + ability.cooldownMs);
    let damage = 0;
    let endsAt = 0;
    if (ability.abilityEffect === 'shield') {
      endsAt = now + ability.durationMs;
      battle.shieldUntil.set(usernameKey, endsAt);
    } else if (ability.abilityEffect === 'surge') {
      endsAt = now + ability.durationMs;
      battle.abilityBuffs.set(usernameKey, { endsAt, hits: 3, multiplier: 2.5 });
    } else if (ability.abilityEffect === 'heal') {
      battle.members.forEach(memberKey => battle.playerHealth.set(memberKey, Math.min(100, (battle.playerHealth.get(memberKey) || 0) + ability.healAmount)));
    } else if (ability.abilityEffect === 'stasis') {
      battle.state = 'stunned';
      battle.stateUntil = now + ability.durationMs;
      battle.stunHits = 0;
      battle.projectiles = [];
      endsAt = battle.stateUntil;
    } else if (ability.abilityEffect === 'expose') {
      battle.exposedUntil = now + ability.durationMs;
      battle.exposedMultiplier = Math.min(1.75, Math.max(1, Number(ability.damageMultiplier) || 1.3));
      endsAt = battle.exposedUntil;
    } else if (['damage', 'reality', 'winter'].includes(ability.abilityEffect)) {
      damage = Math.max(1, Math.floor(battle.maxHp * Number(ability.damageRatio || 0)));
      if (battle.isRaid && ability.abilityEffect !== 'reality') damage = Math.min(damage, Math.max(1, Math.floor(battle.maxHp * 0.02)));
      battle.hp = Math.max(0, battle.hp - damage);
      if (ability.abilityEffect === 'winter') {
        battle.members.forEach(memberKey => battle.playerHealth.set(memberKey, Math.min(100, (battle.playerHealth.get(memberKey) || 0) + ability.healAmount)));
      }
    }
    io.to(battle.room).emit('rift-boss-ability-used', {
      battleId: battle.id,
      username: user.username,
      abilityKey,
      effect: ability.abilityEffect,
      damage,
      endsAt,
      cooldownUntil
    });
    io.to(battle.room).emit('rift-boss-party-state', getRiftBossSnapshot(battle));
    if (damage) io.to(battle.room).emit('rift-boss-state', getRiftBossSnapshot(battle));
    if (battle.hp <= 0) {
      await finishRiftBossBattle(battle);
      return;
    }
    if (ability.abilityEffect === 'stasis') io.to(battle.room).emit('rift-boss-state', getRiftBossSnapshot(battle));
  });

  socket.on('rift-boss-retreat', async data => {
    const battle = riftBossBattles.get(String(data?.battleId || ''));
    const usernameKey = normalizeUsername(socketUsername);
    if (!battle || battle.ended || !battle.members.includes(usernameKey)) return;
    battle.members = battle.members.filter(key => key !== usernameKey);
    battle.positions.delete(usernameKey);
    battle.memberUsernames.delete(usernameKey);
    await socket.leave(battle.room);
    socket.emit('rift-boss-retreated', { battleId: battle.id });
    io.to(battle.room).emit('rift-boss-party-state', getRiftBossSnapshot(battle));
    if (!battle.members.length && !battle.isRaid) {
      battle.ended = true;
      io.to(battle.room).emit('rift-boss-ended', {
        battleId: battle.id,
        success: false,
        bossName: RIFT_BOSSES[battle.bossKey].name
      });
      setTimeout(() => riftBossBattles.delete(battle.id), 30000).unref?.();
    }
  });

  socket.on('disconnect', async () => {
    await removeRiftPlayer();
    clearTimeout(socket.data.chatTypingTimeout);
    if (socket.data.chatTyping && socketUsername) {
      socket.broadcast.emit('chat-typing', { username: socketUsername, typing: false });
    }
    console.log(`🔌 RNG 3 Player disconnected: ${socket.id}`);
    if (socketUsername) {
      const playtimeKey = normalizeUsername(socketUsername);
      const remainingSockets = await io.in(`user:${playtimeKey}`).fetchSockets();
      if (!remainingSockets.length) {
        await recordPlayerPlaytime(socketUsername, Date.now(), true);
        playtimeLastTick.delete(playtimeKey);
      }
    }
    broadcastOnlineRoster();
  });

  socket.on('join-game', () => {
    socket.emit('game-joined', {
      message: 'Welcome to RNG 3!',
      version: '3.0.0',
      features: ['New Mechanics', 'Enhanced UI', 'Community Features']
    });
  });

  socket.on('player-activity', async activity => {
    const username = socket.request?.session?.username;
    if (!username || socket.data.isBanned) return;
    const safeActivity = String(activity || '').trim().slice(0, 64);
    if (['At the RNG console', 'Diving in the Sea Realm', 'At the Forge', 'Exploring the Rift Realm', 'Browsing inventory', 'Using the shop', 'Browsing titles', 'In chat', 'Viewing settings'].includes(safeActivity)) {
      socket.data.activity = safeActivity;
      await recordPlayerPlaytime(username);
      broadcastOnlineRoster();
    }
  });

  socket.on('chat-message', async (data) => {
    const username = socket.request?.session?.username;
    if (!username) {
      socket.emit('system-message', {
        username: 'System',
        message: 'Log in to send chat messages.',
        timestamp: new Date().toISOString(),
        system: true
      });
      return;
    }
    if (gameShutdown || socket.data.isBanned) return;
    clearTimeout(socket.data.chatTypingTimeout);
    if (socket.data.chatTyping && socketUsername) {
      socket.data.chatTyping = false;
      socket.broadcast.emit('chat-typing', { username: socketUsername, typing: false });
    }
    const text = String(data?.message || '').trim().slice(0, 500);
    if (!text && !data?.attachment) return;
    const user = await findUser(username);
    if (containsProfanity(text)) {
      warnForProfanity(username);
      return;
    }
    const attachmentResult = validateChatAttachment(data?.attachment, hasAdminPanelAccess(user));
    if (attachmentResult.error) {
      socket.emit('system-message', { username: 'System', message: attachmentResult.error, timestamp: new Date().toISOString(), system: true });
      return;
    }
    const badge = getChatBadge(user);
    const record = await saveChatMessage(username, text, badge.title, badge.titleColor, false, false, false, data?.replyTo, attachmentResult.attachment);
    io.emit('chat-message', record);
    await notifyChatTargets(record);
  });

  socket.on('admin-chat-message', async data => {
    const username = socket.request?.session?.username;
    if (!username || socket.data.isBanned || !(await isAdminSocket(socket))) return;
    await socket.join('admin-chat');
    const text = String(data?.message || '').trim().slice(0, 500);
    if (!text && !data?.attachment) return;
    if (containsProfanity(text)) {
      warnForProfanity(username);
      return;
    }
    const user = await findUser(username);
    const attachmentResult = validateChatAttachment(data?.attachment, true);
    if (attachmentResult.error) {
      socket.emit('system-message', { username: 'System', message: attachmentResult.error, timestamp: new Date().toISOString(), system: true });
      return;
    }
    const badge = getChatBadge(user);
    const record = await saveChatMessage(username, text, badge.title, badge.titleColor, false, false, false, null, attachmentResult.attachment, true);
    await broadcastAdminChatMessage(record);
  });

  socket.on('admin-chat-history-request', async () => {
    if (!(await isAdminSocket(socket))) return;
    await socket.join('admin-chat');
    socket.emit('admin-chat-history', await getRecentAdminChatMessages(100));
  });

  socket.on('chat-typing', isTyping => {
    const username = socket.request?.session?.username;
    if (!username || socket.data.isBanned || gameShutdown) return;
    clearTimeout(socket.data.chatTypingTimeout);
    socket.data.chatTyping = Boolean(isTyping);
    socket.broadcast.emit('chat-typing', { username, typing: socket.data.chatTyping });
    if (socket.data.chatTyping) {
      socket.data.chatTypingTimeout = setTimeout(() => {
        socket.data.chatTyping = false;
        socket.broadcast.emit('chat-typing', { username, typing: false });
      }, 4000);
      socket.data.chatTypingTimeout.unref?.();
    }
  });

  socket.on('clear-chat', async () => {
    if (!(await isAdminSocket(socket))) {
      socket.emit('system-message', {
        username: 'System',
        message: 'Admin privileges required to clear chat.',
        timestamp: new Date().toISOString(),
        system: true
      });
      return;
    }
    await clearChatHistory();
    io.emit('chat-history', []);
    io.emit('global-chat-history', []);
    io.emit('system-message', {
      username: 'System',
      message: 'Chat history has been cleared by an administrator.',
      timestamp: new Date().toISOString(),
      system: true
    });
  });

  socket.on('admin-event', async (data, acknowledge) => {
    const respond = payload => {
      if (typeof acknowledge === 'function') acknowledge(payload);
    };
    try {
      if (!(await isAdminSocket(socket))) {
        respond({ success: false, error: 'Admin privileges required.' });
        socket.emit('system-message', {
          username: 'System',
          message: 'Admin privileges required to trigger events.',
          timestamp: new Date().toISOString(),
          system: true
        });
        return;
      }
      if (gameShutdown) {
        respond({ success: false, error: 'Events are unavailable during shutdown.' });
        return;
      }
      const eventName = String(data?.eventName || '').trim().toLowerCase();
      const action = data?.action === 'stop' ? 'stop' : 'start';
      if (!Object.prototype.hasOwnProperty.call(GAME_EVENTS, eventName)) {
        respond({ success: false, error: 'Unknown event.' });
        return;
      }
      if (GAME_EVENTS[eventName].ownerOnly && !socket.data.isAdmin) {
        respond({ success: false, error: 'This event is only available to the owner.' });
        return;
      }
      if (eventName === 'year-8-graduation' && !socket.data.isAdmin && !isYear8EventUnlocked()) {
        respond({ success: false, error: 'Year 8 Graduation unlocks for Admins on 10 December 2026.' });
        return;
      }
      if (action === 'stop') {
        if (!stopGameEvent(eventName)) {
          respond({ success: false, error: 'That event is not active.' });
          return;
        }
        respond({ success: true, stopped: true });
        return;
      }
      if (eventName === 'year-8-graduation') await awardXTicketToAllPlayers();
      const event = startGameEvent(eventName, socket.request?.session?.username || 'Admin');
      respond({ success: true, event: { title: event.title, durationSeconds: event.durationSeconds } });
    } catch (error) {
      console.error('Admin event error:', error.message || error);
      respond({ success: false, error: 'Unable to start the event.' });
    }
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error('RNG 3 Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    version: '3.0.0'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    version: '3.0.0'
  });
});

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await ensureDatabase();
    await loadAdminHeadline();
    server.listen(PORT, () => {
      scheduleFinnHourlyEvent();
      console.log(`🚀 RNG 3 Server running on port ${PORT}`);
      console.log(`📅 Version: 3.0.0 - The Next Generation`);
      console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 Ready for players!`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 RNG 3 Server shutting down gracefully...');
  server.close(() => {
    console.log('✅ RNG 3 Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('🛑 RNG 3 Server interrupted...');
  server.close(() => {
    console.log('✅ RNG 3 Server closed');
    process.exit(0);
  });
});

module.exports = app;
