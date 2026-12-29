# Before submitting to Poki
1. Host the server (the Dockerfile works on hosts that run containers with HTTPS and WebSockets).
2. Put its wss:// address in public/config.js.
3. Zip the CONTENTS of public/ (index.html at the top level).
4. Upload to Poki Inspector. Force ads and check the event log, muting and input during ads, and mobile.
5. Ask Poki whether your external multiplayer server is allowed.
Not done: reconnection to a race after a network drop. Not tested: real SDK, real ads, Safari, Edge.
