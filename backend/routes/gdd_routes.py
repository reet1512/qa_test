"""GDD analysis routes using local Ollama analysis."""
import os
from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename
from pathlib import Path

from utils.extractors import extract_pdf_text, extract_docx_text, extract_txt_text
from services.ollama_analyzer import analyze_gdd_with_ollama


# Create blueprint
gdd_bp = Blueprint('gdd', __name__, url_prefix='/api')

# Configuration
UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), '..', 'uploads')
ALLOWED_EXTENSIONS = {'txt', 'md', 'pdf', 'docx', 'doc'}
MAX_FILE_SIZE_MB = 25


def allowed_file(filename: str) -> bool:
    """Check if file extension is allowed."""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def extract_text_from_file(file_path: str) -> str:
    """Route file extraction based on extension."""
    ext = Path(file_path).suffix.lower()
    if ext == '.pdf':
        return extract_pdf_text(file_path)
    elif ext in ['.docx', '.doc']:
        return extract_docx_text(file_path)
    elif ext in ['.txt', '.md', '.markdown']:
        return extract_txt_text(file_path)
    else:
        raise ValueError(f"Unsupported file format: {ext}")


@gdd_bp.route('/analyze-gdd', methods=['POST'])
def analyze_gdd():
    """
    Endpoint to analyze uploaded GDD file.
    
    Expects:
        - file: The GDD file (TXT, MD, PDF, or DOCX)
        
    Returns:
        JSON response with analysis results
    """
    try:
        # Check if file is in request
        if 'file' not in request.files:
            print("[gdd_routes] ERROR: No file provided in request")
            return jsonify({'success': False, 'error': 'No file provided'}), 400
        
        file = request.files['file']
        
        if file.filename == '':
            print("[gdd_routes] ERROR: No file selected")
            return jsonify({'success': False, 'error': 'No file selected'}), 400
        
        print(f"[gdd_routes] File received: {file.filename}")
        
        if not allowed_file(file.filename):
            print(f"[gdd_routes] ERROR: File type not allowed: {file.filename}")
            return jsonify({
                'success': False,
                'error': f'File type not allowed. Allowed types: {", ".join(ALLOWED_EXTENSIONS)}'
            }), 400
        
        # Check file size
        file_ext = Path(file.filename).suffix.lower()
        file.seek(0, os.SEEK_END)
        file_size = file.tell()
        file.seek(0)
        file_size_mb = file_size / (1024 * 1024)
        
        if file_size_mb > MAX_FILE_SIZE_MB:
            print(f"[gdd_routes] ERROR: File too large: {file_size_mb:.2f}MB (max: {MAX_FILE_SIZE_MB}MB)")
            return jsonify({
                'success': False,
                'error': f'File too large. Maximum size: {MAX_FILE_SIZE_MB}MB'
            }), 400
        
        print(f"[gdd_routes] File size: {file_size_mb:.2f}MB - OK")
        
        # Ensure upload folder exists
        os.makedirs(UPLOAD_FOLDER, exist_ok=True)
        
        # Save file securely
        filename = secure_filename(file.filename)
        file_path = os.path.join(UPLOAD_FOLDER, filename)
        print(f"[gdd_routes] Saving file to: {file_path}")
        file.save(file_path)
        
        # Extract text from file
        gdd_content = None
        try:
            print(f"[gdd_routes] Starting text extraction for {file_ext} file...")
            gdd_content = extract_text_from_file(file_path)
            print(f"[gdd_routes] Text extraction complete. Content length: {len(gdd_content)} chars")
        except Exception as e:
            print(f"[gdd_routes] ERROR extracting file content: {str(e)}")
            return jsonify({'success': False, 'error': f'Failed to extract file content: {str(e)}'}), 400
        finally:
            # Clean up uploaded file
            try:
                if os.path.exists(file_path):
                    os.remove(file_path)
                    print(f"[gdd_routes] Temporary file cleaned up")
            except Exception as e:
                print(f"[gdd_routes] WARNING: Failed to clean up temp file: {str(e)}")
        
        # Validate content
        if not gdd_content or len(gdd_content.strip()) < 10:
            print("[gdd_routes] ERROR: File appears to be empty or invalid after extraction")
            return jsonify({'success': False, 'error': 'File appears to be empty or invalid after extraction'}), 400
        
        # Analyze with local Ollama
        print("[gdd_routes] Starting local Ollama analysis...")
        try:
            analysis_result = analyze_gdd_with_ollama(gdd_content)
            print("[gdd_routes] Ollama analysis complete")
        except Exception as e:
            print(f"[gdd_routes] ERROR: Analysis failed - {str(e)}")
            return jsonify({'success': False, 'error': f'Analysis failed: {str(e)}'}), 500
        
        # Return success response
        print("[gdd_routes] Returning successful analysis response")
        return jsonify({
            'success': True,
            'file_name': filename,
            'file_type': file_ext.lstrip('.').upper(),
            'content_length': len(gdd_content),
            'analysis': analysis_result
        }), 200
        
    except Exception as e:
        print(f"[gdd_routes] CRITICAL ERROR: {str(e)}")
        return jsonify({'success': False, 'error': f'Server error: {str(e)}'}), 500


@gdd_bp.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({
        'status': 'healthy',
        'service': 'GDD Analyzer API',
        'version': '1.0.0'
    }), 200
