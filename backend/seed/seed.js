import crypto from "crypto";
import bcrypt from "bcryptjs";
import { connectDB } from "../config/db.js";
import { env } from "../config/env.js";
import User from "../models/User.js";
import FamilyProfile from "../models/FamilyProfile.js";
import HelperProfile from "../models/HelperProfile.js";
import Engagement from "../models/Engagement.js";
import Visit from "../models/Visit.js";
import MonthlyStatement from "../models/MonthlyStatement.js";
import PaymentRecord from "../models/PaymentRecord.js";
import SosAlert from "../models/SosAlert.js";
import Setting from "../models/Setting.js";

const runSeed = async () => {
  await connectDB();

  const adminEmail = env.adminSeed.email || "admin@nityaseva.local";
  const adminPassword = env.adminSeed.password || "Admin@12345";
  const adminPassHash = await bcrypt.hash(adminPassword, 10);

  let admin = await User.findOne({ username: "admin_pilot" });
  if (!admin) {
    admin = await User.create({
      username: "admin_pilot",
      email: adminEmail,
      phone: "9999900000",
      phoneVerified: true,
      passwordHash: adminPassHash,
      role: "admin",
      language: "en",
      consentAt: new Date(),
    });
  }

  await Promise.all([
    Setting.findOneAndUpdate({ key: "qrRadiusMeters" }, { key: "qrRadiusMeters", value: 100 }, { upsert: true }),
    Setting.findOneAndUpdate({ key: "noticeDays" }, { key: "noticeDays", value: 3 }, { upsert: true }),
    Setting.findOneAndUpdate({ key: "disputeWindowHours" }, { key: "disputeWindowHours", value: 48 }, { upsert: true }),
    Setting.findOneAndUpdate({ key: "visitAutocloseHours" }, { key: "visitAutocloseHours", value: 4 }, { upsert: true }),
  ]);

  const demoPassHash = await bcrypt.hash("Demo@12345", 10);
  const baseCoords = [72.845, 19.228]; // Sample coordinates around Mumbai-400104

  const familyProfiles = [];
  for (let i = 1; i <= 6; i += 1) {
    const uname = `family_demo_${i}`;
    let u = await User.findOne({ username: uname });
    if (!u) {
      u = await User.create({
        username: uname,
        phone: `980000001${i}`,
        phoneVerified: true,
        passwordHash: demoPassHash,
        role: "family",
        language: i % 3 === 0 ? "mr" : i % 2 === 0 ? "hi" : "en",
        consentAt: new Date(),
      });
    }
    const fp = await FamilyProfile.findOneAndUpdate(
      { user: u._id },
      {
        user: u._id,
        name: `Sample Family ${i}`,
        society: "Shanti Niketan CHS",
        building: `Wing ${String.fromCharCode(64 + (i % 3 || 3))}`,
        flat: `${100 + i}`,
        addressText: `Flat ${100 + i}, Shanti Niketan CHS, Borivali West, Mumbai 400104`,
        homeLocation: { type: "Point", coordinates: [baseCoords[0] + i * 0.0005, baseCoords[1] + i * 0.0004] },
        tasks: i % 2 === 0 ? ["cooking", "utensils"] : ["cleaning", "utensils"],
        preferredWindow: { from: "08:00", to: "10:00" },
        daysPerWeek: 6,
        budgetMonthly: 2500,
      },
      { new: true, upsert: true }
    );
    familyProfiles.push(fp);
  }

  const helperConfigs = [
    { uname: "helper_demo_1", name: "Sunita Devi", status: "approved", idChecked: true, skills: ["cooking", "utensils"], langs: ["hi", "mr"], pay: 2800, rating: 4.6 },
    { uname: "helper_demo_2", name: "Kavita Sawant", status: "approved", idChecked: true, skills: ["cleaning", "utensils"], langs: ["mr", "en"], pay: 2400, rating: 4.8 },
    { uname: "helper_demo_3", name: "Meena Sharma", status: "approved", idChecked: true, skills: ["cooking"], langs: ["hi", "en"], pay: 3000, rating: 4.2 },
    { uname: "helper_demo_4", name: "Rekha Jadhav", status: "approved", idChecked: true, skills: ["cleaning"], langs: ["mr"], pay: 2200, rating: 4.5 },
    { uname: "helper_demo_5", name: "Pooja Yadav", status: "pending", idChecked: false, skills: ["utensils", "cleaning"], langs: ["hi"], pay: 2300, rating: 0 },
    { uname: "helper_demo_6", name: "Asha Kadam", status: "rejected", idChecked: false, skills: ["cooking"], langs: ["mr"], pay: 2600, rating: 0 },
  ];

  const helperProfiles = [];
  for (let i = 0; i < helperConfigs.length; i += 1) {
    const cfg = helperConfigs[i];
    let hu = await User.findOne({ username: cfg.uname });
    if (!hu) {
      hu = await User.create({
        username: cfg.uname,
        phone: `981110002${i + 1}`,
        phoneVerified: true,
        passwordHash: demoPassHash,
        role: "helper",
        language: cfg.langs[0] || "en",
        consentAt: new Date(),
      });
    }
    const hp = await HelperProfile.findOneAndUpdate(
      { user: hu._id },
      {
        user: hu._id,
        name: cfg.name,
        bio: `Experienced helper for ${cfg.skills.join(", ")}`,
        skills: cfg.skills,
        languages: cfg.langs,
        availableHours: [{ day: "Monday", from: "07:30", to: "12:30" }],
        workAreaLocation: { type: "Point", coordinates: [baseCoords[0] + 0.001, baseCoords[1] + 0.001] },
        travelRadiusKm: 3,
        expectedMonthlyPay: cfg.pay,
        verificationStatus: cfg.status,
        badges: { idChecked: cfg.idChecked, vouched: false },
        ratingAvg: cfg.rating,
        ratingCount: cfg.rating > 0 ? 3 : 0,
      },
      { new: true, upsert: true }
    );
    helperProfiles.push(hp);
  }

  const trialEng = await Engagement.findOneAndUpdate(
    { qrToken: "SEED_QR_TRIAL_TOKEN_001" },
    {
      family: familyProfiles[0]._id,
      helper: helperProfiles[0]._id,
      status: "trial",
      qrToken: "SEED_QR_TRIAL_TOKEN_001",
      qrActive: true,
      monthlyFee: 2800,
      tasks: ["cooking", "utensils"],
      startDate: new Date(),
    },
    { new: true, upsert: true }
  );

  const activeEng = await Engagement.findOneAndUpdate(
    { qrToken: "SEED_QR_ACTIVE_TOKEN_002" },
    {
      family: familyProfiles[1]._id,
      helper: helperProfiles[1]._id,
      status: "active",
      qrToken: "SEED_QR_ACTIVE_TOKEN_002",
      qrActive: true,
      monthlyFee: 2400,
      tasks: ["cleaning", "utensils"],
      startDate: new Date(),
    },
    { new: true, upsert: true }
  );

  await Visit.findOneAndUpdate(
    { engagement: activeEng._id, date: "2026-11-25" },
    {
      engagement: activeEng._id,
      helper: helperProfiles[1]._id,
      family: familyProfiles[1]._id,
      date: "2026-11-25",
      scanAt: new Date("2026-11-25T08:10:00+05:30"),
      closedAt: new Date("2026-11-25T09:05:00+05:30"),
      closedBy: "helper",
      scanLocation: { type: "Point", coordinates: familyProfiles[1].homeLocation.coordinates },
      distanceMeters: 18,
      valid: true,
    },
    { upsert: true }
  );

  const stmtSettled = await MonthlyStatement.findOneAndUpdate(
    { engagement: activeEng._id, month: "2026-10" },
    {
      engagement: activeEng._id,
      month: "2026-10",
      validDays: 24,
      scheduledDays: 24,
      dailyRate: 100,
      totalDue: 2400,
      totalPaid: 2400,
      pending: 0,
      status: "settled",
    },
    { new: true, upsert: true }
  );

  await PaymentRecord.findOneAndUpdate(
    { statement: stmtSettled._id, note: "Seed full UPI payment" },
    {
      statement: stmtSettled._id,
      recordedBy: helperProfiles[1]._id,
      method: "upi",
      amount: 2400,
      type: "payment",
      note: "Seed full UPI payment",
    },
    { upsert: true }
  );

  const stmtPartial = await MonthlyStatement.findOneAndUpdate(
    { engagement: trialEng._id, month: "2026-11" },
    {
      engagement: trialEng._id,
      month: "2026-11",
      validDays: 12,
      scheduledDays: 24,
      dailyRate: 100,
      totalDue: 1200,
      totalPaid: 500,
      pending: 700,
      status: "partial",
    },
    { new: true, upsert: true }
  );

  await PaymentRecord.findOneAndUpdate(
    { statement: stmtPartial._id, note: "Seed partial cash payment" },
    {
      statement: stmtPartial._id,
      recordedBy: helperProfiles[0]._id,
      method: "cash",
      amount: 500,
      type: "payment",
      note: "Seed partial cash payment",
    },
    { upsert: true }
  );

  await SosAlert.findOneAndUpdate(
    { addressText: "Seed resolved SOS drill" },
    {
      helper: helperProfiles[0]._id,
      engagement: trialEng._id,
      location: { type: "Point", coordinates: familyProfiles[0].homeLocation.coordinates },
      addressText: "Seed resolved SOS drill",
      status: "resolved",
      acknowledgedBy: admin._id,
      resolvedBy: admin._id,
      notes: "Drill completed safely",
      resolvedAt: new Date(),
    },
    { upsert: true }
  );

  console.log("=== Nityaseva Seed Complete ===");
  console.log(`Admin login: admin_pilot / ${adminPassword}`);
  console.log("Demo Family logins: family_demo_1 .. family_demo_6 / Demo@12345");
  console.log("Demo Helper logins: helper_demo_1 .. helper_demo_6 / Demo@12345");
  process.exit(0);
};

runSeed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});