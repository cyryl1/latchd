import { beforeAll, afterAll, it, expect } from "vitest";
import net from "node:net";
import { startEchoServer } from "../src/server/echo.js";

let server: net.Server;
let port: number;

beforeAll(async () => {
    server = await startEchoServer(0);
    port = (server.address() as net.AddressInfo).port;
});

afterAll(() => new Promise<void>((done) => server.close(() => done())));

function talk(message: string): Promise<string> {
    return new Promise((resolve, reject) => {
        const client = net.connect(port, "127.0.0.1", () => client.write(message));
        client.once("data", (chunck) => {
            resolve(chunck.toString());
            client.end();
        });
        client.once("error", reject);
    });
}

it("echoes back what a client sends", async () => {
    expect(await talk("hello")).toBe("hello");
});

it("keeps two clients apart",async () => {
    const [a, b] = await Promise.all([talk("alice"), talk("bob")]);
    expect(a).toBe("alice");
    expect(b).toBe("bob");
});