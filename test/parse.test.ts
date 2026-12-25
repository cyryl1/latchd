import { expect, test } from 'vitest';
import { parseCommand } from '../src/cli/parse.js';

test('parses "http <port>"', () => {
  expect(parseCommand(['http', '3000'])).toEqual({ name: 'http', port: 3000 });
});
