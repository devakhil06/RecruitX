
import api from './api'

export interface InterviewTokenResponse {
  server_url: string
  participant_identity: string
  participant_name: string
  room_name: string
  token: string
}

const interviewService = {
  async getInterviewToken(
    roomName: string,
    jobId: number
  ): Promise<InterviewTokenResponse> {
    const response = await api.post<InterviewTokenResponse>(
      '/interviews/token',
      {
        room_name: roomName,
        job_id: jobId,
      }
    )

    return response.data
  },
}

export default interviewService
