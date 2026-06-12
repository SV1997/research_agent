from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from app.config import get_settings


class LLMService:
    def __init__(self):
        settings = get_settings()
        self.llm = ChatGroq(
            api_key=settings.groq_api_key,
            model=settings.groq_model,
            temperature=0.35,
            max_tokens=settings.groq_max_output_tokens,
        )

    async def ainvoke(self, system_prompt: str, user_prompt: str) -> str:
        prompt = ChatPromptTemplate.from_messages([
            ("system", system_prompt),
            ("human", user_prompt),
        ])
        chain = prompt | self.llm
        response = await chain.ainvoke({})
        return response.content
