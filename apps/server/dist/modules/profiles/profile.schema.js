"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.profileUpdateSchema = void 0;
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
exports.profileUpdateSchema = zod_1.z.object({
    firstName: zod_1.z.string().min(1).optional(),
    lastName: zod_1.z.string().min(1).optional(),
    bio: zod_1.z.string().optional(),
    dateOfBirth: zod_1.z.coerce.date().optional(),
    gender: zod_1.z.nativeEnum(client_1.Gender).optional(),
    city: zod_1.z.string().optional(),
    state: zod_1.z.string().optional(),
    country: zod_1.z.string().optional(),
    pincode: zod_1.z.string().optional(),
    latitude: zod_1.z.number().optional(),
    longitude: zod_1.z.number().optional(),
    universityName: zod_1.z.string().optional(),
    collegeName: zod_1.z.string().optional(),
    courseYear: zod_1.z.number().optional(),
    courseName: zod_1.z.string().optional(),
    graduationYear: zod_1.z.number().optional(),
    sleepSchedule: zod_1.z.string().optional(),
    studyHabits: zod_1.z.string().optional(),
    cleanlinessLevel: zod_1.z.number().min(1).max(5).optional(),
    guestPolicy: zod_1.z.string().optional(),
    smokingPreference: zod_1.z.string().optional(),
    drinkingPref: zod_1.z.string().optional(),
    foodPreference: zod_1.z.string().optional(),
    petFriendly: zod_1.z.boolean().optional(),
    preferredGender: zod_1.z.string().optional(),
    budgetMin: zod_1.z.number().optional(),
    budgetMax: zod_1.z.number().optional(),
    preferredAreas: zod_1.z.array(zod_1.z.string()).optional(),
    languages: zod_1.z.array(zod_1.z.string()).optional(),
    hobbies: zod_1.z.array(zod_1.z.string()).optional(),
});
//# sourceMappingURL=profile.schema.js.map