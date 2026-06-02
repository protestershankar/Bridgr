from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail
from app.config import settings

def send_verification_email(email: str, token: str) -> None:
    verification_link = f"{settings.FRONTEND_URL}/verify-email?token={token}"
    html_content = f"""
    <div style="font-family: sans-serif; padding: 20px; color: #1e293b;">
        <h2 style="color: #4f46e5;">Welcome to Bridgr</h2>
        <p>Thank you for registering. Please click the link below to verify your email address and activate your account:</p>
        <p style="margin: 24px 0;">
            <a href="{verification_link}" style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Verify Email Address</a>
        </p>
        <p style="color: #64748b; font-size: 12px;">If button doesn't work, copy-paste this URL: {verification_link}</p>
    </div>
    """
    message = Mail(
        from_email=settings.FROM_EMAIL,
        to_emails=email,
        subject="Verify your Bridgr Account",
        html_content=html_content
    )
    try:
        if not settings.SENDGRID_API_KEY:
            # Local Dev Fallback Logging
            print("\n=== DEV EMAIL EMULATION ===")
            print(f"To: {email}")
            print(f"Subject: Verify your Bridgr Account")
            print(f"Link: {verification_link}")
            print("===========================\n")
            return
        sg = SendGridAPIClient(settings.SENDGRID_API_KEY)
        sg.send(message)
    except Exception as e:
        print(f"SendGrid send_verification_email error: {e}")

def send_otp_email(email: str, otp: str) -> None:
    verification_link = f"{settings.FRONTEND_URL}/forgot-password?token={otp}"
    html_content = f"""
    <div style="font-family: sans-serif; padding: 20px; color: #1e293b;">
        <h2 style="color: #e11d48;">Password Reset Request</h2>
        <p>We received a request to reset your password. Please use the verification token/OTP below to complete the reset:</p>
        <div style="background-color: #f1f5f9; padding: 16px; border-radius: 8px; font-family: monospace; font-size: 18px; font-weight: bold; text-align: center; color: #0f172a; margin: 20px 0;">
            {otp}
        </div>
        <p>Alternatively, click the link below directly:</p>
        <p style="margin: 24px 0;">
            <a href="{verification_link}" style="background-color: #e11d48; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Reset Password Now</a>
        </p>
    </div>
    """
    message = Mail(
        from_email=settings.FROM_EMAIL,
        to_emails=email,
        subject="Bridgr Password Reset OTP",
        html_content=html_content
    )
    try:
        if not settings.SENDGRID_API_KEY:
            # Local Dev Fallback Logging
            print("\n=== DEV EMAIL EMULATION ===")
            print(f"To: {email}")
            print(f"Subject: Bridgr Password Reset OTP")
            print(f"OTP/Token: {otp}")
            print(f"Direct Reset Link: {verification_link}")
            print("===========================\n")
            return
        sg = SendGridAPIClient(settings.SENDGRID_API_KEY)
        sg.send(message)
    except Exception as e:
        print(f"SendGrid send_otp_email error: {e}")
