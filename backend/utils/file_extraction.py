"""File extraction utilities for multiple formats."""
import os
import re
from pathlib import Path

try:
    from PyPDF2 import PdfReader
except ImportError:
    PdfReader = None

try:
    from docx import Document
except ImportError:
    Document = None


def extract_text_from_file(file_path: str) -> str:
    """
    Extract text from various file formats.
    
    Args:
        file_path: Path to the file
        
    Returns:
        Extracted text content
    """
    file_ext = Path(file_path).suffix.lower()
    
    print(f"[file_extraction] Detected file type: {file_ext}")
    
    if file_ext == '.txt':
        return extract_txt(file_path)
    elif file_ext == '.md':
        return extract_txt(file_path)
    elif file_ext == '.pdf':
        return extract_pdf(file_path)
    elif file_ext in ['.docx', '.doc']:
        return extract_docx(file_path)
    else:
        raise ValueError(f"Unsupported file format: {file_ext}")


def clean_text(text: str) -> str:
    """
    Clean extracted text by removing unnecessary whitespace and formatting.
    
    Args:
        text: Raw text to clean
        
    Returns:
        Cleaned text
    """
    # Remove extra whitespace
    text = re.sub(r'\s+', ' ', text)
    # Remove non-printable characters
    text = ''.join(char for char in text if char.isprintable() or char in '\n\t')
    # Remove excessive newlines
    text = re.sub(r'\n\n+', '\n', text)
    # Strip leading/trailing whitespace
    text = text.strip()
    return text


def truncate_text(text: str, max_chars: int = 15000) -> str:
    """
    Truncate text to prevent token limit issues.
    
    Args:
        text: Text to truncate
        max_chars: Maximum characters (default 15000)
        
    Returns:
        Truncated text with truncation notice if needed
    """
    if len(text) > max_chars:
        print(f"[file_extraction] Truncating text from {len(text)} to {max_chars} chars")
        text = text[:max_chars]
        text += "\n\n[NOTE: Document content was truncated for analysis]"
    return text


def extract_txt(file_path: str) -> str:
    """Extract text from plain text files."""
    print(f"[file_extraction] Extracting TXT from {file_path}")
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            text = f.read()
    except UnicodeDecodeError:
        print("[file_extraction] UTF-8 decode failed, trying latin-1")
        # Try with different encoding
        with open(file_path, 'r', encoding='latin-1') as f:
            text = f.read()
    
    text = clean_text(text)
    text = truncate_text(text)
    print(f"[file_extraction] TXT extraction complete: {len(text)} chars")
    return text


def extract_pdf(file_path: str) -> str:
    """Extract text from PDF files."""
    print(f"[file_extraction] Extracting PDF from {file_path}")
    
    if PdfReader is None:
        raise ImportError("PyPDF2 not installed. Install with: pip install PyPDF2")
    
    text_parts = []
    try:
        pdf_reader = PdfReader(file_path)
        total_pages = len(pdf_reader.pages)
        print(f"[file_extraction] PDF has {total_pages} pages")
        
        for page_num, page in enumerate(pdf_reader.pages, 1):
            try:
                page_text = page.extract_text()
                if page_text and page_text.strip():
                    text_parts.append(page_text)
                    print(f"[file_extraction] Extracted page {page_num}/{total_pages}")
            except Exception as e:
                print(f"[file_extraction] Warning: Failed to extract page {page_num}: {str(e)}")
                continue
        
        if not text_parts:
            raise ValueError("No text could be extracted from PDF")
        
        text = "\n\n".join(text_parts)
        text = clean_text(text)
        text = truncate_text(text)
        print(f"[file_extraction] PDF extraction complete: {len(text)} chars from {len(text_parts)} pages")
        return text
        
    except Exception as e:
        raise ValueError(f"Failed to extract PDF: {str(e)}")


def extract_docx(file_path: str) -> str:
    """Extract text from DOCX files."""
    print(f"[file_extraction] Extracting DOCX from {file_path}")
    
    if Document is None:
        raise ImportError("python-docx not installed. Install with: pip install python-docx")
    
    text_parts = []
    try:
        doc = Document(file_path)
        
        # Extract from paragraphs
        para_count = 0
        for paragraph in doc.paragraphs:
            if paragraph.text.strip():
                text_parts.append(paragraph.text)
                para_count += 1
        print(f"[file_extraction] Extracted {para_count} paragraphs from DOCX")
        
        # Extract from tables if any
        table_count = 0
        for table_idx, table in enumerate(doc.tables, 1):
            for row in table.rows:
                row_text = []
                for cell in row.cells:
                    if cell.text.strip():
                        row_text.append(cell.text)
                if row_text:
                    text_parts.append(" | ".join(row_text))
            table_count += 1
        
        if table_count > 0:
            print(f"[file_extraction] Extracted {table_count} tables from DOCX")
        
        if not text_parts:
            raise ValueError("No text could be extracted from DOCX")
        
        text = "\n".join(text_parts)
        text = clean_text(text)
        text = truncate_text(text)
        print(f"[file_extraction] DOCX extraction complete: {len(text)} chars")
        return text
        
    except Exception as e:
        raise ValueError(f"Failed to extract DOCX: {str(e)}")


def get_file_size_mb(file_path: str) -> float:
    """Get file size in MB."""
    size_bytes = os.path.getsize(file_path)
    return size_bytes / (1024 * 1024)


def get_file_extension(filename: str) -> str:
    """Get file extension without the dot."""
    return Path(filename).suffix.lstrip('.').upper()
