const usageModel = require("../models/usage.model")
const userModel = require("../models/user.model")
const plans = require("../config/plans")

const fields = {
    report: "reports",
    resume: "resumes"
}

function todayKey() {
    return new Date().toISOString().slice(0, 10)
}

function limitFor(planName, kind) {
    const plan = plans[planName] || plans.free
    return kind === "report" ? plan.reportsPerDay : plan.resumesPerDay
}

function limitMessage(kind, limit) {
    const label = kind === "report" ? "interview plan" : "resume"
    return `You can generate ${limit} ${label} per day. Try again tomorrow.`
}

async function reserveDailyUse(userId, kind) {
    const user = await userModel.findById(userId).select("plan")
    const limit = limitFor(user?.plan, kind)
    const field = fields[kind]
    const day = todayKey()

    try {
        await usageModel.updateOne(
            { user: userId, day },
            { $setOnInsert: { reports: 0, resumes: 0 } },
            { upsert: true }
        )
    } catch (error) {
        if (error.code !== 11000) throw error
    }

    const usage = await usageModel.findOneAndUpdate(
        { user: userId, day, [field]: { $lt: limit } },
        { $inc: { [field]: 1 } },
        { new: true }
    )

    if (!usage) {
        return { ok: false, message: limitMessage(kind, limit) }
    }

    return { ok: true }
}

async function releaseDailyUse(userId, kind) {
    const field = fields[kind]

    await usageModel.updateOne(
        { user: userId, day: todayKey(), [field]: { $gt: 0 } },
        { $inc: { [field]: -1 } }
    )
}

module.exports = { reserveDailyUse, releaseDailyUse }
