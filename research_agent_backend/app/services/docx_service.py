import os
import re
from datetime import datetime
from docx import Document
from app.config import get_settings


class DocxService:
    def __init__(self):
        self.settings = get_settings()
        os.makedirs(self.settings.output_dir, exist_ok=True)

    def safe_name(self, topic: str) -> str:
        name = re.sub(r"[^a-zA-Z0-9-_ ]", "", topic).strip().replace(" ", "_")
        return name[:70] or "research_report"

    def create(self, topic: str, content: str, sources: list[dict]) -> str:
        doc = Document()
        doc.add_heading(topic, level=1)
        doc.add_paragraph(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M')}")

        for line in content.splitlines():
            text = line.strip()
            if not text:
                continue
            if text.startswith("# "):
                doc.add_heading(text[2:].strip(), level=1)
            elif text.startswith("## "):
                doc.add_heading(text[3:].strip(), level=2)
            elif text.startswith("### "):
                doc.add_heading(text[4:].strip(), level=3)
            else:
                doc.add_paragraph(text)

        if sources:
            doc.add_heading("Sources", level=2)
            for i, source in enumerate(sources, 1):
                title = source.get("title") or "Untitled source"
                url = source.get("url") or ""
                doc.add_paragraph(f"[{i}] {title} - {url}")

        filename = f"{self.safe_name(topic)}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.docx"
        path = os.path.join(self.settings.output_dir, filename)
        doc.save(path)
        return path
