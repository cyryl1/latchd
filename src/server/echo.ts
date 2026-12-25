import net from "node:net";

export function startEchoServer(port: number): Promise<net.Server> {
    const server = net.createServer((socket) => {
        const who = `${socket.remoteAddress}:${socket.remotePort}`;
        console.log("connected", who);

        socket.pipe(socket);

        socket.on("end", () => console.log("disconnected", who));
        socket.on("error", (err) => console.error(who, err.message));
    });

    return new Promise((resolve, reject) => {
        server.once("error", reject);
        server.listen(port, () => resolve(server));
    });
}