import asyncio
import logging

from aiogram import Bot, Dispatcher

from core.config import BOT_TOKEN
from bot.handlers.start import router


async def main():

    if not BOT_TOKEN:
        raise ValueError(
            "BOT_TOKEN در فایل .env تنظیم نشده است."
        )

    logging.basicConfig(level=logging.INFO)

    bot = Bot(token=BOT_TOKEN)
    dp = Dispatcher()

    dp.include_router(router)

    try:
        print("CafeConnect Telegram Bot is running...")
        await dp.start_polling(bot)

    finally:
        await bot.session.close()


if __name__ == "__main__":
    asyncio.run(main())