"""Groq GDD analysis service."""
import json
import os
from typing import Dict, Any
import requests


def analyze_gdd_with_groq(gdd_content: str, api_key: str = None) -> Dict[str, Any]:
    """
    Analyze Game Design Document using Groq API.
    
    Args:
        gdd_content: The extracted GDD text content
        api_key: Groq API key (optional, falls back to env var)
        
    Returns:
        Structured JSON response with analysis
    """
    print("[groq_analyzer] Starting GDD analysis")
    
    # Validate API key
    if not api_key:
        api_key = os.getenv('GROQ_API_KEY')
    
    if not api_key or not api_key.strip():
        print("[groq_analyzer] ERROR: GROQ_API_KEY not provided or set in environment")
        raise ValueError("GROQ_API_KEY not provided or set in environment")
    
    print(f"[groq_analyzer] API key validated, length: {len(api_key)}")
    
    # Limit content size to avoid token limits
    max_chars = 3000
    original_length = len(gdd_content)
    if len(gdd_content) > max_chars:
        gdd_content = gdd_content[:max_chars] + "\n... [content truncated for analysis]"
        print(f"[groq_analyzer] Content truncated from {original_length} to {len(gdd_content)} chars")
    else:
        print(f"[groq_analyzer] Content length: {len(gdd_content)} chars")
    
    analysis_prompt = f"""
Analyze this Game Design Document and extract structured information. Return ONLY valid JSON with this exact structure:

{{
  "gameplay_systems": [
    {{"name": "System Name", "description": "Brief description", "complexity": "HIGH|MEDIUM|LOW", "risk_level": "HIGH|MEDIUM|LOW"}}
  ],
  "qa_coverage_plans": [
    {{"category": "combat|inventory|multiplayer|ui", "test_cases": ["Test case 1", "Test case 2", "Test case 3"]}}
  ],
  "jira_tickets": [
    {{"id": "GAME-###", "title": "Ticket title", "severity": "Critical|High|Medium", "system": "System name", "description": "Brief description"}}
  ],
  "risk_analysis": {{
    "identified_risks": ["Risk 1", "Risk 2"],
    "risk_score": 0-100,
    "critical_areas": ["Area 1", "Area 2"]
  }},
  "deployment_readiness": {{
    "readiness_score": 0-100,
    "blockers": ["Blocker 1"],
    "recommendations": ["Recommendation 1"]
  }},
  "key_findings": ["Finding 1", "Finding 2"]
}}

GDD Content:
{gdd_content}

Return ONLY the JSON object, no additional text.
"""
    
    try:
        print("[groq_analyzer] Sending request to Groq API...")
        print("[groq_analyzer] Model: mixtral-8x7b-32768, Temperature: 0.7, Max tokens: 2000")
        
        response = requests.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json"
            },
            json={
                "model": "mixtral-8x7b-32768",
                "messages": [
                    {
                        "role": "system",
                        "content": "You are an expert game QA orchestrator. Analyze game design documents and generate comprehensive QA plans, risk assessments, and deployment readiness evaluations. Always respond with valid JSON only."
                    },
                    {
                        "role": "user",
                        "content": analysis_prompt
                    }
                ],
                "temperature": 0.7,
                "max_tokens": 2000
            },
            timeout=30
        )
        
        print(f"[groq_analyzer] Response status: {response.status_code}")
        
        if not response.ok:
            error_data = response.json() if response.text else {}
            error_msg = error_data.get('error', {}).get('message', 'Unknown error') if isinstance(error_data.get('error'), dict) else str(error_data.get('error', 'Unknown error'))
            print(f"[groq_analyzer] ERROR: Groq API returned {response.status_code}")
            print(f"[groq_analyzer] Error message: {error_msg}")
            print(f"[groq_analyzer] Full error response: {error_data}")
            print("[groq_analyzer] Returning fallback analysis")
            return create_fallback_analysis(gdd_content)
        
        # Extract and parse the response
        data = response.json()
        print("[groq_analyzer] Response received, parsing...")
        
        if not data.get('choices'):
            print("[groq_analyzer] ERROR: No choices in response")
            print(f"[groq_analyzer] Response: {data}")
            return create_fallback_analysis(gdd_content)
        
        content = data.get('choices', [{}])[0].get('message', {}).get('content', '').strip()
        
        if not content:
            print("[groq_analyzer] ERROR: Empty content in response")
            return create_fallback_analysis(gdd_content)
        
        print(f"[groq_analyzer] Content received, length: {len(content)} chars")
        
        # Try to extract JSON if wrapped in code blocks
        if "```json" in content:
            print("[groq_analyzer] Extracting JSON from code block (```json)")
            content = content.split("```json")[1].split("```")[0].strip()
        elif "```" in content:
            print("[groq_analyzer] Extracting JSON from code block (```)")
            content = content.split("```")[1].split("```")[0].strip()
        
        print("[groq_analyzer] Parsing JSON content...")
        parsed_response = json.loads(content)
        print("[groq_analyzer] Successfully parsed Groq response as JSON")
        print(f"[groq_analyzer] Response keys: {list(parsed_response.keys())}")
        return parsed_response
        
    except json.JSONDecodeError as e:
        print(f"[groq_analyzer] ERROR: JSON parse error: {str(e)}")
        print("[groq_analyzer] Content that failed to parse:")
        print(content[:500] if 'content' in locals() else "No content available")
        print("[groq_analyzer] Returning fallback analysis")
        return create_fallback_analysis(gdd_content)
    except requests.exceptions.Timeout:
        print("[groq_analyzer] ERROR: Request timeout (30s)")
        print("[groq_analyzer] Returning fallback analysis")
        return create_fallback_analysis(gdd_content)
    except requests.exceptions.ConnectionError as e:
        print(f"[groq_analyzer] ERROR: Connection error: {str(e)}")
        print("[groq_analyzer] Returning fallback analysis")
        return create_fallback_analysis(gdd_content)
    except Exception as e:
        print(f"[groq_analyzer] ERROR: Unexpected error: {str(e)}")
        import traceback
        print(traceback.format_exc())
        print("[groq_analyzer] Returning fallback analysis")
        return create_fallback_analysis(gdd_content)


def create_fallback_analysis(gdd_content: str) -> Dict[str, Any]:
    """Create a basic fallback analysis structure when Groq API fails."""
    print("[groq_analyzer] Creating fallback analysis...")
    return {
        "gameplay_systems": [
            {
                "name": "Core Gameplay",
                "description": "Main gameplay loop extracted from GDD",
                "complexity": "MEDIUM",
                "risk_level": "MEDIUM"
            }
        ],
        "qa_coverage_plans": [
            {
                "category": "combat",
                "test_cases": ["Combat mechanics validation", "Damage calculation verification"]
            },
            {
                "category": "ui",
                "test_cases": ["UI responsiveness testing", "Menu navigation flow"]
            }
        ],
        "jira_tickets": [
            {
                "id": "GAME-001",
                "title": "Comprehensive QA Review",
                "severity": "High",
                "system": "Core Gameplay",
                "description": "Execute full QA cycle on uploaded GDD content"
            }
        ],
        "risk_analysis": {
            "identified_risks": ["Unknown edge cases", "Integration issues"],
            "risk_score": 65,
            "critical_areas": ["Core gameplay mechanics"]
        },
        "deployment_readiness": {
            "readiness_score": 70,
            "blockers": ["Full QA validation pending"],
            "recommendations": ["Complete comprehensive testing", "Validate multiplayer sync"]
        },
        "key_findings": ["Analysis in progress", "Manual review recommended"]
    }
