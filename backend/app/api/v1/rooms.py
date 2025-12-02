"""
Autocomplete API endpoint
"""
from fastapi import APIRouter, HTTPException, status
import time
import logging

from app.services.autocomplete_service import AutocompleteService
from app.schemas.schemas import AutocompleteRequest, AutocompleteResponse

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/autocomplete", tags=["autocomplete"])


@router.post(
    "",
    response_model=AutocompleteResponse,
    summary="Get autocomplete suggestions",
    description="Generate AI-powered autocomplete suggestions based on code context"
)
async def get_autocomplete_suggestions(request: AutocompleteRequest):
    """
    Generate autocomplete suggestions for the given code context.
    
    - **code**: The current code content
    - **cursor_position**: Position of the cursor in the code (0-indexed)
    - **language**: Programming language (python, javascript, typescript, etc.)
    
    Returns a list of autocomplete suggestions with descriptions and confidence scores.
    
    Example request:
    ```json
    {
        "code": "def hello",
        "cursor_position": 9,
        "language": "python"
    }
    ```
    """
    start_time = time.time()
    
    try:
        # Validate cursor position
        if request.cursor_position > len(request.code):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Cursor position {request.cursor_position} exceeds code length {len(request.code)}"
            )
        
        # Generate suggestions
        suggestions = AutocompleteService.generate_suggestions(
            code=request.code,
            cursor_position=request.cursor_position,
            language=request.language
        )
        
        processing_time = (time.time() - start_time) * 1000
        
        logger.info(
            f"Generated {len(suggestions)} suggestions for {request.language} "
            f"in {processing_time:.2f}ms"
        )
        
        return AutocompleteResponse(
            suggestions=suggestions,
            processing_time_ms=round(processing_time, 2)
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error generating autocomplete suggestions: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate autocomplete suggestions"
        )