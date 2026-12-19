from abc import ABC, abstractmethod
from collections.abc import AsyncIterator


class AIProvider(ABC):

    @abstractmethod
    async def stream(self, messages: list[dict[str, str]]) -> AsyncIterator[str]:
        pass
