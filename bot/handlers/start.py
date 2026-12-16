
from aiogram import Router
from aiogram.filters import CommandStart
from aiogram.types import (
    Message,
    CallbackQuery,
    InlineKeyboardMarkup,
    InlineKeyboardButton
)
from sqlalchemy import select

from database.db import AsyncSessionLocal
from database.models import User

router = Router()

GROUP_ID = "@oneium12"
GROUP_LINK = "https://t.me/oneium12"


def get_keyboard():
    return InlineKeyboardMarkup(
        inline_keyboard=[
            [
                InlineKeyboardButton(
                    text="☕ عضویت در گروه",
                    url=GROUP_LINK
                )
            ],
            [
                InlineKeyboardButton(
                    text="✅ بررسی عضویت",
                    callback_data="check_membership"
                )
            ]
        ]
    )


@router.message(CommandStart())
async def start_handler(message: Message):

    telegram_user = message.from_user

    async with AsyncSessionLocal() as db:

        result = await db.execute(
            select(User).where(
                User.telegram_id == telegram_user.id
            )
        )

        user = result.scalar_one_or_none()

        if user is None:
            user = User(
                telegram_id=telegram_user.id,
                full_name=telegram_user.full_name,
                username=telegram_user.username
            )

            db.add(user)
            await db.commit()

            welcome_text = (
                f"سلام {telegram_user.first_name} عزیز! ☕\n"
                "به CafeConnect خوش آمدی.\n"
                "ثبت‌نامت با موفقیت انجام شد."
            )

        else:
            welcome_text = (
                f"سلام دوباره {telegram_user.first_name}! ☕\n"
                "قبلاً در CafeConnect ثبت‌نام کرده‌ای."
            )

    await message.answer(
        welcome_text + "\n\n"
        "برای عضویت در گروه ابتدا روی دکمه اول بزن "
        "و سپس عضویتت را بررسی کن.",
        reply_markup=get_keyboard()
    )


@router.callback_query(lambda c: c.data == "check_membership")
async def check_membership(callback: CallbackQuery):

    try:
        member = await callback.bot.get_chat_member(
            chat_id=GROUP_ID,
            user_id=callback.from_user.id
        )

        if member.status in ("creator", "administrator", "member"):
            is_member = True

        elif member.status == "restricted":
            is_member = member.is_member

        else:
            is_member = False

        if is_member:
            await callback.answer("عضویت تأیید شد!", show_alert=True)

            await callback.message.answer(
                "🎉 عضویت شما در گروه CafeConnect تأیید شد!\n"
                "خوش آمدی ☕"
            )

        else:
            await callback.answer(
                "هنوز عضو گروه نشده‌ای. ابتدا عضو شو و دوباره بررسی کن.",
                show_alert=True
            )

    except Exception as error:
        print("Membership check error:", error)

        await callback.answer(
            "بررسی عضویت انجام نشد. لطفاً دوباره تلاش کن.",
            show_alert=True
        )
