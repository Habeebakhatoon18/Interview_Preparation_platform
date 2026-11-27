import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:3000",
    withCredentials: true,
})


/**
 * @description Service to generate interview report based on user self description, resume and job description.
 */
export const generateInterviewReport = async ({ jobDescription, selfDescription, resumeFile }) => {

    const formData = new FormData()
    formData.append("jobDescription", jobDescription)
    formData.append("selfDescription", selfDescription)
    formData.append("resume", resumeFile)

    const response = await api.post("/api/interview/", formData, {
        headers: {
            "Content-Type": "multipart/form-data"
        }
    })

    return response.data

}


/**
 * @description Service to get interview report by interviewId.
 */
export const getInterviewReportById = async (interviewId) => {
    const response = await api.get(`/api/interview/report/${interviewId}`)

    return response.data
}


/**
 * @description Service to get all interview reports of logged in user.
 */
export const getAllInterviewReports = async () => {
    const response = await api.get("/api/interview/")

    return response.data
}


/**
 * Check if this plan already has a saved resume. Does not generate one.
 */
export const getSavedResume = async (interviewReportId) => {
    const response = await api.get(`/api/resume/saved/${interviewReportId}`)

    return response.data
}

/**
 * Generate a resume, or get the one already saved for this input.
 */
export const generateResume = async (interviewReportId) => {
    const response = await api.post("/api/resume/generate", { interviewReportId })

    return response.data
}

/**
 * Load the saved PDF so it can be shown on the page.
 */
export const previewResume = async (resumeId) => {
    const response = await api.get(`/api/resume/${resumeId}/preview`, {
        responseType: "blob"
    })

    return response.data
}

/**
 * Download the saved PDF. This does not generate a new one.
 */
export const downloadResume = async (resumeId) => {
    const response = await api.get(`/api/resume/${resumeId}/download`, {
        responseType: "blob"
    })

    return response.data
}