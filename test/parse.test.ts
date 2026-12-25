import { describe, expect, test } from 'vitest';
import { parseCommand, type Command } from '../src/cli/parse.js';

describe('valid input', () => {
  test.each<[string, string[], Command]>([
    ['no arguments shows help', [], { name: 'help' }],
    ['--help', ['--help'], { name: 'help' }],
    ['-h', ['-h'], { name: 'help' }],
    ['--help wins over a command', ['http', '3000', '--help'], { name: 'help' }],
    ['--version', ['--version'], { name: 'version' }],
    ['-v', ['-v'], { name: 'version' }],
    ['lowest port', ['http', '1'], { name: 'http', port: 1 }],
    ['typical port', ['http', '3000'], { name: 'http', port: 3000 }],
    ['highest port', ['http', '65535'], { name: 'http', port: 65535 }],
    ['leading zeros are accepted: "0080" is port 80', ['http', '0080'], { name: 'http', port: 80 }],
    ['--help wins over a negative port', ['http', '-1', '--help'], { name: 'help' }],
    ['replay with an id', ['replay', 'evt_123'], { name: 'replay', id: 'evt_123' }],
  ])('%s', (_name, argv, expected) => {
    expect(parseCommand(argv)).toEqual(expected);
  });
});

describe('invalid input', () => {
  test.each<[string, string[], string]>([
    ['missing port', ['http'], 'Missing port: latchd http <port>'],
    ['empty port is reported as missing', ['http', ''], 'Missing port: latchd http <port>'],
    ['port 0', ['http', '0'], 'Invalid port: 0'],
    ['port 65536', ['http', '65536'], 'Invalid port: 65536'],
    ['port 99999', ['http', '99999'], 'Invalid port: 99999'],
    ['negative port', ['http', '-1'], 'Invalid port: -1'],
    ['negative port after "--"', ['http', '--', '-1'], 'Invalid port: -1'],
    ['trailing letters', ['http', '3000abc'], 'Invalid port: 3000abc'],
    ['decimal', ['http', '30.5'], 'Invalid port: 30.5'],
    ['exponent notation', ['http', '1e3'], 'Invalid port: 1e3'],
    ['leading space', ['http', ' 3000'], 'Invalid port:  3000'],
    ['missing replay id', ['replay'], 'Missing event id: latchd replay <id>'],
    ['empty replay id', ['replay', ''], 'Missing event id: latchd replay <id>'],
    ['unknown command', ['tunnel'], 'Unknown command: tunnel'],
    ['extra argument to http', ['http', '3000', 'extra'], 'Unexpected argument: extra'],
    ['extra argument to replay', ['replay', 'evt_1', 'extra'], 'Unexpected argument: extra'],
  ])('%s', (_name, argv, message) => {
    expect(() => parseCommand(argv)).toThrowError(new Error(message));
  });

  // These messages come from node:util, so only the stable prefix is asserted.
  test.each<[string, string[], RegExp]>([
    ['unknown flag', ['--foo'], /^Unknown option '--foo'/],
  ])('%s', (_name, argv, message) => {
    expect(() => parseCommand(argv)).toThrowError(message);
  });
});
