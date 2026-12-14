# Machine Explorer — prototype

A small, viewable starting point for the Machine Explorer project described in `project.md`.

## Run

```bash
npm install
npm run dev
```

Open the local Vite URL. The overview contains six machine entries; open one to see its interactive WebGL2 teaching model.

## Current scope

- Six-machine overview and hash-based machine routes.
- Native WebGL2 rendering (no 3D framework).
- Pointer drag to orbit and wheel / controls to zoom.
- Run / pause for the simplified rotating components.
- Responsive dark technical-manual interface.

## Not implemented yet

The `.mach` language parser/compiler, actual engineering geometry, accurate kinematics, exploded layouts, parts inventory, editor, story chapters, gauges, section cuts, and the original project's automated test suite are not part of this small scaffold. The models are illustrative, not dimensionally or mechanically accurate.
