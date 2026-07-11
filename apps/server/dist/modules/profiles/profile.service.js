"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMyProfile = getMyProfile;
exports.updateMyProfile = updateMyProfile;
exports.uploadAvatar = uploadAvatar;
exports.uploadVerificationDoc = uploadVerificationDoc;
exports.publicProfile = publicProfile;
const db_1 = require("../../config/db");
const errorCodes_1 = require("../../constants/errorCodes");
const redis_1 = require("../../config/redis");
const upload_utils_1 = require("../../utils/upload.utils");
async function getMyProfile(userId) {
    const profile = await db_1.prisma.profile.findUnique({
        where: { userId },
        include: { user: { select: { email: true, phone: true, role: true } } },
    });
    if (!profile) {
        const err = new Error("Profile not found");
        err.code = errorCodes_1.ERROR_CODES.USER_001;
        throw err;
    }
    return profile;
}
async function updateMyProfile(userId, data) {
    const updated = await db_1.prisma.profile.update({
        where: { userId },
        data,
    });
    await (0, redis_1.redisDel)(`roommate:${userId}`);
    await (0, redis_1.redisDel)(`listing_ai:${userId}`);
    return updated;
}
async function uploadAvatar(userId, buffer) {
    const upload = await (0, upload_utils_1.uploadImageBuffer)(buffer, `profiles/${userId}`, {
        width: 400,
        height: 400,
        crop: "thumb",
        gravity: "face",
        quality: 80,
    });
    return db_1.prisma.profile.update({
        where: { userId },
        data: { avatarUrl: upload.url },
    });
}
async function uploadVerificationDoc(userId, buffer, mime) {
    const folder = `verify/${userId}`;
    const upload = await (0, upload_utils_1.uploadBinaryBuffer)(buffer, folder, mime);
    return db_1.prisma.profile.update({
        where: { userId },
        data: { verificationDocUrl: upload.url },
    });
}
async function publicProfile(userId) {
    const profile = await db_1.prisma.profile.findUnique({
        where: { userId },
        include: {
            user: {
                select: {
                    id: true,
                    role: true,
                    createdAt: true,
                },
            },
        },
    });
    if (!profile) {
        const err = new Error("Profile not found");
        err.code = errorCodes_1.ERROR_CODES.USER_001;
        throw err;
    }
    return profile;
}
//# sourceMappingURL=profile.service.js.map