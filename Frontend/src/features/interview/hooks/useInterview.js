import { getAllInterviewReports, generateInterviewReport, getInterviewReportById, getSavedResume, generateResume, previewResume, downloadResume } from "../services/interview.api"
import { useContext, useEffect } from "react"
import { InterviewContext } from "../interview.context"
import { useParams } from "react-router"


export const useInterview = () => {

    const context = useContext(InterviewContext)
    const { interviewId } = useParams()

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider")
    }

    const { loading, setLoading, report, setReport, reports, setReports } = context

    const generateReport = async ({ jobDescription, selfDescription, resumeFile }) => {
        setLoading(true)
        try {
            const response = await generateInterviewReport({ jobDescription, selfDescription, resumeFile })
            setReport(response.interviewReport)
            return response.interviewReport
        } finally {
            setLoading(false)
        }
    }

    const getReportById = async (interviewId) => {
        setLoading(true)
        let response = null
        try {
            response = await getInterviewReportById(interviewId)
            setReport(response.interviewReport)
        } catch (error) {
            console.log(error)
        } finally {
            setLoading(false)
        }
        return response.interviewReport
    }

    const getReports = async () => {
        setLoading(true)
        let response = null
        try {
            response = await getAllInterviewReports()
            setReports(response.interviewReports)
        } catch (error) {
            console.log(error)
        } finally {
            setLoading(false)
        }

        return response.interviewReports
    }

    const openSavedResume = async (interviewReportId) => {
        const saved = await getSavedResume(interviewReportId)
        if (!saved.resumeId) return null

        const pdf = await previewResume(saved.resumeId)
        const previewUrl = window.URL.createObjectURL(new Blob([ pdf ], { type: "application/pdf" }))

        return {
            resumeId: saved.resumeId,
            previewUrl
        }
    }

    const createResume = async (interviewReportId) => {
        const response = await generateResume(interviewReportId)
        const pdf = await previewResume(response.resumeId)
        const previewUrl = window.URL.createObjectURL(new Blob([ pdf ], { type: "application/pdf" }))

        return {
            resumeId: response.resumeId,
            previewUrl,
            cached: response.cached
        }
    }

    const saveResumeFile = async (resumeId) => {
        const pdf = await downloadResume(resumeId)
        const url = window.URL.createObjectURL(new Blob([ pdf ], { type: "application/pdf" }))
        const link = document.createElement("a")
        link.href = url
        link.setAttribute("download", `resume_${resumeId}.pdf`)
        document.body.appendChild(link)
        link.click()
        link.remove()
        window.URL.revokeObjectURL(url)
    }

    useEffect(() => {
        if (interviewId) {
            getReportById(interviewId)
        } else {
            getReports()
        }
    }, [ interviewId ])

    return { loading, report, reports, generateReport, getReportById, getReports, openSavedResume, createResume, saveResumeFile }

}