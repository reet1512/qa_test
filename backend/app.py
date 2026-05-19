"""Flask backend application for Agentic QA Orchestrator."""
import os
from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Import routes
from routes.gdd_routes import gdd_bp


def create_app():
    """Create and configure Flask application."""
    app = Flask(__name__)
    
    # Configuration
    app.config['MAX_CONTENT_LENGTH'] = 25 * 1024 * 1024  # 25MB max file size
    app.config['UPLOAD_FOLDER'] = os.path.join(os.path.dirname(__file__), 'uploads')
    
    # Enable CORS
    CORS(app, resources={
        r"/api/*": {
            "origins": ["http://localhost:8000", "http://localhost:5000", "http://localhost:3000", "http://127.0.0.1:8000"],
            "methods": ["GET", "POST", "OPTIONS"],
            "allow_headers": ["Content-Type", "X-Groq-Key"]
        }
    })
    
    # Register blueprints
    app.register_blueprint(gdd_bp)
    
    # Root route
    @app.route('/')
    def index():
        return {
            'message': 'Agentic QA Orchestrator API',
            'version': '1.0.0',
            'endpoints': {
                'health': '/api/health',
                'analyze_gdd': '/api/analyze-gdd'
            }
        }
    
    @app.route('/api')
    def api_index():
        return {
            'service': 'Agentic QA Orchestrator Backend',
            'version': '1.0.0',
            'available_endpoints': [
                {
                    'path': '/api/health',
                    'method': 'GET',
                    'description': 'Health check endpoint'
                },
                {
                    'path': '/api/analyze-gdd',
                    'method': 'POST',
                    'description': 'Upload and analyze GDD file',
                    'parameters': {
                        'file': 'GDD file (TXT, MD, PDF, DOCX)'
                    }
                }
            ]
        }
    
    # Error handlers
    @app.errorhandler(404)
    def not_found(error):
        return {'error': 'Endpoint not found'}, 404
    
    @app.errorhandler(500)
    def internal_error(error):
        return {'error': 'Internal server error'}, 500
    
    return app


if __name__ == '__main__':
    app = create_app()
    port = int(os.getenv('FLASK_PORT', 5000))
    # Startup logging
    print("[Flask] Extraction server started on port", port)
    # Import extractors to ensure they are loaded and ready
    try:
        from utils.extractors import extract_pdf_text, extract_docx_text, extract_txt_text
        print("[Flask] PDF extraction ready")
        print("[Flask] DOCX extraction ready")
    except Exception as e:
        print("[Flask] Extraction modules failed to load:", e)
    app.run(host='0.0.0.0', port=port, debug=os.getenv('FLASK_DEBUG', False))
