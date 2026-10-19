'use strict';

const fs = require('fs');
const path = require('path');

const frontendRoot = path.resolve(__dirname, '..');
const packageRoot = path.join(frontendRoot, 'node_modules', 'maplibre-gl');
const distRoot = path.join(packageRoot, 'dist');
const destination = path.join(frontendRoot, 'public', 'maplibre');
const packageJson = require(path.join(packageRoot, 'package.json'));
const files = [
  ['dist/maplibre-gl-worker.mjs', 'maplibre-gl-worker.mjs'],
  ['dist/maplibre-gl-shared.mjs', 'maplibre-gl-shared.mjs'],
  ['LICENSE.txt', 'LICENSE.txt'],
];

fs.mkdirSync(destination, { recursive: true });
for (const [sourceRelative, destinationName] of files) {
  const source = path.join(packageRoot, sourceRelative);
  if (!fs.existsSync(source)) {
    throw new Error(`Missing MapLibre runtime file: ${source}`);
  }
  fs.copyFileSync(source, path.join(destination, destinationName));
}

fs.writeFileSync(
  path.join(destination, 'NOTICE.txt'),
  `MapLibre GL JS ${packageJson.version} runtime worker assets.\nLicense: ${packageJson.license}. See LICENSE.txt.\n`,
);

console.log(`Prepared MapLibre ${packageJson.version} worker assets in ${path.relative(frontendRoot, destination)}.`);
