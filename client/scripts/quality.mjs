import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const sourceRoot = resolve(root, 'client/src');
const failures = [];
const backend = process.argv[3] === 'server';
const directories = backend ? ['server/src', 'server/test'] : ['client/src', 'client/scripts', 'mock'];
const configuration = backend ? ['server/package.json', 'server/.env.example'] : ['client/index.html', 'client/package.json', 'client/vite.config.js'];
const sourceFiles = [
  ...[...directories, 'shared'].flatMap((dir) => (
    readdirSync(resolve(root, dir), { recursive: true }).filter((path) => /\.(css|jsx?|mjs|json|sql)$/.test(path))
      .map((path) => resolve(root, dir, path))
  )),
  ...configuration.map((path) => resolve(root, path)),
];

function report(path, message) {
  failures.push(relative(root, path) + ': ' + message);
}

function checkFormat(path, source) {
  if (!source.endsWith('\n') || /\n\s*\n$/.test(source)) report(path, 'Use one final newline.');
  source.split(/\r?\n/).forEach((line, index) => {
    if (/\s$/u.test(line)) report(path, 'Trailing whitespace on line ' + (index + 1) + '.');
    if (line.startsWith('\t')) report(path, 'Use spaces for indentation on line ' + (index + 1) + '.');
  });
}

function checkLint(path, source) {
  if (/\.m?js$/.test(path)) {
    try {
      execFileSync(process.execPath, ['--check', path], { stdio: 'pipe' });
    } catch (error) {
      report(path, String(error.stderr || error.message).trim());
    }
  }
  if (path.endsWith('.json')) {
    try { JSON.parse(source); } catch { report(path, 'Invalid JSON.'); }
  }
  const clientPath = relative(sourceRoot, path);
  if (clientPath.startsWith('..') || !/\.jsx?$/.test(path)) return;
  if (clientPath !== 'api.js' && /\bfetch\s*\(/u.test(source)) report(path, 'Use the shared API request layer.');
  for (const match of source.matchAll(/^import (?:.*? from )?['"]([^'"]+)['"]/gmu)) {
    const name = match[1];
    if (['react', 'react-dom/client', 'react-router'].includes(name)) continue;
    const imported = resolve(dirname(path), name);
    if (!name.startsWith('.') || relative(sourceRoot, imported).startsWith('..') || !existsSync(imported)) {
      report(path, 'Unresolved or unsupported browser import ' + name + '.');
    }
  }
}

const check = process.argv[2] === 'format' ? checkFormat : process.argv[2] === 'lint' ? checkLint : null;
if (!check) throw new Error('Specify format or lint.');
for (const path of sourceFiles.sort()) check(path, readFileSync(path, 'utf8'));
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log(process.argv[2] + ' check passed for ' + sourceFiles.length + ' files.');
}
