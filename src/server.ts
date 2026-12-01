import app from "./app";
import { env } from "./config/env";
import {  initDB, pool } from "./config/db";

const startServer = async ():Promise<void> => {
    try {
        await initDB();

        app.listen(env.PORT, () => {
            console.log(`Server is running on port ${env.PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        await pool.end();
    }
};

startServer();