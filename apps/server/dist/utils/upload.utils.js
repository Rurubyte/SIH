"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadImageBuffer = uploadImageBuffer;
exports.uploadBinaryBuffer = uploadBinaryBuffer;
const cloudinary_1 = require("../config/cloudinary");
const errorCodes_1 = require("../constants/errorCodes");
async function uploadImageBuffer(buffer, folder, transformation) {
    const cloudinary = (0, cloudinary_1.getCloudinary)();
    if (!cloudinary) {
        throw new Error(errorCodes_1.ERROR_CODES.UPLOAD_002);
    }
    const b64 = buffer.toString("base64");
    const dataUri = `data:image/jpeg;base64,${b64}`;
    const res = await cloudinary.uploader.upload(dataUri, {
        folder,
        ...(transformation ? { transformation: [transformation] } : {}),
    });
    return { url: res.secure_url, publicId: res.public_id };
}
async function uploadBinaryBuffer(buffer, folder, mime) {
    const cloudinary = (0, cloudinary_1.getCloudinary)();
    if (!cloudinary) {
        throw new Error(errorCodes_1.ERROR_CODES.UPLOAD_002);
    }
    const dataUri = `data:${mime};base64,${buffer.toString("base64")}`;
    const resourceType = mime === "application/pdf" ? "raw" : "image";
    const res = await cloudinary.uploader.upload(dataUri, {
        folder,
        resource_type: resourceType,
    });
    return { url: res.secure_url, publicId: res.public_id };
}
//# sourceMappingURL=upload.utils.js.map