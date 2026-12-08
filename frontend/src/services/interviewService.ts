
import api from './api'

export interface InterviewTokenResponse {
  server_url: string
  participant_identity: string
  participant_name: string
  room_name: string
  token: string
}

const interviewService = {
  async getInterviewToken(roomName: string): Promise<InterviewTokenResponse> {
    const response = await api.post<InterviewTokenResponse>(
      '/interviews/token',
      { room_name: roomName }
    )

    return response.data
  },
}

export default interviewService
