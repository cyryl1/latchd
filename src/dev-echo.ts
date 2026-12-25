import { startEchoServer } from "./server/echo.js";
const PORT = 7070;

try {
    await startEchoServer(PORT);
} catch (err: any) {
    if (err.code === "EADDRINUSE") {
        console.error(`Port ${PORT} is busy. Try another port.`);
        process.exit(1);
    }
    throw err;
}
