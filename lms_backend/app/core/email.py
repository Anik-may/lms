import base64
import json
import logging
import smtplib
import ssl
import time
import urllib.error
import urllib.parse
import urllib.request
from email.message import EmailMessage

from app.core.config import settings
from app.core.email_templates import render_email

logger = logging.getLogger("app.email")
logger.setLevel(logging.INFO)
if not logger.handlers:
    logger.addHandler(logging.StreamHandler())


_gmail_token: tuple[str, float] | None = None


def _gmail_access_token() -> str:
    """A short-lived access token from the stored refresh token, reused until it is about to expire."""
    global _gmail_token
    if _gmail_token and _gmail_token[1] > time.time() + 60:
        return _gmail_token[0]
    form = urllib.parse.urlencode(
        {
            "client_id": settings.gmail_client_id,
            "client_secret": settings.gmail_client_secret,
            "refresh_token": settings.gmail_refresh_token,
            "grant_type": "refresh_token",
        }
    ).encode()
    with urllib.request.urlopen("https://oauth2.googleapis.com/token", data=form, timeout=15) as r:
        data = json.load(r)
    _gmail_token = (data["access_token"], time.time() + int(data.get("expires_in", 3600)))
    return _gmail_token[0]


def _send_gmail(msg: EmailMessage) -> None:
    body = json.dumps({"raw": base64.urlsafe_b64encode(msg.as_bytes()).decode()}).encode()
    req = urllib.request.Request(
        "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
        data=body,
        headers={"Authorization": f"Bearer {_gmail_access_token()}", "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=15):
        pass


def _send_smtp(msg: EmailMessage) -> None:
    if settings.smtp_security == "ssl":
        server: smtplib.SMTP = smtplib.SMTP_SSL(
            settings.smtp_host, settings.smtp_port, context=ssl.create_default_context(), timeout=15
        )
    else:
        server = smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=15)
    with server:
        if settings.smtp_security == "starttls":
            server.starttls(context=ssl.create_default_context())
        if settings.smtp_username:
            server.login(settings.smtp_username, settings.smtp_password or "")
        server.send_message(msg)


def send_email(to_email: str, subject: str, text: str, html: str | None = None) -> bool:
    """Sends one email, through the Gmail API when it is configured and over SMTP otherwise.
    Returns False (and logs) instead of raising, so a mail outage never breaks the request
    that triggered it.

    Blocking; call it with asyncio.to_thread from async code.
    """
    use_gmail = bool(settings.gmail_client_id and settings.gmail_client_secret and settings.gmail_refresh_token)
    if not use_gmail and not settings.smtp_host:
        logger.info("Email to %s (no mail service configured, not sent)\nSubject: %s\n\n%s", to_email, subject, text)
        return False

    msg = EmailMessage()
    msg["From"] = settings.email_from
    msg["To"] = to_email
    msg["Subject"] = subject
    msg.set_content(text)
    if html:
        msg.add_alternative(html, subtype="html")

    try:
        if use_gmail:
            _send_gmail(msg)
        else:
            _send_smtp(msg)
        return True
    except urllib.error.HTTPError as exc:
        logger.error("Could not send email to %s: Gmail API %s %s", to_email, exc.code, exc.read()[:300])
        return False
    except (OSError, smtplib.SMTPException, KeyError, ValueError):
        logger.exception("Could not send email to %s", to_email)
        return False


def send_password_reset_email(to_email: str, raw_token: str) -> None:
    reset_link = f"{settings.frontend_base_url}/reset-password?token={raw_token}"
    minutes = settings.password_reset_token_expire_minutes
    logger.info("Password reset link for %s: %s", to_email, reset_link)
    send_email(
        to_email,
        "Reset your Learn password",
        f"Someone asked to reset the password for {to_email}.\n\n"
        f"Choose a new password here (the link expires in {minutes} minutes):\n{reset_link}\n\n"
        "If this wasn't you, ignore this email.",
        render_email(
            preheader=f"Choose a new password. The link expires in {minutes} minutes.",
            eyebrow="Password reset",
            heading="Reset your password",
            paragraphs=["Someone asked to reset the password for your Learn account. Choose a new one with the button below."],
            button_text="Choose a new password",
            button_url=reset_link,
            details=[("Account", to_email), ("Link expires in", f"{minutes} minutes")],
            note="If this wasn't you, ignore this email. Your password stays the same.",
        ),
    )
