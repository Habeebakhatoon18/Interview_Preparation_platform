const mongoose = require("mongoose")

const usageSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true
    },
    day: {
        type: String,
        required: true
    },
    reports: {
        type: Number,
        default: 0
    },
    resumes: {
        type: Number,
        default: 0
    }
})

usageSchema.index({ user: 1, day: 1 }, { unique: true })

const usageModel = mongoose.model("Usage", usageSchema)

module.exports = usageModel
