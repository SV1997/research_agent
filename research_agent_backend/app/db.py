from prisma import Prisma

from app.config import get_settings


db = Prisma()


def is_db_enabled() -> bool:
    return bool(get_settings().database_url)


async def connect_db() -> None:
    if not is_db_enabled():
        return

    if not db.is_connected():
        await db.connect()


async def disconnect_db() -> None:
    if db.is_connected():
        await db.disconnect()
