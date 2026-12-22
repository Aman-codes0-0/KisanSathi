"""
Convert KisanSaathi DOCX to official PDF using native Microsoft Word COM.
"""
import os
import win32com.client

REPORT_DIR = os.path.join(os.getcwd(), "report")
DOCX_PATH = os.path.abspath(os.path.join(REPORT_DIR, "KisanSaathi_BTech_Project_Report.docx"))
PDF_PATH = os.path.abspath(os.path.join(REPORT_DIR, "KisanSaathi_BTech_Project_Report.pdf"))

print(f"Input DOCX: {DOCX_PATH}")
print(f"Output PDF: {PDF_PATH}")

word = win32com.client.Dispatch("Word.Application")
word.Visible = False

try:
    doc = word.Documents.Open(DOCX_PATH)
    # 17 corresponds to wdFormatPDF
    doc.SaveAs(PDF_PATH, FileFormat=17)
    doc.Close()
    print("PDF export successful!")
    print(f"PDF File size: {os.path.getsize(PDF_PATH)} bytes")
finally:
    word.Quit()

