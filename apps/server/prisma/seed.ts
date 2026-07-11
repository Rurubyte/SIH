import {
  BookingStatus,
  Gender,
  ListingType,
  NotificationType,
  PrismaClient,
  UserRole,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import { logger } from "../src/utils/logger";

const prisma = new PrismaClient();

const passwordHash = async (pw: string) => bcrypt.hash(pw, 12);

async function wipe() {
  await prisma.adminLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.message.deleteMany();
  await prisma.conversationParticipant.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.review.deleteMany();
  await prisma.savedListing.deleteMany();
  await prisma.roommateRequest.deleteMany();
  await prisma.maintenanceRequest.deleteMany();
  await prisma.listingImage.deleteMany();
  await prisma.listing.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.user.deleteMany();
}

async function main(): Promise<void> {
  await wipe();

  const admin = await prisma.user.create({
    data: {
      email: "admin@roomvaasi.com",
      passwordHash: await passwordHash("Admin123!@"),
      role: UserRole.ADMIN,
      isEmailVerified: true,
      profile: {
        create: {
          firstName: "Room",
          lastName: "Admin",
          city: "Bengaluru",
          universityName: "RoomVaasi HQ",
          preferredAreas: ["Koramangala"],
          languages: ["English"],
          hobbies: ["music"],
        },
      },
    },
    include: { profile: true },
  });

  const owners: string[] = [];
  for (let i = 1; i <= 5; i += 1) {
    const owner = await prisma.user.create({
      data: {
        email: `owner${i}@roomvaasi.com`,
        passwordHash: await passwordHash("Owner123!@"),
        role: UserRole.OWNER,
        isEmailVerified: true,
        profile: {
          create: {
            firstName: `Owner`,
            lastName: `${i}`,
            city: i % 2 === 0 ? "Mumbai" : "Bengaluru",
            universityName: `University ${i}`,
            preferredAreas: ["Indiranagar", "Powai"].slice(0, (i % 2) + 1),
            languages: ["English", "Hindi"],
            hobbies: ["travel", "gaming"].slice(0, (i % 2) + 1),
          },
        },
      },
    });
    owners.push(owner.id);
  }

  const students: string[] = [];
  for (let i = 1; i <= 20; i += 1) {
    const student = await prisma.user.create({
      data: {
        email: `student${i}@roomvaasi.com`,
        passwordHash: await passwordHash("Student123!@"),
        role: UserRole.STUDENT,
        isEmailVerified: true,
        profile: {
          create: {
            firstName: `Student`,
            lastName: `${i}`,
            gender: i % 3 === 0 ? Gender.FEMALE : Gender.MALE,
            city: i % 2 === 0 ? "Pune" : "Hyderabad",
            universityName: `College ${i}`,
            courseYear: (i % 4) + 1,
            budgetMin: 6000 + i * 50,
            budgetMax: 12000 + i * 75,
            preferredAreas: ["Hitech City", "FC Road"],
            sleepSchedule: i % 2 === 0 ? "night_owl" : "early_bird",
            foodPreference: i % 2 === 0 ? "veg" : "non_veg",
            cleanlinessLevel: (i % 5) + 1,
            hobbies: ["football", "music", "coding"].slice(0, (i % 3) + 1),
            languages: ["English"],
          },
        },
      },
    });
    students.push(student.id);
  }

  const listings: string[] = [];
  const titles = [
    "Sunlit PG near campus",
    "Quiet shared flat for finals",
    "Co-living with gym access",
    "Budget room with meals",
    "Premium ensuite studio",
  ];
  for (let i = 0; i < 15; i += 1) {
    const ownerId = owners[i % owners.length];
    const listing = await prisma.listing.create({
      data: {
        ownerId,
        title: `${titles[i % titles.length]} #${i + 1}`,
        description:
          "Bright space tailored for students — fast Wi‑Fi, housekeeping, and secure access.",
        type: ListingType.CO_LIVING,
        address: `${120 + i} Student Lane`,
        area: "University Belt",
        city: i % 2 === 0 ? "Bengaluru" : "Hyderabad",
        state: i % 2 === 0 ? "Karnataka" : "Telangana",
        pincode: `5600${(10 + i).toString().slice(-2)}`,
        latitude: 12.97 + i * 0.002,
        longitude: 77.59 + i * 0.002,
        nearbyColleges: [`College ${i + 1}`, `Tech Institute ${i}`],
        rentAmount: 8500 + i * 120,
        depositAmount: 15000,
        maintenanceCharge: 500,
        totalRooms: 4,
        availableRooms: 2,
        maxOccupancy: 8,
        currentOccupancy: 3,
        isFurnished: true,
        hasWifi: true,
        hasKitchen: true,
        hasParking: i % 2 === 0,
        amenities: ["wifi", "power-backup", "housekeeping"],
        isApproved: true,
        isFeatured: i % 5 === 0,
        availableFrom: new Date(),
        minimumStay: 6,
      },
    });
    listings.push(listing.id);
    await prisma.listingImage.create({
      data: {
        listingId: listing.id,
        url: `https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80`,
        publicId: `seed/listing-${listing.id}`,
        isPrimary: true,
        order: 0,
      },
    });
  }

  const bookings: string[] = [];
  for (let i = 0; i < 10; i += 1) {
    const listingId = listings[i % listings.length];
    const listing = await prisma.listing.findUniqueOrThrow({ where: { id: listingId } });
    const guestId = students[i % students.length];
    const statuses = [
      BookingStatus.PENDING,
      BookingStatus.CONFIRMED,
      BookingStatus.COMPLETED,
      BookingStatus.CANCELLED,
      BookingStatus.REJECTED,
    ];
    const booking = await prisma.booking.create({
      data: {
        listingId,
        guestId,
        hostId: listing.ownerId,
        status: statuses[i % statuses.length],
        checkInDate: new Date(Date.now() + i * 86400000),
        monthlyRent: listing.rentAmount,
        depositAmount: listing.depositAmount,
        totalAmount: listing.rentAmount + listing.depositAmount,
        guestMessage: "Excited to join!",
      },
    });
    bookings.push(booking.id);
  }

  const conversations: string[] = [];
  for (let i = 0; i < 5; i += 1) {
    const a = students[i * 2];
    const b = students[i * 2 + 1];
    const conv = await prisma.conversation.create({
      data: {
        participants: {
          create: [{ userId: a }, { userId: b }],
        },
      },
    });
    conversations.push(conv.id);
    for (let m = 0; m < 6; m += 1) {
      await prisma.message.create({
        data: {
          conversationId: conv.id,
          senderId: m % 2 === 0 ? a : b,
          content: `Seed chat message ${m + 1} in conv ${i + 1}`,
        },
      });
    }
    await prisma.conversation.update({
      where: { id: conv.id },
      data: { lastMessageAt: new Date() },
    });
  }

  for (let i = 0; i < 20; i += 1) {
    await prisma.notification.create({
      data: {
        userId: students[i % students.length],
        type: NotificationType.SYSTEM,
        title: "Welcome to RoomVaasi",
        body: "Complete your profile for smarter roommate matches.",
      },
    });
  }

  for (let i = 0; i < 10; i += 1) {
    await prisma.review.create({
      data: {
        listingId: listings[i % listings.length],
        giverId: students[(i + 1) % students.length],
        receiverId: owners[i % owners.length],
        rating: (i % 5) + 1,
        comment: "Great stay — responsive host.",
        type: "listing",
      },
    });
  }

  await prisma.adminLog.create({
    data: {
      adminId: admin.id,
      action: "SEED_COMPLETE",
      target: "database",
      details: { owners: owners.length, students: students.length },
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (err: unknown) => {
    logger.error({ err }, "Seed failed");
    await prisma.$disconnect();
    process.exit(1);
  });
