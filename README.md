# Keycraft

An interactive 3D 60% mechanical keyboard you can orbit, press, and repaint —
built with React Three Fiber. No 3D models and no audio files: every keycap is
generated geometry and every keypress is synthesised in the Web Audio API.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

## What you can do

- **Type on it.** Your real keyboard drives the 3D one, key for key.
- **Click any key**, or drag to orbit.
- **6 colorways** — Olivia, Botanical, Nautilus, Laser, Milkshake, Carbon.
- **3 switch profiles** — linear, tactile, clicky. Each is a different synth
  patch, not a sample.
- Toggle legends, RGB underglow, and sound.

## How it's put together

| Path | Role |
| --- | --- |
| `src/lib/keycapGeometry.js` | Generates the keycap + legend geometry |
| `src/lib/layout.js` | 60% layout → key positions and `KeyboardEvent.code`s |
| `src/lib/audio.js` | Web Audio switch synthesis |
| `src/lib/config.js` | Colorways and switch profiles |
| `src/components/Keyboard.jsx` | Board, caps, press animation, input |
| `src/components/Scene.jsx` | Camera, lighting, floor |

### Notes for whoever touches this next

**Keycaps are extruded, tessellated, then displaced.** The tessellation step is
not optional. `ExtrudeGeometry` triangulates its end caps from the outline only,
so the top face has no interior vertices — displacing it without tessellating
first bends nothing and leaves the top dead flat.

**Legends are geometry, not decals.** `legendGeometry` samples the same `dishY`
curve as the cap and floats a fixed 0.004 above it, so text follows the dish.
A flat plane either hovers off the cap or sinks into it depending on where you
put it; no single height works across the whole face.

**`FitCamera` owns the camera distance and the fog.** The board is ~15.7 units
wide, so a portrait viewport has to pull a long way back to frame it. Fog
distances are derived from the fit distance for that reason — pin them to
constants and a phone parks the camera past `far`, dissolving the board into the
background. Its margins are wider than the raw half-width because the camera is
tilted down, which brings the near edge closer than the orbit distance.

**The floor is deliberately not a colorway colour.** It needs enough albedo to
show the underglow; the near-black case/plate colours swallow it entirely. The
board also floats above the floor on purpose, to give the glow a gap to escape
through.
