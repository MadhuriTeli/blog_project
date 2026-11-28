class ResourceNotFoundError(Exception):
    """Raised when a requested domain resource does not exist."""


class PermissionDeniedError(Exception):
    """Raised when the actor cannot perform an operation on a resource."""


class ConflictError(Exception):
    """Raised when a create/update operation conflicts with existing data."""


class InvalidInputError(Exception):
    """Raised when a domain operation cannot accept the supplied input."""
