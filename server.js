const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: false }, maxHttpBufferSize: 1e5 });
app.use(express.static('public'));

const players = new Map();
const friends = new Map();
const MAX_PLAYERS_PER_ROOM = 50;
const cleanName = s => String(s || '').replace(/[<>]/g, '').trim().slice(0, 18);

io.on('connection', socket => {
  socket.on('join-world', ({ name, room = 'guwahati' } = {}, cb = () => {}) => {
    name = cleanName(name);
    room = String(room).replace(/[^a-z0-9_-]/gi, '').slice(0, 24) || 'guwahati';
    if (!name) return cb({ ok: false, error: 'Please enter a player name.' });
    const roomCount = [...players.values()].filter(p => p.room === room).length;
    if (roomCount >= MAX_PLAYERS_PER_ROOM) return cb({ ok: false, error: 'This test room is full (50 players).' });
    const p = { id: socket.id, name, room, x: 3, z: 30, rot: 0, joinedAt: Date.now() };
    players.set(socket.id, p); socket.join(room);
    const others = [...players.values()].filter(v => v.room === room && v.id !== socket.id);
    cb({ ok: true, id: socket.id, count: roomCount + 1, players: others });
    socket.to(room).emit('player-joined', p);
    io.to(room).emit('players-update', [...players.values()].filter(v => v.room === room).map(({id,name,x,z})=>({id,name,x,z})));
  });

  socket.on('move', data => {
    const p = players.get(socket.id); if (!p) return;
    const x = Number(data?.x), z = Number(data?.z), rot = Number(data?.rot);
    if (![x,z,rot].every(Number.isFinite)) return;
    // Basic sanity bounds; production movement must be server-authoritative.
    p.x = Math.max(-180, Math.min(180, x)); p.z = Math.max(-180, Math.min(180, z)); p.rot = rot;
    socket.to(p.room).volatile.emit('player-moved', { id:p.id, x:p.x, z:p.z, rot:p.rot });
  });

  socket.on('world-chat', raw => {
    const p = players.get(socket.id); if (!p) return;
    const text = String(raw || '').replace(/[<>]/g, '').trim().slice(0,180);
    if (text) io.to(p.room).emit('world-chat', { name:p.name, text, at:Date.now() });
  });

  socket.on('friend-request', ({to} = {}) => {
    const p=players.get(socket.id), target=players.get(String(to));
    if(!p||!target||p.room!==target.room||p.id===target.id)return;
    io.to(target.id).emit('friend-request',{id:p.id,name:p.name});
  });
  socket.on('friend-response', ({from,accept} = {}) => {
    const p=players.get(socket.id), other=players.get(String(from));
    if(!p||!other)return;
    if(accept){
      if(!friends.has(p.id))friends.set(p.id,new Set());
      if(!friends.has(other.id))friends.set(other.id,new Set());
      friends.get(p.id).add(other.id);friends.get(other.id).add(p.id);
      io.to(other.id).emit('friend-result',{message:p.name+' accepted your friend request.'});
      io.to(p.id).emit('friend-result',{message:'You are now friends with '+other.name+'.'});
    }else io.to(other.id).emit('friend-result',{message:p.name+' declined your friend request.'});
  });

  socket.on('voice-signal', ({to,data} = {}) => {
    const p=players.get(socket.id), target=players.get(String(to));
    if(!p||!target||p.room!==target.room)return;
    io.to(target.id).emit('voice-signal',{from:socket.id,data});
  });

  socket.on('disconnect', () => {
    const p=players.get(socket.id); if(!p)return;
    players.delete(socket.id); friends.delete(socket.id);
    for(const set of friends.values())set.delete(socket.id);
    socket.to(p.room).emit('player-left',{id:p.id,name:p.name});
    io.to(p.room).emit('players-update',[...players.values()].filter(v=>v.room===p.room).map(({id,name,x,z})=>({id,name,x,z})));
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => console.log(`INDIA LIFE multiplayer server listening on ${PORT}`));
