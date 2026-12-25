import { parseArgs } from 'node:util';

export type Command =
  | { name: 'help' }
  | { name: 'version' }
  | { name: 'http'; port: number }
  | { name: 'replay'; id: string };

export function parseCommand(argv: string[]): Command {
  // parseArgs reads "-1" as a flag. Mark a negative port so it stays positional;
  // real arguments cannot contain NUL, so the mark cannot collide with input.
  const args = argv.map((arg, i) =>
    argv[i - 1] === 'http' && /^-\d/.test(arg) ? `\0${arg}` : arg,
  );
  const { values, positionals } = parseArgs({
    args,
    options: {
      help: { type: 'boolean', short: 'h' },
      version: { type: 'boolean', short: 'v' },
    },
    allowPositionals: true,
  });

  if (values.help) return { name: 'help' };
  if (values.version) return { name: 'version' };

  const [command, argument, ...extra] = positionals.map((p) => p.replace('\0', ''));
  if (command === undefined) return { name: 'help' };
  if (command !== 'http' && command !== 'replay') {
    throw new Error(`Unknown command: ${command}`);
  }
  if (extra.length > 0) {
    throw new Error(`Unexpected argument: ${extra[0]}`);
  }

  if (command === 'replay') {
    if (!argument) throw new Error('Missing event id: latchd replay <id>');
    return { name: 'replay', id: argument };
  }

  if (!argument) throw new Error('Missing port: latchd http <port>');
  const port = Number(argument);
  if (!/^\d+$/.test(argument) || port < 1 || port > 65535) {
    throw new Error(`Invalid port: ${argument}`);
  }
  return { name: 'http', port };
}
