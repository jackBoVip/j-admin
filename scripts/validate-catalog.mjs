import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const dependencyFields = [
  'dependencies',
  'devDependencies',
  'peerDependencies',
  'optionalDependencies',
];

const rootDir = resolve('.');
const packageJsonFiles = [];

function collectPackageJsons(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.turbo') {
      continue;
    }

    const absolutePath = join(dir, entry.name);

    if (entry.isDirectory()) {
      collectPackageJsons(absolutePath);
      continue;
    }

    if (entry.isFile() && entry.name === 'package.json') {
      packageJsonFiles.push(absolutePath);
    }
  }
}

collectPackageJsons(rootDir);

const violations = [];

for (const file of packageJsonFiles) {
  const content = JSON.parse(readFileSync(file, 'utf8'));

  for (const field of dependencyFields) {
    const dependencies = content[field];

    if (!dependencies) {
      continue;
    }

    for (const [name, spec] of Object.entries(dependencies)) {
      const valid =
        typeof spec === 'string' &&
        (spec.startsWith('catalog:') ||
          spec.startsWith('workspace:') ||
          spec.startsWith('file:') ||
          spec.startsWith('link:'));

      if (!valid) {
        violations.push(`${file} -> ${field}.${name} = ${spec}`);
      }
    }
  }
}

if (violations.length > 0) {
  console.error('Direct dependency versions are not allowed. Use catalog: or workspace:* instead.');
  console.error(violations.join('\n'));
  process.exit(1);
}

for (const file of packageJsonFiles) {
  if (!statSync(file).isFile()) {
    console.error(`Invalid package manifest path: ${file}`);
    process.exit(1);
  }
}

console.log(`catalog validation passed for ${packageJsonFiles.length} package manifests`);

