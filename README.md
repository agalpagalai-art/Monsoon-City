# INDIA LIFE — Multiplayer Website Prototype

This is a **multiplayer-capable development prototype**, not a deployed public game.

## Included
- Browser-based 3D starter district (fictionalized India-inspired Guwahati blockout)
- Node.js + Express + Socket.IO server
- Shared room with a server-side cap of 50 connected guest players
- Realtime player position synchronization
- Shared world chat
- In-room friend request/accept flow (temporary session memory)
- WebRTC voice signaling and browser microphone capture for small test sessions
- Touch joystick and desktop keyboard controls

## Run locally
1. Install Node.js 18 or newer.
2. Extract this folder.
3. In this folder run:
   ```bash
   npm install
   npm start
   ```
4. Open `http://localhost:3000` in a browser.
5. For testing with multiple devices on the same Wi-Fi, open `http://YOUR_COMPUTER_LAN_IP:3000` on each device. Allow the port through the computer firewall.
6. Use different player names and join the same test room.

## Deploy online
Deploy the Node.js app to a host that supports persistent WebSocket connections (for example, a Node-capable VPS or suitable app host). Set the start command to `npm start`. Use HTTPS/WSS. Do not use a static-only host for this server.

Microphone/voice chat requires HTTPS (or localhost), browser microphone permission, and working WebRTC connectivity. The included STUN-only setup may fail on some carrier/Wi-Fi NATs; production voice generally needs TURN infrastructure.

## Honest limitations — not production ready
- There is no persistent account registration, password login, database, recovery, or secure identity yet. Players are temporary guest sessions.
- Friend links are held in server memory and disappear on restart/disconnect; no permanent friend list.
- The 50-player cap is a room limit in this prototype, **not a tested performance guarantee**. Load testing and server scaling are required.
- Movement is client-reported with basic bounds checks. Production multiplayer must be server-authoritative with anti-cheat.
- Voice is a basic peer-to-peer mesh experiment. It is not suitable for 50-player voice rooms; use a dedicated SFU/voice provider for production.
- No moderation tools, reporting, persistent economy, payment system, database, or anti-cheat.
- The city geometry is procedural and illustrative, not an accurate surveyed 3D map of India.
- Third-party Three.js is loaded from a CDN, so the client needs internet access.

## Next production milestones
1. Add secure account/authentication and persistent profiles.
2. Store friendships and player data in a database.
3. Move authoritative movement/economy to server simulation.
4. Add voice SFU/TURN, moderation, privacy controls and abuse reporting.
5. Build optimized geographic regions and streaming for Indian states/cities.
6. Load-test and profile target Android devices before public release.
