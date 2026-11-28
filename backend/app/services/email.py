from email.message import EmailMessage
from html import escape

import aiosmtplib

from app.core.config import settings


async def send_email(
    to_email: str,
    subject: str,
    plain_text: str,
    html_content: str | None = None,
) -> None:
    message = EmailMessage()
    message["From"] = settings.mail_from
    message["To"] = to_email
    message["Subject"] = subject

    message.set_content(plain_text)

    if html_content:
        message.add_alternative(html_content, subtype="html")

    await aiosmtplib.send(
        message,
        hostname=settings.mail_server,
        port=settings.mail_port,
        username=settings.mail_username or None,
        password=settings.mail_password.get_secret_value() or None,
        start_tls=settings.mail_use_tls,
    )


async def send_password_reset_email(to_email: str, username: str, token: str) -> None:
    reset_url = f"{settings.frontend_url}/reset-password?token={token}"

    safe_username = escape(username)
    safe_reset_url = escape(reset_url, quote=True)
    html_content = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;background:#f4f5f7;font-family:Arial,sans-serif;color:#20242c">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#fff;border-radius:12px;padding:32px">
<tr><td><h1 style="font-size:24px;margin:0 0 20px">Reset your password</h1>
<p>Hi {safe_username},</p><p>You requested to reset your password. Use the button below to choose a new password.</p>
<p style="margin:28px 0"><a href="{safe_reset_url}" style="display:inline-block;background:#20242c;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px">Reset password</a></p>
<p>If the button does not work, copy this link into your browser:</p><p><a href="{safe_reset_url}">{safe_reset_url}</a></p>
<p>This link expires in {settings.reset_token_expire_minutes} minutes. If you did not request this, you can ignore this email.</p>
</td></tr></table></td></tr></table></body></html>"""

    plain_text = f"""Hi {username},

You requested to reset your password. Click the link below to set a new password:

{reset_url}

This link will expire in {settings.reset_token_expire_minutes} minutes.

If you didn't request this, you can safely ignore this email.

Best regards,
The FastAPI Blog Team
"""

    await send_email(
        to_email=to_email,
        subject="Reset Your Password - FastAPI Blog",
        plain_text=plain_text,
        html_content=html_content,
    )
