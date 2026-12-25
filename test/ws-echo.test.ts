import { beforeAll, afterAll, it, expect } from "vitest";
import { WebSocketServer } from "ws";
import { startWsEchoServer } from "../src/server/ws-echo.js";
import type { AddressInfo } from "node:net";

let server: WebSocketServer;
let port: number;

beforeAll(async ()=> {
    server = await startWsEchoServer(0);
    port = (server.address() as AddressInfo).port;
});

afterAll(() => new Promise<void>((done) => server.close(() => done())));

function talk(message:string): Promise<string> {
    return new Promise((resolve, reject) => {
        const client = new WebSocket(`ws://localhost:${port}`);
        client.onopen = () => client.send(message);
        client.onmessage = (event) => {
            resolve(event.data.toString());
            client.close();
        };
        client.onerror = () => reject(new Error(`could not talk to ws://localhost:${port}`));
    });
};

it("echoes back what a client sends", async () => {
    expect (await talk("hello")).toBe("hello");
});

it("keeps two clients apart",async () => {
    const [a, b] = await Promise.all([talk("alice"), talk("bob")]);
    expect(a).toBe("alice");
    expect(b).toBe("bob");
});
