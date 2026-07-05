# RedBloom

Create magical blooming flowers in the air using your hands.

RedBloom is a frontend-only browser experience built with HTML, CSS, ES modules, Canvas, MediaPipe Hands, and MediaRecorder. The camera appears behind a transparent canvas; holding the left hand still plants a procedural seed that grows into a flower. After planting, the right hand can independently open the bloom.

## Run

Serve the folder with any static web server, then open the local URL. VS Code Live Server is a good fit for this project.

Camera access and ES modules require `http://localhost` or HTTPS. Opening `index.html` directly from the filesystem will not provide the full experience in most browsers.

To use a phone as the camera on your laptop, first expose it to Windows as a webcam with a tool such as DroidCam, Iriun, Camo, or a similar virtual-camera app. Then choose that device from RedBloom's Camera dropdown.

To use the phone camera directly in the phone browser, serve RedBloom on your local network and open the LAN URL on the phone. The phone and laptop must be on the same Wi-Fi network.

## Controls

- Use your left hand as the seed hand. Hold the index fingertip still to plant.
- Use your right hand as the bloom hand. Stretch thumb and index apart to open planted flowers.
- The two hands do not need to be visible at the same time. Plant with the left hand, then bloom with only the right hand.
- Strict hand roles are enforced with confidence and stability checks, so brief left/right tracking flickers are ignored.
- Use the camera dropdown to switch between the laptop camera, phone virtual camera, or phone front/back cameras.
- Use the flower dropdown to choose the next flower type.
- Settings affect future flowers and global effects.
- Start Recording captures a composited video of the camera and garden canvas.

## Architecture

- `app.js` wires the browser lifecycle and gesture state.
- `js/engine` owns canvas sizing, rendering, and animation timing.
- `js/input` owns camera and two-hand MediaPipe tracking.
- `js/flower` owns the flower state machine and procedural geometry.
- `js/effects` owns glow, particles, sparkles, and trails.
- `js/ui` owns controls without inline styles.
- `js/export` owns MediaRecorder export.

Every flower is independent and progresses through seed, germination, stem growth, leaf growth, bud formation, blooming, full bloom, and fade-ready states. Flower types alter petal count, curvature, color palette, scale, stem thickness, leaf shape, and bloom timing.

## Roadmap

- Add gesture presets for pruning and wind.
- Add gallery snapshots.
- Add more flower-specific petal math.
- Add accessibility affordances for keyboard-only planting.
