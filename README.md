# Latchd

Self-hosted webhook tunnel for payment APIs: get a public URL for localhost, inspect every event and replay any webhook with one command.

**Status: early, building in public.** The CLI parses commands, but tunneling and replay are not implemented yet.

## Development

Requires Node.js 22.12 or newer.

```sh
npm install
npm run dev -- http 3000   # run the CLI from source
npm run typecheck
npm test
npm run build              # output in dist/
```

## How it's built

I write the networking core: the tunnel protocol, sockets, WebSockets, connection handling, reconnects and replay. An AI agent helps with tooling, tests and docs.

## License

[MIT](LICENSE)
