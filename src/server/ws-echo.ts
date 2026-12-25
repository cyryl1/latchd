import { WebSocketServer } from "ws";

export function startWsEchoServer(port: number): Promise<WebSocketServer> {
    return new Promise((resolve, reject) => {
        const wss = new WebSocketServer({ port });
        wss.once("error", reject);
        wss.once("listening", () => resolve(wss));

        wss.on("connection", (ws, req) => {
            const who = `${req.socket.remoteAddress}:${req.socket.remotePort}`;
            console.log("connected", who);

            ws.on("message", (data, isBinary) => {
                ws.send(data, { binary: isBinary });
            })


            ws.on("close", () => console.log("disconnected", who));
            ws.on("error", (err) => console.error(who, err.message));
        });
    });
}