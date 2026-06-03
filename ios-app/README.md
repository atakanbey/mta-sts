# ServerBox — Linux Monitor for iOS

A ServerBox-inspired iOS app to monitor 4–5 Linux servers on your private VPN.
Built with Expo/React Native — **no Mac required** to develop or test.

## Features

- **Dashboard** — live status cards for all servers (CPU %, RAM %, Disk %, Load)
- **Server Detail** — circular gauges, load average, memory breakdown, per-partition disk bars, real-time network speed
- **Auto-poll** — stats refresh every 5 seconds
- **Offline detection** — instant indicator when a server stops responding
- **Persistent config** — servers saved locally across app restarts
- **Dark UI** — iOS-native dark theme

---

## Testing on iPhone — No Mac Needed

The app uses only libraries bundled inside **Expo Go**, so you can run it directly on your iPhone without any compilation step.

### Step 1 — Install Expo Go

Download **Expo Go** from the App Store on your iPhone.

### Step 2 — Set up the project (Windows, Linux, or Mac)

```bash
cd ios-app
npm install
npx expo start
```

A QR code appears in your terminal. Open the **Camera** app on your iPhone and scan it.  
The app launches instantly in Expo Go — no build needed.

> If you're on Windows and the phone can't reach the dev server, run  
> `npx expo start --tunnel` to route through Expo's cloud tunnel (no LAN required).

---

## Linux Agent Setup

Run this on **each Linux server** you want to monitor.

### Quick start

```bash
# Install the dependency
pip3 install psutil

# Run the agent (default port 9090)
python3 agent/stats_agent.py

# With an API key for security
python3 agent/stats_agent.py --api-key mysecretkey
```

The agent exposes one endpoint: `GET http://<server-ip>:9090/api/stats`

### Install as a systemd service (auto-start on boot)

```bash
# Copy agent to the server, then:
sudo PORT=9090 API_KEY=mysecretkey bash agent/install.sh
```

### Firewall

Only open port 9090 on the **VPN interface** (`tun0` / `wg0`), not the public internet:

```bash
# UFW example
ufw allow in on tun0 to any port 9090

# iptables example
iptables -A INPUT -i tun0 -p tcp --dport 9090 -j ACCEPT
```

---

## Adding Servers in the App

1. Tap **+** on the dashboard
2. Enter a friendly name, the server's **VPN IP** (e.g. `10.8.0.2`), port (`9090`), and optional API key
3. Tap **Add Server** — the card appears immediately and starts polling

---

## Production Build (no Mac needed)

Use **Expo Application Services (EAS Build)** — compilation runs in Expo's cloud.

```bash
npm install -g eas-cli
eas login
eas build --platform ios --profile preview
```

This produces an `.ipa` you can install via TestFlight or direct device install.  
Requires an **Apple Developer account** ($99/year) for device distribution.

---

## Project Structure

```
ios-app/
├── app/                    # Expo Router screens
│   ├── _layout.tsx         # Root stack navigator
│   ├── index.tsx           # Dashboard (server list)
│   ├── add-server.tsx      # Add server modal
│   └── server/[id].tsx     # Server detail view
├── components/
│   ├── CircularGauge.tsx   # SVG arc gauge (CPU / RAM / Disk)
│   ├── NetworkStats.tsx    # Download / upload speed card
│   ├── ServerCard.tsx      # Dashboard card per server
│   └── StatBar.tsx         # Horizontal progress bar
├── hooks/
│   └── useServerStats.ts   # Per-server polling hook
├── store/
│   └── useServerStore.ts   # Zustand + AsyncStorage persistence
├── types/index.ts
├── utils/format.ts
└── agent/
    ├── stats_agent.py      # Lightweight Python HTTP stats server
    └── install.sh          # systemd installer
```
