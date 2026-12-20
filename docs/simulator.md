# Three.js piano

The Franka / MuJoCo simulator has been replaced with a piano modeled directly in Three.js. No robot XML or external model assets are loaded. Start it with `npm run dev`.

WebGL 2 renders the piano; accessible note buttons remain usable if graphics initialization fails. Web Audio synthesizes sound locally without downloading instrument samples. System fonts keep the interface independent of external font services.
