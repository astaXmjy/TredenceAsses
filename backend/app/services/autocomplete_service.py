"""
Autocomplete service - Provides AI-like code suggestions (mocked)
"""
import re
import time
from typing import List
import logging

from app.schemas.schemas import Suggestion

logger = logging.getLogger(__name__)


class AutocompleteService:
    """Service for generating code autocomplete suggestions"""
    
    # Common Python patterns and suggestions
    PYTHON_PATTERNS = {
        r'def\s+(\w+)\s*\(': [
            ('self):\n        pass', 'Method with self parameter', 0.9),
            ('):\n    pass', 'Function definition', 0.85),
            ('*args, **kwargs):\n    pass', 'Function with variable arguments', 0.7),
        ],
        r'class\s+(\w+)': [
            (':\n    pass', 'Empty class definition', 0.9),
            ('(object):\n    def __init__(self):\n        pass', 'Class with constructor', 0.85),
        ],
        r'if\s+': [
            ('__name__ == "__main__":\n    pass', 'Main entry point check', 0.8),
            ('not ', 'Negation', 0.7),
        ],
        r'for\s+(\w+)\s+in\s+': [
            ('range(10):\n    pass', 'For loop with range', 0.85),
            ('enumerate(items):\n    pass', 'For loop with enumerate', 0.8),
        ],
        r'import\s+': [
            ('os', 'Import os module', 0.9),
            ('sys', 'Import sys module', 0.85),
            ('json', 'Import json module', 0.8),
        ],
        r'from\s+(\w+)\s+import\s+': [
            ('*', 'Import all', 0.7),
            ('', 'Import specific items', 0.8),
        ],
        r'try:\s*$': [
            ('\n    pass\nexcept Exception as e:\n    pass', 'Try-except block', 0.9),
        ],
        r'print\(': [
            ('f"")', 'F-string print', 0.85),
            ('"Hello, World!")', 'Print Hello World', 0.7),
        ],
        r'return\s+': [
            ('None', 'Return None', 0.8),
            ('True', 'Return True', 0.75),
            ('False', 'Return False', 0.75),
        ],
    }
    
    # JavaScript patterns
    JAVASCRIPT_PATTERNS = {
        r'function\s+(\w+)\s*\(': [
            ('){\n    \n}', 'Function definition', 0.9),
            ('...args){\n    \n}', 'Function with rest parameters', 0.7),
        ],
        r'const\s+(\w+)\s*=\s*\(': [
            (') => {\n    \n}', 'Arrow function', 0.9),
            (') => ', 'Inline arrow function', 0.8),
        ],
        r'console\.': [
            ('log()', 'Console log', 0.9),
            ('error()', 'Console error', 0.8),
            ('warn()', 'Console warning', 0.7),
        ],
    }
    
    @staticmethod
    def get_context(code: str, cursor_position: int, context_size: int = 100) -> str:
        """Get code context around cursor position"""
        start = max(0, cursor_position - context_size)
        end = min(len(code), cursor_position + context_size)
        return code[start:cursor_position]
    
    @staticmethod
    def get_current_line(code: str, cursor_position: int) -> str:
        """Get the current line where cursor is positioned"""
        lines = code[:cursor_position].split('\n')
        return lines[-1] if lines else ""
    
    @staticmethod
    def generate_suggestions(
        code: str,
        cursor_position: int,
        language: str = "python"
    ) -> List[Suggestion]:
        """Generate autocomplete suggestions based on code context"""
        start_time = time.time()
        suggestions = []
        
        try:
            # Get context
            context = AutocompleteService.get_context(code, cursor_position)
            current_line = AutocompleteService.get_current_line(code, cursor_position)
            
            # Select patterns based on language
            patterns = (
                AutocompleteService.PYTHON_PATTERNS 
                if language.lower() == "python" 
                else AutocompleteService.JAVASCRIPT_PATTERNS
            )
            
            # Match patterns
            for pattern, pattern_suggestions in patterns.items():
                if re.search(pattern, context, re.MULTILINE):
                    for text, description, confidence in pattern_suggestions:
                        suggestions.append(
                            Suggestion(
                                text=text,
                                description=description,
                                confidence=confidence
                            )
                        )
            
            # Add common suggestions if no pattern matches
            if not suggestions:
                suggestions = AutocompleteService._get_default_suggestions(
                    current_line, 
                    language
                )
            
            # Sort by confidence and limit
            suggestions.sort(key=lambda x: x.confidence, reverse=True)
            suggestions = suggestions[:5]
            
        except Exception as e:
            logger.error(f"Error generating suggestions: {str(e)}")
            suggestions = AutocompleteService._get_fallback_suggestions(language)
        
        processing_time = (time.time() - start_time) * 1000
        logger.info(f"Generated {len(suggestions)} suggestions in {processing_time:.2f}ms")
        
        return suggestions
    
    @staticmethod
    def _get_default_suggestions(current_line: str, language: str) -> List[Suggestion]:
        """Get default suggestions based on current line"""
        suggestions = []
        
        if language.lower() == "python":
            if current_line.strip() == "":
                suggestions = [
                    Suggestion(text="def ", description="Define a function", confidence=0.8),
                    Suggestion(text="class ", description="Define a class", confidence=0.75),
                    Suggestion(text="import ", description="Import a module", confidence=0.7),
                ]
            elif current_line.strip().startswith("#"):
                suggestions = [
                    Suggestion(text=" TODO: ", description="Add TODO comment", confidence=0.7),
                    Suggestion(text=" FIXME: ", description="Add FIXME comment", confidence=0.6),
                ]
        elif language.lower() in ["javascript", "typescript"]:
            if current_line.strip() == "":
                suggestions = [
                    Suggestion(text="const ", description="Declare a constant", confidence=0.8),
                    Suggestion(text="function ", description="Define a function", confidence=0.75),
                    Suggestion(text="import ", description="Import a module", confidence=0.7),
                ]
        
        return suggestions
    
    @staticmethod
    def _get_fallback_suggestions(language: str) -> List[Suggestion]:
        """Get fallback suggestions when errors occur"""
        if language.lower() == "python":
            return [
                Suggestion(
                    text="pass",
                    description="Placeholder statement",
                    confidence=0.5
                )
            ]
        else:
            return [
                Suggestion(
                    text="// ",
                    description="Add comment",
                    confidence=0.5
                )
            ]