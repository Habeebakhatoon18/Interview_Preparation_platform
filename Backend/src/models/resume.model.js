const mongoose = require("mongoose")

const resumeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true
    },
    interviewReport: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "InterviewReport"
    },
    resume: {
        type: String
    },
    jobDescription: {
        type: String
    },
    selfDescription: {
        type: String
    },
    inputHash: {
        type: String
    },
    html: {
        type: String
    },
    pdf: {
        type: Buffer
    }
}, {
    timestamps: true
})

resumeSchema.index({ user: 1, inputHash: 1 }, { unique: true })

const resumeModel = mongoose.model("Resume", resumeSchema)

module.exports = resumeModel
