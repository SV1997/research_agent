from prisma.fields import Json

from app.db import db, is_db_enabled


class ResearchStorage:
    json_fields = {
        "queries",
        "sources",
        "plagiarismReport",
        "refinedReport",
    }

    async def create_run(
        self,
        editor_name: str,
        topic: str,
        target_similarity: float | None,
        max_rounds: int | None,
    ) -> str | None:
        if not is_db_enabled() or not db.is_connected():
            return None

        run = await db.researchrun.create(
            data={
                "editorName": editor_name,
                "topic": topic,
                "targetSimilarity": target_similarity,
                "maxRounds": max_rounds,
            }
        )
        return run.id

    async def update_run(self, run_id: str | None, **data) -> None:
        if not run_id or not is_db_enabled() or not db.is_connected():
            return

        update_data = {
            key: Json(value) if key in self.json_fields else value
            for key, value in data.items()
            if value is not None
        }

        await db.researchrun.update(
            where={"id": run_id},
            data=update_data,
        )
