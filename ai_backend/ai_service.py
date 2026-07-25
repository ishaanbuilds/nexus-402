import asyncio

async def summarize_text(text: str) -> str:
    """
    Mock AI Summarizer function.
    In a real application, this would call OpenAI, Anthropic, or a local LLM.
    """
    # Simulate network/processing delay for the AI model
    await asyncio.sleep(1) 
    
    if len(text) < 50:
        return f"Summary: {text}"
        
    return f"Summary: {text[:50]}... (Text truncated by AI)"
