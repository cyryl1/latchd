// Runs src/cli.ts in-process so that coverage can see it; cli.e2e.test.ts
// checks the built binary, but coverage does not follow child processes.
import { afterEach, beforeEach, expect, test, vi, type MockInstance } from 'vitest';

const originalArgv = process.argv;
let log: MockInstance<Console['log']>;
let error: MockInstance<Console['error']>;

beforeEach(() => {
  vi.resetModules();
  log = vi.spyOn(console, 'log').mockImplementation(() => {});
  error = vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  process.argv = originalArgv;
  process.exitCode = undefined;
  vi.doUnmock('../src/cli/parse.js');
  vi.restoreAllMocks();
});

async function runCli(...args: string[]): Promise<void> {
  process.argv = ['node', 'latchd', ...args];
  await import('../src/cli.js');
}

test.each<[string[], RegExp]>([
  [['--help'], /Usage:/],
  [['--version'], /^\d+\.\d+\.\d+/],
  [['http', '3000'], /^Would open a tunnel to http:\/\/localhost:3000$/],
  [['replay', 'evt_1'], /^Would replay webhook evt_1$/],
])('%j prints to stdout', async (args, output) => {
  await runCli(...args);
  expect(log).toHaveBeenCalledExactlyOnceWith(expect.stringMatching(output));
  expect(error).not.toHaveBeenCalled();
  expect(process.exitCode).toBeUndefined();
});

test('bad input prints the error and sets exit code 1', async () => {
  await runCli('tunnel');
  expect(error.mock.calls).toEqual([
    ['Unknown command: tunnel'],
    ['Run "latchd --help" for usage.'],
  ]);
  expect(log).not.toHaveBeenCalled();
  expect(process.exitCode).toBe(1);
});

test('a thrown non-Error value is printed as is', async () => {
  vi.doMock('../src/cli/parse.js', () => ({
    parseCommand: () => {
      throw 'boom';
    },
  }));
  await runCli();
  expect(error).toHaveBeenNthCalledWith(1, 'boom');
  expect(process.exitCode).toBe(1);
});
