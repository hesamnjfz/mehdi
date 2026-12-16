
import asyncio

from database.db import init_db, engine


async def main():
    print("Connecting to database...")

    await init_db()

    print("Database initialized successfully!")
    print("Tables are ready:")
    print("- users")
    print("- cafes")

    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
