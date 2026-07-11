import http from "node:http";
import "./config/env";
import { createApp } from "./app";
import { env } from "./config/env";
import { initCloudinary } from "./config/cloudinary";
import { initSocket } from "./realtime/socket";
import { logger } from "./utils/logger";

initCloudinary();

const app = createApp();
const server = http.createServer(app);

initSocket(server);

server.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, "RoomVaasi API listening");
});
