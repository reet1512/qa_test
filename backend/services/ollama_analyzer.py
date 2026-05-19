"""Ollama analysis service using local qwen2.5:7b."""
import json
import os
import requests
from typing import Dict, Any

OLLAMA_API_URL = "http://localhost:11434/api/generate"

def get_available_ollama_model() -> str:
    """Detect available local Ollama models, favoring qwen2.5:7b, then llama3.1:8b."""
    try:
        response = requests.get("http://localhost:11434/api/tags", timeout=5)
        if response.ok:
            tags = response.json()
            models = [m.get("name") for m in tags.get("models", [])]
            print(f"[ollama_analyzer] Found local models: {models}")
            if any("qwen2.5" in m for m in models):
                return "qwen2.5:7b"
            if any("llama3.1" in m for m in models):
                return "llama3.1:8b"
            if models:
                return models[0]
    except Exception as e:
        print(f"[ollama_analyzer] Failed to query tags: {str(e)}")
    return "qwen2.5:7b"

OLLAMA_MODEL = get_available_ollama_model()


def analyze_gdd_with_ollama(gdd_content: str) -> Dict[str, Any]:
    """
    Analyze Game Design Document using local Ollama.
    
    Args:
        gdd_content: The extracted GDD text content
        
    Returns:
        Structured JSON response matching the frontend's OrchestrationSnapshot
    """
    print("[ollama_analyzer] Starting GDD analysis with local Ollama")
    
    # Clean/limit size to avoid Ollama context bottlenecks
    max_chars = 15000
    if len(gdd_content) > max_chars:
        gdd_content = gdd_content[:max_chars] + "\n... [content truncated for analysis]"
        print(f"[ollama_analyzer] Content truncated to {len(gdd_content)} chars")
    
    analysis_prompt = f"""
You are a senior AAA game studio QA orchestration architect.

You specialize in:
* multiplayer systems testing
* gameplay validation
* progression systems
* inventory persistence
* server authority
* live-service deployment
* regression risk analysis
* certification readiness
* edge-case discovery

Analyze the uploaded Game Design Document like a real game studio QA lead.
Generate highly specific, realistic operational QA intelligence. Avoid generic recommendations.

Focus on:
* edge cases
* gameplay failure scenarios
* synchronization issues
* persistence corruption risks
* state-transition failures
* progression blockers
* deployment instability
* validation workflows

SPECIFICITY REQUIREMENTS:
- BAD: "Verify controls" -> GOOD: "Validate dodge-cancel input buffering during latency spikes exceeding 120ms"
- BAD: "Test multiplayer" -> GOOD: "Validate host migration recovery during active combat sessions"
- BAD: "Check save system" -> GOOD: "Verify inventory persistence integrity after interrupted autosave rollback"

Analyze the GDD content provided below and return sections exactly as:

SUMMARY:
[Provide a deep, realistic multi-line executive summary of the game mechanics, technical system architecture, and overall QA orchestration/validation strategy.]

GAMEPLAY_SYSTEMS:
* [System Name] : Description of complexity, system failure modes, QA edge cases, multiplayer synchronization concerns, regression risks, and deployment blockers.
* [System Name 2] : Description...

RISKS:
* [Highly specific QA risk, synchronization issue, or gameplay loop vulnerability. E.g., progression blocker, synchronization issue, or state-transition failure.]
* [Specific QA risk 2...]

QA_TASKS:
* [Target System Name] : [Specific high-fidelity test case description including technical validation conditions, steps, latency/reconnection states, input cancel buffering, etc.]
* [Target System Name 2] : [Specific high-fidelity test case...]

REMEDIATION:
* [[GAME-214] Validate inventory duplication exploit during reconnect synchronization] : Implement database authorization checks and state rollback handling during reconnect sequences.
* [[GAME-332] Verify AI state machine recovery after host migration interruption] : Implement server-side heartbeat checks and AI state migration cache reconciliation.
* [[GAME-410] Regression test animation cancel chaining after stamina depletion edge case] : Implement stamina drain checks on every start-frame of active combat state transitions.

DEPLOYMENT:
Readiness Score: 78
Risk Level: High
Recommendation: [Specific deployment gate recommendations referencing unresolved blockers, insufficient coverage, high-risk systems, and operational instability. Avoid generic recommendations.]

OPERATIONS_FEED:
✓ Ingestion: GDD uploaded successfully
✓ Extraction: Gameplay systems identified
✓ Coverage: QA workflows generated
✓ Jira: Remediation plan drafted
✓ Deployment: Readiness gate calculated

Make sure:
1. Every section header (SUMMARY:, GAMEPLAY_SYSTEMS:, RISKS:, QA_TASKS:, REMEDIATION:, DEPLOYMENT:, OPERATIONS_FEED:) is written EXACTLY as shown, in uppercase, on its own line.
2. The output must be plain text with bullets. Do NOT output markdown code blocks (e.g. \`\`\`), JSON, or HTML.
3. Every suggestion and system must depend on the gameplay mechanics and risks described in the GDD.

GDD Content:
{gdd_content}
"""

    try:
        active_model = get_available_ollama_model()
        print(f"[ollama_analyzer] Sending request to local Ollama API with model {active_model}...")
        
        response = requests.post(
            OLLAMA_API_URL,
            json={
                "model": active_model,
                "prompt": analysis_prompt,
                "stream": False
            },
            timeout=90
        )
        
        print(f"[ollama_analyzer] Response status: {response.status_code}")
        
        if not response.ok:
            print(f"[ollama_analyzer] ERROR: Ollama API returned {response.status_code}")
            return create_fallback_analysis(gdd_content)
        
        # Parse the Ollama response structure
        result_json = response.json()
        raw_response = result_json.get("response", "").strip()
        
        if not raw_response:
            print("[ollama_analyzer] ERROR: Empty response from Ollama")
            return create_fallback_analysis(gdd_content)
        
        print(f"[ollama_analyzer] Successfully received raw response of {len(raw_response)} characters")
        return raw_response
        
    except requests.exceptions.Timeout:
        print("[ollama_analyzer] ERROR: Ollama request timed out")
        return create_fallback_analysis(gdd_content)
    except Exception as e:
        print(f"[ollama_analyzer] ERROR: Unexpected exception: {str(e)}")
        return create_fallback_analysis(gdd_content)


def create_fallback_analysis(gdd_content: str) -> Dict[str, Any]:
    """Create a basic fallback analysis structure when Ollama fails."""
    print("[ollama_analyzer] Generating local fallback analysis...")
    return {
        "pipeline": [
            {"id": "ingestion", "name": "Document Ingestion", "status": "complete", "progress": 100},
            {"id": "extraction", "name": "Gameplay Extraction", "status": "complete", "progress": 100},
            {"id": "coverage", "name": "QA Coverage Generation", "status": "warning", "progress": 80},
            {"id": "jira", "name": "Jira Task Generation", "status": "warning", "progress": 70},
            {"id": "risk", "name": "Risk Analysis", "status": "warning", "progress": 75},
            {"id": "deployment", "name": "Deployment Readiness", "status": "warning", "progress": 65}
        ],
        "logs": [
            {"level": "success", "message": "GDD ingested locally", "timestamp": "00:00:01"},
            {"level": "warning", "message": "Ollama service unavailable - generated local fallback", "timestamp": "00:00:02"},
            {"level": "info", "message": "Proceeding with standard template systems", "timestamp": "00:00:03"}
        ],
        "systems": [
            {
                "id": "core-gameplay",
                "name": "Core Gameplay Subsystem",
                "complexityScore": 75,
                "riskScore": 65,
                "qaCoverage": 50,
                "dependencies": ["Input System", "Save Subsystem"],
                "recommendedScope": "Conduct core mechanic loops playthrough testing."
            }
        ],
        "coveragePlans": [
            {
                "id": "qa-core-gameplay",
                "system": "Core Gameplay Subsystem",
                "tests": ["Verify player controls responsiveness", "Verify state preservation"],
                "coverage": 50,
                "priority": "High",
                "estimatedRisk": 65,
                "agent": "Gameplay Agent"
            }
        ],
        "jiraIssues": [
            {
                "id": "GAME-001",
                "title": "Perform core gameplay integration testing",
                "severity": "High",
                "confidence": 75,
                "system": "Core Gameplay Subsystem",
                "remediation": "Test state transitions and controls persistence.",
                "agentOwner": "Gameplay Agent",
                "status": "Ready"
            }
        ],
        "agents": [
            {"id": "gameplay-agent", "name": "Gameplay Agent", "activity": "Standing by", "health": 95, "currentTask": "Waiting on manual execution", "status": "idle"},
            {"id": "regression-agent", "name": "Regression Agent", "activity": "Standing by", "health": 95, "currentTask": "Waiting on manual execution", "status": "idle"}
        ],
        "deployment": {
            "score": 65,
            "riskLevel": "Medium",
            "criticalUntestedSystems": 1,
            "qaCompletion": 50,
            "blockingIssues": 1,
            "recommendation": "Complete manual verification before approving release."
        }
    }
