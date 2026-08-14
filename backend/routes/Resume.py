from fastapi import APIRouter, UploadFile, File
import pdfplumber
import io

from models.model import resume_assistant

router = APIRouter()

@router.post("/resume")
async def analyze_resume(file: UploadFile = File(...)):

    # Read the upload once into memory, then extract from that buffer.
    # (The previous version read the stream twice — once via file.read()
    # and again via a second extractor on the same now-exhausted stream —
    # which would fail since a stream at EOF has no valid PDF structure
    # left to parse.)
    contents = await file.read()

    text = ""
    with pdfplumber.open(io.BytesIO(contents)) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"

    if not text.strip():
        return {
            "filename": file.filename,
            "analysis": "Couldn't extract any text from this PDF — it may be a scanned image rather than selectable text. Try exporting your resume as a text-based PDF and upload again."
        }

    answer = resume_assistant(text)

    return {
        "filename": file.filename,
        "analysis": answer
    }
