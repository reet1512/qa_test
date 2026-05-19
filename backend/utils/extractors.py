"""Document text extraction utilities using pdfplumber and python-docx."""
import os
import re
from pathlib import Path

try:
    import pdfplumber
except ImportError:
    pdfplumber = None

try:
    from docx import Document
except ImportError:
    Document = None


def clean_whitespace(text: str) -> str:
    """Normalize whitespace and newlines for LLM readability."""
    # Normalize spaces and tabs
    text = re.sub(r'[ \t]+', ' ', text)
    # Remove excessive newlines
    text = re.sub(r'\n\s*\n+', '\n\n', text)
    # Strip leading and trailing spaces
    return text.strip()


def truncate_text(text: str, max_chars: int = 15000) -> str:
    """Truncate extremely large documents to avoid Ollama context overflows."""
    if len(text) > max_chars:
        print(f"[extractors] Truncating text from {len(text)} to {max_chars} chars")
        text = text[:max_chars]
        text += "\n\n[NOTE: Document content was truncated for analysis]"
    return text


def extract_pdf_text(file_path: str) -> str:
    """Extract readable text from PDF files using pdfplumber."""
    print(f"[extractors] Extracting PDF from {file_path}")
    if pdfplumber is None:
        raise ImportError("pdfplumber is not installed. Add it to requirements.txt.")
    
    text_parts = []
    try:
        with pdfplumber.open(file_path) as pdf:
            total_pages = len(pdf.pages)
            print(f"[extractors] PDF has {total_pages} pages")
            
            for page_num, page in enumerate(pdf.pages, 1):
                try:
                    page_text = page.extract_text()
                    if page_text and page_text.strip():
                        text_parts.append(page_text)
                        print(f"[extractors] Extracted page {page_num}/{total_pages}")
                except Exception as e:
                    print(f"[extractors] Warning: Failed to extract page {page_num}: {str(e)}")
                    continue
        
        if not text_parts:
            raise ValueError("No text could be extracted from the PDF file.")
        
        full_text = "\n\n".join(text_parts)
        cleaned = clean_whitespace(full_text)
        return truncate_text(cleaned)
    except Exception as e:
        raise ValueError(f"Failed to extract text from PDF: {str(e)}")


def extract_docx_text(file_path: str) -> str:
    """Extract readable text from DOCX files using python-docx, preserving headings."""
    print(f"[extractors] Extracting DOCX from {file_path}")
    if Document is None:
        raise ImportError("python-docx is not installed. Add it to requirements.txt.")
    
    text_parts = []
    try:
        doc = Document(file_path)
        
        # Extract paragraphs and map headings to simple Markdown headings
        para_count = 0
        for paragraph in doc.paragraphs:
            if not paragraph.text.strip():
                continue
            
            style_name = paragraph.style.name if paragraph.style else ""
            text = paragraph.text.strip()
            
            if style_name.startswith("Heading 1") or style_name.startswith("Heading 1"):
                text_parts.append(f"\n# {text}\n")
            elif style_name.startswith("Heading 2"):
                text_parts.append(f"\n## {text}\n")
            elif style_name.startswith("Heading 3"):
                text_parts.append(f"\n### {text}\n")
            elif style_name.startswith("Title"):
                text_parts.append(f"\n# {text}\n")
            else:
                text_parts.append(text)
            para_count += 1
            
        print(f"[extractors] Extracted {para_count} paragraphs from DOCX")
        
        # Extract from tables
        table_count = 0
        for table in doc.tables:
            for row in table.rows:
                cells = [cell.text.strip() for cell in row.cells]
                cells = [c for c in cells if c]
                if cells:
                    text_parts.append(" | ".join(cells))
            table_count += 1
            
        if table_count > 0:
            print(f"[extractors] Extracted {table_count} tables from DOCX")
            
        if not text_parts:
            raise ValueError("No text could be extracted from the DOCX file.")
            
        full_text = "\n".join(text_parts)
        cleaned = clean_whitespace(full_text)
        return truncate_text(cleaned)
    except Exception as e:
        raise ValueError(f"Failed to extract text from DOCX: {str(e)}")


def extract_txt_text(file_path: str) -> str:
    """Extract readable text from plain text or markdown files."""
    print(f"[extractors] Extracting TXT/MD from {file_path}")
    try:
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                text = f.read()
        except UnicodeDecodeError:
            print("[extractors] UTF-8 decoding failed. Retrying with latin-1.")
            with open(file_path, 'r', encoding='latin-1') as f:
                text = f.read()
        
        cleaned = clean_whitespace(text)
        return truncate_text(cleaned)
    except Exception as e:
        raise ValueError(f"Failed to extract text from file: {str(e)}")
