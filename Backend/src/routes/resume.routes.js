const express = require("express")
const authMiddleware = require("../middlewares/auth.middleware")
const resumeController = require("../controllers/resume.controller")

const resumeRouter = express.Router()

/**
 * @route POST /api/resume/generate
 * @description Generate a resume, or return the saved one if the same input was used before.
 */
resumeRouter.post("/generate", authMiddleware.authUser, resumeController.generateResumeController)

/**
 * @route GET /api/resume/saved/:interviewReportId
 * @description Return the saved resume id for this plan, or null. Does not generate.
 */
resumeRouter.get("/saved/:interviewReportId", authMiddleware.authUser, resumeController.getSavedResumeController)

/**
 * @route GET /api/resume/:id/preview
 * @description Show the saved PDF.
 */
resumeRouter.get("/:id/preview", authMiddleware.authUser, resumeController.previewResumeController)

/**
 * @route GET /api/resume/:id/download
 * @description Download the saved PDF. Does not generate anything.
 */
resumeRouter.get("/:id/download", authMiddleware.authUser, resumeController.downloadResumeController)

module.exports = resumeRouter
