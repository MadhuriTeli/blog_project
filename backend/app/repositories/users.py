from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.entities import PasswordResetToken, Post, User


class UserRepository:
    """Persistence operations for users and user-owned records."""

    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def rollback(self) -> None:
        await self.session.rollback()

    async def add(self, user: User) -> User:
        self.session.add(user)
        await self.session.commit()
        await self.session.refresh(user)
        return user

    async def add_reset_token(self, token: PasswordResetToken) -> None:
        self.session.add(token)
        await self.session.commit()

    async def delete_reset_token(self, token: PasswordResetToken) -> None:
        await self.session.delete(token)
        await self.session.commit()

    async def get_by_email(self, email: str) -> User | None:
        return await self.session.scalar(
            select(User).where(func.lower(User.email) == email.lower())
        )

    async def get_by_username(self, username: str, *, exclude_id: int | None = None) -> User | None:
        statement = select(User).where(func.lower(User.username) == username.lower())
        if exclude_id is not None:
            statement = statement.where(User.id != exclude_id)
        return await self.session.scalar(statement)

    async def get_by_id(self, user_id: int) -> User | None:
        return await self.session.scalar(select(User).where(User.id == user_id))

    async def get_reset_token(self, token_hash: str) -> PasswordResetToken | None:
        return await self.session.scalar(
            select(PasswordResetToken).where(PasswordResetToken.token_hash == token_hash)
        )

    async def delete_reset_tokens(self, user_id: int) -> None:
        await self.session.execute(
            delete(PasswordResetToken).where(PasswordResetToken.user_id == user_id)
        )

    async def list_posts(self, user_id: int, *, skip: int, limit: int) -> tuple[list[Post], int]:
        total = await self.session.scalar(
            select(func.count()).select_from(Post).where(Post.user_id == user_id)
        )
        posts = await self.session.scalars(
            select(Post)
            .options(selectinload(Post.author))
            .where(Post.user_id == user_id)
            .order_by(Post.date_posted.desc())
            .offset(skip)
            .limit(limit)
        )
        return list(posts.all()), int(total or 0)

    async def save(self, user: User) -> User:
        await self.session.commit()
        await self.session.refresh(user)
        return user

    async def delete(self, user: User) -> None:
        await self.session.delete(user)
        await self.session.commit()
