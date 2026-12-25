import { startWsEchoServer } from "./server/ws-echo.js";
const PORT = 7071;

try {
    await startWsEchoServer(PORT);;
    console.log(`WebSocket echo on ws://localhost:${PORT}`);
} catch (err: any) {
    if (err.code === "EADDRINUSE") {
        console.error(`Port ${PORT} is busy. Try another port`);
        process.exit(1);
    }
    throw err;
}