#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { parseCommand } from './cli/parse.js';

const HELP = `latchd - self-hosted webhook tunnel for payment APIs

Usage:
  latchd http <port>    Expose localhost:<port> on a public URL
  latchd replay <id>    Replay a recorded webhook
  latchd --help         Show this help
  latchd --version      Show the version`;

function readVersion(): string {
  const url = new URL('../package.json', import.meta.url);
  const pkg = JSON.parse(readFileSync(url, 'utf8')) as { version: string };
  return pkg.version;
}

function run(argv: string[]): void {
  const command = parseCommand(argv);
  switch (command.name) {
    case 'help':
      console.log(HELP);
      break;
    case 'version':
      console.log(readVersion());
      break;
    case 'http':
      console.log(`Would open a tunnel to http://localhost:${command.port}`);
      break;
    case 'replay':
      console.log(`Would replay webhook ${command.id}`);
      break;
  }
}

try {
  run(process.argv.slice(2));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  console.error('Run "latchd --help" for usage.');
  process.exitCode = 1;
}
