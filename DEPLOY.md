# Put multiplayer online

## A. Render (game server)
1. Extract chaos-race-full-project.zip. Make a free account at github.com and at render.com.
2. On GitHub, create a new repository. Use "uploading an existing file" and drag in everything INSIDE the extracted folder
   (server.js, package.json, package-lock.json, render.yaml and the public folder). Commit.
3. On Render: New > Blueprint > connect that repository > Apply.
4. Wait for "Live". Copy the address at the top, such as https://NAME.onrender.com
5. Open that address with /health on the end. It must show: ok

## B. Netlify (game page)
1. Open public/config.js and set:  window.CHAOS_SERVER='wss://NAME.onrender.com';
2. In Netlify, open your site > Deploys, and drag the public folder onto the upload area.

## C. Check with two devices
Computer on Wi-Fi, phone on mobile data (Wi-Fi off). Open the site on both.
Create Room on one, type the code on the other, press Join Room, then Start race.
Also try Find public match on both. Turn the phone's data off for 5 seconds: it should reconnect.

## Notes
- Render's free plan sleeps after 15 minutes without traffic, so the first connection can take about a minute.
- Restarting or redeploying the server closes all rooms.
- A dropped player has 20 seconds to reconnect. Refreshing the page does not rejoin.
