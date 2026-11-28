from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.entities import Post


class PostRepository:
    """Persistence operations for posts; contains no HTTP concerns."""

    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def list(self, *, skip: int, limit: int) -> tuple[list[Post], int]:
        count = await self.session.scalar(select(func.count()).select_from(Post))
        result = await self.session.scalars(
            select(Post)
            .options(selectinload(Post.author))
            .order_by(Post.date_posted.desc())
            .offset(skip)
            .limit(limit)
        )
        return list(result.all()), int(count or 0)

    async def get(self, post_id: int, *, with_author: bool = True) -> Post | None:
        statement = select(Post).where(Post.id == post_id)
        if with_author:
            statement = statement.options(selectinload(Post.author))
        return await self.session.scalar(statement)

    async def add(self, post: Post) -> Post:
        self.session.add(post)
        await self.session.commit()
        await self.session.refresh(post, attribute_names=["author"])
        return post

    async def save(self, post: Post) -> Post:
        await self.session.commit()
        await self.session.refresh(post, attribute_names=["author"])
        return post

    async def delete(self, post: Post) -> None:
        await self.session.delete(post)
        await self.session.commit()
