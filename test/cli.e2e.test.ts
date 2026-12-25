import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, test } from 'vitest';

const root = fileURLToPath(new URL('..', import.meta.url));
const { version } = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
) as { version: string };

function latchd(...args: string[]) {
  const { status, stdout, stderr } = spawnSync(process.execPath, ['dist/cli.js', ...args], {
    cwd: root,
    encoding: 'utf8',
  });
  return { status, stdout, stderr };
}

beforeAll(() => {
  execFileSync(
    process.execPath,
    ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.build.json'],
    { cwd: root, stdio: 'inherit' },
  );
}, 30_000);

describe('built CLI', () => {
  test('--help prints usage', () => {
    const result = latchd('--help');
    expect(result).toMatchObject({ status: 0, stderr: '' });
    expect(result.stdout).toContain('Usage:');
    expect(result.stdout).toContain('latchd http <port>');
    expect(result.stdout).toContain('latchd replay <id>');
  });

  test('--version prints the package.json version', () => {
    expect(latchd('--version')).toEqual({ status: 0, stdout: `${version}\n`, stderr: '' });
  });

  test('http prints the tunnel line', () => {
    expect(latchd('http', '3000')).toEqual({
      status: 0,
      stdout: 'Would open a tunnel to http://localhost:3000\n',
      stderr: '',
    });
  });

  test.each<[string[], string]>([
    [['http', 'abc'], 'Invalid port: abc'],
    [['tunnel'], 'Unknown command: tunnel'],
  ])('bad input %j fails on stderr', (args, message) => {
    expect(latchd(...args)).toEqual({
      status: 1,
      stdout: '',
      stderr: `${message}\nRun "latchd --help" for usage.\n`,
    });
  });
});
