def candidate_invitation(
    candidate_name: str,
    job_title: str,
    company_name: str,
):
    subject = f"Interview Invitation - {job_title}"

    body = f"""
Hello {candidate_name},

You are invited to participate in the recruitment
process for the position of {job_title} at {company_name}.

Please follow the interview instructions provided
by your recruiter.

Best regards,
RecruitX Recruitment Team
"""

    return subject, body.strip()


def interview_link_notification(
    candidate_name: str,
    job_title: str,
    interview_url: str,
):
    subject = f"Your Interview Link - {job_title}"

    body = f"""
Hello {candidate_name},

Your interview link for the position of {job_title}
is ready.

Join your interview using the following link:

{interview_url}

Please check your microphone and internet connection
before starting.

Best regards,
RecruitX Recruitment Team
"""

    return subject, body.strip()


def interview_reminder_notification(
    candidate_name: str,
    job_title: str,
    scheduled_at: str,
    interview_url: str,
):
    subject = f"Interview Reminder - {job_title}"

    body = f"""
Hello {candidate_name},

This is a reminder that your interview for the
position of {job_title} is scheduled within the next
24 hours.

Scheduled interview time:
{scheduled_at}

Join your interview using the following link:

{interview_url}

Please check your microphone and internet connection
before starting.

Best regards,
RecruitX Recruitment Team
"""

    return subject, body.strip()


def validation_notification(
    candidate_name: str,
    validation_message: str,
):
    subject = "RecruitX - Candidate Profile Update"

    body = f"""
Hello {candidate_name},

{validation_message}

Please log in to your RecruitX account to review
your candidate profile.

Best regards,
RecruitX Recruitment Team
"""

    return subject, body.strip()
