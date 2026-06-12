import json
from typing import Any


def sse_event(event: str, data: dict[str, Any]) -> str:
    """Format one Server-Sent Event chunk for the existing React hook."""
    return f"event: {event}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n"
