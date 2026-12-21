from io import BytesIO
from openpyxl import Workbook
from openpyxl.styles import Font
from django.http import HttpResponse
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas


def export_xlsx(title: str, headers: list, rows: list, filename: str = "report.xlsx"):
    wb = Workbook()
    ws = wb.active
    ws.title = title[:31]
    ws.append(headers)
    for cell in ws[1]:
        cell.font = Font(bold=True)
    for row in rows:
        ws.append(row)
    buf = BytesIO()
    wb.save(buf)
    buf.seek(0)
    resp = HttpResponse(
        buf.read(),
        content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    )
    resp["Content-Disposition"] = f'attachment; filename="{filename}"'
    return resp

def export_pdf(title: str, headers: list, rows: list, filename: str = "report.pdf"):
    buf = BytesIO()
    p = canvas.Canvas(buf, pagesize=A4)
    width, height = A4
    y = height - 40
    p.setFont("Helvetica-Bold", 12)
    p.drawString(40, y, title)
    y -= 20
    p.setFont("Helvetica-Bold", 10)
    for i, h in enumerate(headers):
        p.drawString(40 + i * 100, y, str(h)[:15])
    y -= 15
    p.setFont("Helvetica", 9)
    for row in rows:
        for i, v in enumerate(row):
            p.drawString(40 + i * 100, y, str(v)[:15])
        y -= 14
        if y < 40:
            p.showPage()
            y = height - 40
            p.setFont("Helvetica", 9)
    p.save()
    buf.seek(0)
    resp = HttpResponse(buf.read(), content_type="application/pdf")
    resp["Content-Disposition"] = f'attachment; filename="{filename}"'
    return resp