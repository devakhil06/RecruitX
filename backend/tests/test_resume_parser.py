import pymupdf
import pytest

from app.services.resume_parser import (
    ResumePDFError,
    extract_pdf_text,
)


def create_pdf(path, text=None):
    document = pymupdf.open()
    page = document.new_page()

    if text is not None:
        page.insert_text((72, 72), text)

    document.save(path)
    document.close()


def test_extract_text_from_valid_pdf(tmp_path):
    pdf_path = tmp_path / "valid.pdf"
    create_pdf(pdf_path, "Python FastAPI PostgreSQL")

    result = extract_pdf_text(pdf_path)

    assert result["status"] == "completed"
    assert result["page_count"] == 1
    assert "Python" in result["extracted_text"]
    assert result["page_results"][0]["has_text"] is True


def test_missing_pdf_raises_error(tmp_path):
    pdf_path = tmp_path / "missing.pdf"

    with pytest.raises(ResumePDFError, match="Resume file not found"):
        extract_pdf_text(pdf_path)


def test_empty_pdf_raises_error(tmp_path):
    pdf_path = tmp_path / "empty.pdf"
    create_pdf(pdf_path)

    result = extract_pdf_text(pdf_path)

    assert result["status"] == "needs_ocr"
    assert result["extracted_text"] == ""
    assert result["page_count"] == 1


def test_image_only_pdf_returns_needs_ocr(tmp_path):
    pdf_path = tmp_path / "image_only.pdf"
    create_pdf(pdf_path)

    result = extract_pdf_text(pdf_path)

    assert result["status"] == "needs_ocr"
    assert result["extracted_text"] == ""
    assert result["page_count"] == 1
    assert result["page_results"][0]["has_text"] is False


def test_encrypted_pdf_raises_error(tmp_path):
    pdf_path = tmp_path / "encrypted.pdf"

    document = pymupdf.open()
    document.new_page()
    document.save(
        pdf_path,
        encryption=pymupdf.PDF_ENCRYPT_AES_256,
        owner_pw="owner-test",
        user_pw="user-test",
    )
    document.close()

    with pytest.raises(
        ResumePDFError,
        match="Password-protected PDFs are not supported",
    ):
        extract_pdf_text(pdf_path)
