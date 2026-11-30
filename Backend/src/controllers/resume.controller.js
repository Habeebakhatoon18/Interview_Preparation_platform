const crypto = require("crypto")
const interviewReportModel = require("../models/interviewReport.model")
const resumeModel = require("../models/resume.model")
const { generateResumePdf } = require("../services/ai.service")
const { reserveDailyUse, releaseDailyUse } = require("../services/usage.service")

function makeInputHash(interviewReport) {
    const text = [
        interviewReport.resume || "",
        interviewReport.jobDescription || "",
        interviewReport.selfDescription || ""
    ].join("\n")

    return crypto.createHash("sha256").update(text).digest("hex")
}

function findSavedResume(userId, interviewReport) {
    const inputHash = makeInputHash(interviewReport)

    return resumeModel.findOne({
        user: userId,
        inputHash
    }).select("_id")
}

/**
 * @description Look up a saved resume for this plan. Does not call Gemini.
 */
async function getSavedResumeController(req, res) {
    const interviewReport = await interviewReportModel.findOne({
        _id: req.params.interviewReportId,
        user: req.user.id
    })

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    const savedResume = await findSavedResume(req.user.id, interviewReport)

    res.status(200).json({
        resumeId: savedResume ? savedResume._id : null
    })
}


/**
 * @description Generate a resume, or return the one already saved for the same input.
 * Gemini is called only when nothing matching is stored.
 */
async function generateResumeController(req, res) {
    const { interviewReportId } = req.body

    const interviewReport = await interviewReportModel.findOne({
        _id: interviewReportId,
        user: req.user.id
    })

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    const savedResume = await findSavedResume(req.user.id, interviewReport)

    if (savedResume) {
        return res.status(200).json({
            message: "Resume already exists.",
            resumeId: savedResume._id,
            cached: true
        })
    }

    const slot = await reserveDailyUse(req.user.id, "resume")

    if (!slot.ok) {
        return res.status(429).json({
            message: slot.message
        })
    }

    const { resume, jobDescription, selfDescription } = interviewReport
    const inputHash = makeInputHash(interviewReport)

    try {
        const { html, pdfBuffer } = await generateResumePdf({ resume, jobDescription, selfDescription })

        const newResume = await resumeModel.create({
            user: req.user.id,
            interviewReport: interviewReport._id,
            resume,
            jobDescription,
            selfDescription,
            inputHash,
            html,
            pdf: Buffer.from(pdfBuffer)
        })

        res.status(201).json({
            message: "Resume generated successfully.",
            resumeId: newResume._id,
            cached: false
        })
    } catch (error) {
        await releaseDailyUse(req.user.id, "resume")
        throw error
    }
}


/**
 * @description Send the saved PDF so the page can show it. Does not call Gemini.
 */
async function previewResumeController(req, res) {
    const savedResume = await resumeModel.findOne({
        _id: req.params.id,
        user: req.user.id
    }).select("pdf")

    if (!savedResume || !savedResume.pdf) {
        return res.status(404).json({
            message: "Resume not found."
        })
    }

    res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": "inline"
    })

    res.send(Buffer.from(savedResume.pdf))
}


/**
 * @description Download the PDF that was already saved. This must never call Gemini.
 */
async function downloadResumeController(req, res) {
    const savedResume = await resumeModel.findOne({
        _id: req.params.id,
        user: req.user.id
    }).select("pdf")

    if (!savedResume || !savedResume.pdf) {
        return res.status(404).json({
            message: "Resume not found."
        })
    }

    res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=resume_${savedResume._id}.pdf`
    })

    res.send(Buffer.from(savedResume.pdf))
}

module.exports = {
    getSavedResumeController,
    generateResumeController,
    previewResumeController,
    downloadResumeController
}
