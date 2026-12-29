"""The one HTML layout every Learn email uses, in the site's look: warm grey page, white card,
charcoal and lime. Built from tables and inline styles because that is what mail clients
render reliably; there are no remote images, so nothing is blocked or slow to load.
"""

from html import escape

from app.core.config import settings

FONT = "'Red Hat Display','Helvetica Neue',Helvetica,Arial,sans-serif"
CHARCOAL = "#2d2d2d"
LIME = "#e6fb2d"
INK = "#29303d"
MUTED = "#5f5e59"
SURFACE = "#ecebe8"
LINE = "#e4e4e0"


def render_email(
    *,
    preheader: str,
    eyebrow: str,
    heading: str,
    paragraphs: list[str],
    button_text: str,
    button_url: str,
    details: list[tuple[str, str]] | None = None,
    note: str | None = None,
) -> str:
    """`paragraphs` are HTML: escape anything a user typed before passing it in.
    Everything else is plain text and is escaped here."""
    site = settings.frontend_base_url
    url = escape(button_url, quote=True)
    body = "".join(
        f'<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:{INK}">{p}</p>' for p in paragraphs
    )
    rows = "".join(
        f'<tr><td style="padding:6px 16px 6px 0;font-size:13px;color:{MUTED};white-space:nowrap;vertical-align:top">{escape(k)}</td>'
        f'<td style="padding:6px 0;font-size:14px;font-weight:600;color:{INK};word-break:break-word">{escape(v)}</td></tr>'
        for k, v in details or []
    )
    details_block = (
        f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 0;background:{SURFACE};border-radius:16px">'
        f'<tr><td style="padding:14px 20px"><table role="presentation" cellpadding="0" cellspacing="0">{rows}</table></td></tr></table>'
        if rows
        else ""
    )
    note_block = (
        f'<p style="margin:24px 0 0;font-size:14px;line-height:1.6;color:{MUTED}">{escape(note)}</p>' if note else ""
    )
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>{escape(heading)}</title>
</head>
<body style="margin:0;padding:0;background:{SURFACE};font-family:{FONT};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:{SURFACE}">{escape(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:{SURFACE}">
<tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">

<tr><td style="padding:0 8px 20px">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td width="36" height="36" align="center" valign="middle" style="width:36px;height:36px;background:{CHARCOAL};border-radius:50%;font-size:18px;line-height:36px;color:{LIME}">&#10022;</td>
<td style="padding-left:10px;font-size:18px;font-weight:600;color:#000000">Learn</td>
</tr></table>
</td></tr>

<tr><td style="background:#ffffff;border-radius:24px;padding:40px 36px">
<span style="display:inline-block;padding:5px 12px;border:1.5px solid {LIME};border-radius:999px;font-size:12px;font-weight:600;color:{INK}">{escape(eyebrow)}</span>
<h1 style="margin:18px 0 20px;font-size:28px;line-height:1.2;font-weight:500;color:#000000">{escape(heading)}</h1>
{body}
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:26px 0 22px"><tr>
<td style="background:{CHARCOAL};border-radius:999px">
<a href="{url}" style="display:inline-block;padding:14px 28px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:999px">{escape(button_text)} <span style="color:{LIME}">&rarr;</span></a>
</td></tr></table>
{details_block}
{note_block}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:28px;border-top:1px solid {LINE}"><tr>
<td style="padding-top:18px;font-size:12px;line-height:1.6;color:{MUTED}">Button not working? Copy this link into your browser:<br>
<a href="{url}" style="color:{INK};word-break:break-all">{escape(button_url)}</a></td>
</tr></table>
</td></tr>

<tr><td align="center" style="padding:22px 16px 0;font-size:12px;line-height:1.7;color:{MUTED}">
Learning today. Leading tomorrow.<br>
<a href="{escape(site, quote=True)}" style="color:{MUTED}">Learn</a> &middot; <a href="{escape(site, quote=True)}/privacy" style="color:{MUTED}">Privacy policy</a>
</td></tr>

</table>
</td></tr>
</table>
</body>
</html>"""
