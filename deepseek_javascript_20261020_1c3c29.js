const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(express.static(__dirname));

const WORLD_SIZE = 6000;
const FOOD_COUNT = 1000;
const BOT_COUNT = 30;

const players = {};
const foods = [];
let playerIdCounter = 1;

const COLORS = ['#FF3366', '#33CCFF', '#33FF99', '#FFCC00', '#9933FF', '#FF33CC', '#00FFCC', '#FF6633'];
const NAMES = ['Nova', 'Orion', 'Lyra', 'Titan', 'Atlas', 'Vega', 'Nyx', 'Ares', 'Eros', 'Gaia', 'Apollo', 'Zeus', 'Hera', 'Poseidon', 'Hermes', 'Artemis'];

for (let i = 0; i < FOOD_COUNT; i++) {
  foods.push({
    id: i,
    x: Math.random() * WORLD_SIZE,
    y: Math.random() * WORLD_SIZE,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
  });
}

function createEntity(isBot = false, botName = '') {
  return {
    id: playerIdCounter++,
    name: isBot ? botName + Math.floor(Math.random() * 99) : 'Joueur',
    x: Math.random() * WORLD_SIZE,
    y: Math.random() * WORLD_SIZE,
    mass: 20,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    isBot: isBot,
    targetX: 0, targetY: 0,
    alive: true,
    lastDash: 0
  };
}

for (let i = 0; i < BOT_COUNT; i++) {
  const bot = createEntity(true, NAMES[Math.floor(Math.random() * NAMES.length)]);
  players[bot.id] = bot;
}

setInterval(() => {
  for (const id in players) {
    const p = players[id];
    if (!p.alive) continue;
    
    if (p.isBot) {
      let closestFood = null; let minDist = Infinity;
      for (const f of foods) {
        const dist = Math.hypot(f.x - p.x, f.y - p.y);
        if (dist < minDist) { minDist = dist; closestFood = f; }
      }
      if (closestFood) { p.targetX = closestFood.x; p.targetY = closestFood.y; }
      else { p.targetX = Math.random() * WORLD_SIZE; p.targetY = Math.random() * WORLD_SIZE; }
    }

    const dx = p.targetX - p.x; const dy = p.targetY - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 1) {
      const speed = (12 / (Math.sqrt(p.mass) + 1)) * 3;
      p.x += (dx / dist) * speed; p.y += (dy / dist) * speed;
    }

    p.x = Math.max(0, Math.min(WORLD_SIZE, p.x));
    p.y = Math.max(0, Math.min(WORLD_SIZE, p.y));

    for (let i = foods.length - 1; i >= 0; i--) {
      const f = foods[i];
      if (Math.hypot(p.x - f.x, p.y - f.y) < (4 * Math.sqrt(p.mass)) + 5) {
        p.mass += 1;
        io.emit('eatEffect', { x: f.x, y: f.y, color: f.color });
        foods[i] = { id: i, x: Math.random() * WORLD_SIZE, y: Math.random() * WORLD_SIZE, color: COLORS[Math.floor(Math.random() * COLORS.length)] };
      }
    }
  }

  for (const id1 in players) {
    const p1 = players[id1];
    if (!p1.alive) continue;
    for (const id2 in players) {
      if (id1 === id2) continue;
      const p2 = players[id2];
      if (!p2.alive) continue;
      if (Math.hypot(p1.x - p2.x, p1.y - p2.y) < (4 * Math.sqrt(p1.mass)) - (4 * Math.sqrt(p2.mass)) * 0.4) {
        if (p1.mass > p2.mass * 1.1) {
          p1.mass += p2.mass;
          p2.alive = false;
          io.emit('eatEffect', { x: p2.x, y: p2.y, color: p2.color });
          setTimeout(() => {
            p2.alive = true; p2.mass = 20;
            p2.x = Math.random() * WORLD_SIZE; p2.y = Math.random() * WORLD_SIZE;
          }, 2000);
        }
      }
    }
  }

  const data = {
    players: Object.values(players).filter(p => p.alive).map(p => ({
      id: p.id, x: p.x, y: p.y, m: p.mass, n: p.name, c: p.color
    })),
    foods: foods.map(f => [f.x, f.y, f.color])
  };
  io.emit('gameState', data);
}, 1000 / 30);

io.on('connection', (socket) => {
  socket.on('join', (name) => {
    const player = createEntity(false);
    player.name = name || 'Anonyme';
    player.id = socket.id;
    players[socket.id] = player;
  });

  socket.on('input', (data) => {
    const p = players[socket.id];
    if (p && p.alive) { p.targetX = data.x; p.targetY = data.y; }
  });

  socket.on('disconnect', () => { delete players[socket.id]; });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Cosmos.io en ligne sur le port ${PORT}`));