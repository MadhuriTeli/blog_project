from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import PermissionDeniedError, ResourceNotFoundError
from app.models.entities import Post
from app.repositories.posts import PostRepository
from app.schemas.api import PostCreate, PostUpdate


class PostService:
    """Post use-cases and ownership rules, independent of HTTP routing."""

    def __init__(self, session: AsyncSession) -> None:
        self.repository = PostRepository(session)

    async def list_posts(self, *, skip: int, limit: int):
        return await self.repository.list(skip=skip, limit=limit)

    async def get_post(self, post_id: int) -> Post:
        post = await self.repository.get(post_id)
        if post is None:
            raise ResourceNotFoundError("Post not found")
        return post

    async def create_post(self, data: PostCreate, user_id: int) -> Post:
        return await self.repository.add(
            Post(title=data.title, content=data.content, user_id=user_id)
        )

    async def update_post(self, post_id: int, data: PostCreate | PostUpdate, user_id: int) -> Post:
        post = await self.repository.get(post_id, with_author=False)
        if post is None:
            raise ResourceNotFoundError("Post not found")
        if post.user_id != user_id:
            raise PermissionDeniedError("Not authorized to update this post")
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(post, field, value)
        return await self.repository.save(post)

    async def delete_post(self, post_id: int, user_id: int) -> None:
        post = await self.repository.get(post_id, with_author=False)
        if post is None:
            raise ResourceNotFoundError("Post not found")
        if post.user_id != user_id:
            raise PermissionDeniedError("Not authorized to delete this post")
        await self.repository.delete(post)
