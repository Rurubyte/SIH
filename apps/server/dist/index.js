"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_http_1 = __importDefault(require("node:http"));
require("./config/env");
const app_1 = require("./app");
const env_1 = require("./config/env");
const cloudinary_1 = require("./config/cloudinary");
const socket_1 = require("./realtime/socket");
const logger_1 = require("./utils/logger");
(0, cloudinary_1.initCloudinary)();
const app = (0, app_1.createApp)();
const server = node_http_1.default.createServer(app);
(0, socket_1.initSocket)(server);
server.listen(env_1.env.PORT, () => {
    logger_1.logger.info({ port: env_1.env.PORT }, "RoomVaasi API listening");
});
//# sourceMappingURL=index.js.map