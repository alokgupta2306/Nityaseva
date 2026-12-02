import MonthlyStatement from "../models/MonthlyStatement.js";
import PaymentRecord from "../models/PaymentRecord.js";
import Visit from "../models/Visit.js";

export const recalculateStatement = async (statementId) => {
  const statement = await MonthlyStatement.findById(statementId);
  if (!statement) return null;

  const records = await PaymentRecord.find({ statement: statement._id });
  const totalPaid = records
    .filter((r) => r.type === "payment")
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);

  const pending = Math.max(0, Number(statement.totalDue || 0) - totalPaid);
  statement.totalPaid = totalPaid;
  statement.pending = pending;

  if (pending === 0 && statement.totalDue > 0) {
    statement.status = "settled";
  } else if (totalPaid > 0) {
    statement.status = "partial";
  } else {
    statement.status = "open";
  }

  await statement.save();
  return statement;
};

export const generateOrRefreshStatement = async ({ engagement, month }) => {
  const visits = await Visit.find({
    engagement: engagement._id,
    valid: true,
    date: { $regex: `^${month}` },
  });

  const validDays = visits.length;
  const scheduledDays = engagement.schedule?.length ? engagement.schedule.length * 4 : 26;
  const dailyRate =
    scheduledDays > 0 ? Math.round((Number(engagement.monthlyFee || 0) / scheduledDays) * 100) / 100 : 0;
  const totalDue = Math.round(dailyRate * validDays * 100) / 100;

  let statement = await MonthlyStatement.findOne({ engagement: engagement._id, month });
  if (!statement) {
    statement = await MonthlyStatement.create({
      engagement: engagement._id,
      month,
      validDays,
      scheduledDays,
      dailyRate,
      totalDue,
      totalPaid: 0,
      pending: totalDue,
      status: totalDue === 0 ? "settled" : "open",
    });
  } else {
    statement.validDays = validDays;
    statement.scheduledDays = scheduledDays;
    statement.dailyRate = dailyRate;
    statement.totalDue = totalDue;
    await statement.save();
  }

  return recalculateStatement(statement._id);
};