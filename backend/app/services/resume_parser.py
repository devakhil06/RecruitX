
from pathlib import Path

import pymupdf


class ResumePDFError(Exception):
    """Raised when a PDF cannot be opened or processed."""


def extract_pdf_text(file_path: str | Path) -> dict:
    """
    Extract text from a PDF using PyMuPDF.

    Returns the extracted text, page information,
    and processing status.
    """

    path = Path(file_path)

    if not path.is_file():
        raise ResumePDFError("Resume file not found")

    try:
        with pymupdf.open(str(path)) as document:

            if document.is_encrypted:
                raise ResumePDFError(
                    "Password-protected PDFs are not supported"
                )

            if len(document) == 0:
                raise ResumePDFError("PDF contains no pages")

            page_results = []
            extracted_pages = []

            for page_number, page in enumerate(document, start=1):
                page_text = page.get_text("text").strip()

                page_results.append({
                    "page": page_number,
                    "character_count": len(page_text),
                    "has_text": bool(page_text),
                })

                if page_text:
                    extracted_pages.append(page_text)

            extracted_text = "\n\n".join(extracted_pages)

            if not extracted_text:
                return {
                    "status": "needs_ocr",
                    "page_count": len(document),
                    "extracted_text": "",
                    "page_results": page_results,
                }

            return {
                "status": "completed",
                "page_count": len(document),
                "extracted_text": extracted_text,
                "page_results": page_results,
            }

    except ResumePDFError:
        raise

    except Exception as error:
        raise ResumePDFError(
            f"Unable to process PDF: {error}"
        ) from error
