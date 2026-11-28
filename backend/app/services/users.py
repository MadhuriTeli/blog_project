from datetime import UTC, datetime, timedelta

from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.exceptions import (
    ConflictError,
    InvalidInputError,
    PermissionDeniedError,
    ResourceNotFoundError,
)
from app.core.security import (
    generate_reset_token,
    hash_password,
    hash_reset_token,
    verify_password,
)
from app.models.entities import PasswordResetToken, Post, User
from app.repositories.users import UserRepository
from app.schemas.api import UserCreate, UserUpdate


class UserService:
    """User account use-cases independent of FastAPI request/response objects."""

    def __init__(self, session: AsyncSession) -> None:
        self.repository = UserRepository(session)

    async def register(self, data: UserCreate) -> User:
        if await self.repository.get_by_username(data.username):
            raise ConflictError("Username already exists")
        if await self.repository.get_by_email(data.email):
            raise ConflictError("Email already registered")
        user = User(
            username=data.username,
            email=data.email.lower(),
            password_hash=hash_password(data.password),
        )
        try:
            return await self.repository.add(user)
        except IntegrityError as exc:
            await self.repository.rollback()
            raise ConflictError("Username or email already registered") from exc

    async def authenticate(self, email: str, password: str) -> User | None:
        user = await self.repository.get_by_email(email)
        if user is None or not verify_password(password, user.password_hash):
            return None
        return user

    async def request_password_reset(self, email: str) -> tuple[User, str] | None:
        user = await self.repository.get_by_email(email)
        if user is None:
            return None
        await self.repository.delete_reset_tokens(user.id)
        token = generate_reset_token()
        await self.repository.add_reset_token(
            PasswordResetToken(
                user_id=user.id,
                token_hash=hash_reset_token(token),
                expires_at=datetime.now(UTC)
                + timedelta(minutes=settings.reset_token_expire_minutes),
            )
        )
        return user, token

    async def reset_password(self, token: str, new_password: str) -> None:
        reset_token = await self.repository.get_reset_token(hash_reset_token(token))
        if reset_token is None:
            raise InvalidInputError("Invalid or expired reset token")
        if reset_token.expires_at < datetime.now(UTC):
            await self.repository.delete_reset_token(reset_token)
            raise InvalidInputError("Invalid or expired reset token")
        user = await self.repository.get_by_id(reset_token.user_id)
        if user is None:
            raise InvalidInputError("Invalid or expired reset token")
        user.password_hash = hash_password(new_password)
        await self.repository.delete_reset_tokens(user.id)
        await self.repository.save(user)

    async def change_password(self, user: User, current_password: str, new_password: str) -> None:
        if not verify_password(current_password, user.password_hash):
            raise InvalidInputError("Current password is incorrect")
        user.password_hash = hash_password(new_password)
        await self.repository.delete_reset_tokens(user.id)
        await self.repository.save(user)

    async def get_user(self, user_id: int) -> User:
        user = await self.repository.get_by_id(user_id)
        if user is None:
            raise ResourceNotFoundError("User not found")
        return user

    async def get_user_posts(
        self, user_id: int, *, skip: int, limit: int
    ) -> tuple[list[Post], int]:
        await self.get_user(user_id)
        return await self.repository.list_posts(user_id, skip=skip, limit=limit)

    async def update_user(self, user_id: int, actor_id: int, data: UserUpdate) -> User:
        if user_id != actor_id:
            raise PermissionDeniedError("Not authorized to update this user")
        user = await self.get_user(user_id)
        if data.username and data.username.lower() != user.username.lower():
            if await self.repository.get_by_username(data.username, exclude_id=user_id):
                raise ConflictError("Username already exists")
        if data.email and data.email.lower() != user.email.lower():
            existing = await self.repository.get_by_email(data.email)
            if existing and existing.id != user_id:
                raise ConflictError("Email already registered")
        if data.username is not None:
            user.username = data.username
        if data.email is not None:
            user.email = data.email.lower()
        try:
            return await self.repository.save(user)
        except IntegrityError as exc:
            await self.repository.rollback()
            raise ConflictError("Username or email already registered") from exc

    async def delete_user(self, user_id: int, actor_id: int) -> str | None:
        if user_id != actor_id:
            raise PermissionDeniedError("Not authorized to delete this user")
        user = await self.get_user(user_id)
        old_image = user.image_file
        await self.repository.delete(user)
        return old_image

    async def update_profile_image(self, user: User, filename: str) -> str | None:
        old_image = user.image_file
        user.image_file = filename
        await self.repository.save(user)
        return old_image

    async def clear_profile_image(self, user: User) -> str:
        if user.image_file is None:
            raise InvalidInputError("No profile picture to delete")
        old_image = user.image_file
        user.image_file = None
        await self.repository.save(user)
        return old_image
