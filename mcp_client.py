# To use mcp in mcp_client MCP package needs to be installed - pip install langchain-mcp-adapter - this is outdated 
# recent command is pip install "langchain[mcp]"

import os
import sys
import asyncio

from dotenv import load_dotenv
from langchain.mcp import MCPAdapter
from langchain_groq import ChatGroq

# load_dotenv()
load_dotenv(override=True)
TAVILY_API_KEY = os.getenv("TAVILY_API_KEY")
AVIATION_STACK_API_KEY = os.getenv("AVIATIONSTACK_API_KEY")
OPENWEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY")

MCP_CONFIG = {
    "mcpServers": {
        #remote MCP Server
        "tavily": {
            "url": f"https://mcp.tavily.com/mcp/?tavilyApiKey={TAVILY_API_KEY}"
            # Alternative header-based auth supported by Tavily MCP:
            # "url": "https://mcp.tavily.com/mcp/",
            # "headers": {"Authorization": f"Bearer {TAVILY_API_KEY}"},
        },
        #local MCP Server
        "aviationstack": {
            # Local cloned repo on D: drive:
            "command": r"D:\Multi_Agent_Flight_Booking\aviationstack-mcp\.venv\Scripts\python.exe",
            "args": [
                "-m",
                "aviationstack_mcp",
                "mcp",
                "run",
            ],
            "env": {
                **os.environ,
                "AVIATION_STACK_API_KEY": AVIATION_STACK_API_KEY,
            },
            # Alternative zero-setup config recommended by aviationstack-mcp docs:
            # "command": "uvx",
            # "args": ["aviationstack-mcp"],
            # "env": {**os.environ, "AVIATION_STACK_API_KEY": AVIATION_STACK_API_KEY or ""},
        },
        #custom MCP server
        "weather": {
            "command": sys.executable,
            "args": [
                r"D:\Multi_Agent_Flight_Booking\custom_weather_mcp_server.py"
            ],
            "env": {
                **os.environ,
                "OPENWEATHER_API_KEY": OPENWEATHER_API_KEY,
            },
        },
    }
}


# testing and Learning

# 1) Basic tools discovery:
# async def main():
#     async with MCPAdapter(MCP_CONFIG) as adapter:
#         tools = await adapter.list_tools()
#
#     print("\nAvailable MCP Tools:\n")
#     for tool in tools:
#         print(tool.name)


# 2) Direct single-tool test (note auto-prefix '{server}_{tool}' in multi-server config):
# async def main():
#     async with MCPAdapter(MCP_CONFIG) as adapter:
#         tools = await adapter.list_tools()
#
#     search_tool = next(
#         tool
#         for tool in tools
#         if tool.name in ("tavily_tavily_search", "tavily_search")
#     )
#
#     result = await search_tool.ainvoke(
#         {
#             "query": "Best hotels in Delhi"
#         }
#     )
#
#     print(result)
#
# if __name__ == "__main__":
#     asyncio.run(main())


# 3) Single-tool lazy initializer:
# search_tool = None
#
# async def initialize_mcp():
#     global search_tool
#     if search_tool is not None:
#         return
#
#     async with MCPAdapter(MCP_CONFIG) as adapter:
#         tools = await adapter.list_tools()
#
#     print("\nAvailable MCP Tools:")
#     for tool in tools:
#         print(tool.name)
#
#     search_tool = next(
#         tool
#         for tool in tools
#         if tool.name in ("tavily_tavily_search", "tavily_search")
#     )



# Active Tool Registry & Initialization


_all_tools: dict = {}
search_tool = None
aviation_tools: dict = {}


def _find_tool(name: str):
    """Finds a tool by exact name or '{server}_{tool}' auto-prefix."""
    if name in _all_tools:
        return _all_tools[name]
    for full_name, tool in _all_tools.items():
        if full_name.endswith(f"_{name}"):
            return tool
    return None


async def initialize_mcp():
    global _all_tools
    global search_tool
    global aviation_tools

    if _all_tools and search_tool is not None:
        return

    async with MCPAdapter(MCP_CONFIG) as adapter:
        tools = await adapter.list_tools()

    _all_tools = {tool.name: tool for tool in tools}

    print("\nAvailable MCP Tools:\n")
    for tool in tools:
        print(tool.name)

    search_tool = _find_tool("tavily_search")

    aviation_tools = {
        tool.name: tool
        for tool in tools
        if tool.name.startswith("aviationstack_")
    }


async def tavily_mcp_search(query: str):
    await initialize_mcp()
    if not search_tool:
        raise RuntimeError("Tavily search tool unavailable")
    result = await search_tool.ainvoke(
        {
            "query": query
        }
    )
    return result


async def aviation_mcp_call(
    tool_name: str,
    tool_args: dict | None = None
):
    await initialize_mcp()

    tool = _find_tool(tool_name)
    if not tool:
        raise ValueError(
            f"Tool '{tool_name}' not found. Available: {list(_all_tools.keys())}"
        )

    result = await tool.ainvoke(
        tool_args or {}
    )

    return result


async def get_airports():
    await initialize_mcp()

    tool = _find_tool("list_airports")

    if not tool:
        return "Airport tool unavailable"

    result = await tool.ainvoke({})

    return result


async def get_airlines():
    await initialize_mcp()

    tool = _find_tool("list_airlines")

    if not tool:
        return "Airline tool unavailable"

    result = await tool.ainvoke({})

    return result


weather_tool = None
forecast_tool = None


async def initialize_weather_tools():
    global weather_tool, forecast_tool

    if weather_tool is not None and forecast_tool is not None:
        return

    await initialize_mcp()

    weather_tool = _find_tool("get_current_weather")
    forecast_tool = _find_tool("get_forecast")


async def weather_mcp_search(city: str):
    await initialize_weather_tools()
    if not weather_tool:
        return "Weather tool unavailable"

    return await weather_tool.ainvoke(
        {
            "city": city
        }
    )


async def forecast_mcp_search(city: str):
    await initialize_weather_tools()
    if not forecast_tool:
        return "Forecast tool unavailable"

    return await forecast_tool.ainvoke(
        {
            "city": city
        }
    )



# LLM & Destination Extractor


# Groq self-serve production model (replaces deprecated llama-3.3-70b-versatile)
llm = ChatGroq(
    model="openai/gpt-oss-120b"
)


async def extract_destination(query: str) -> str:
    prompt = f"""
    Extract only the destination city or country.

    Query:
    {query}

    Return only destination name.
    """

    response = await llm.ainvoke(prompt)

    return response.content.strip()


async def main():
    await initialize_mcp()
    destination = await extract_destination("Check flights and weather in Tokyo next week")
    print("\nExtracted Destination:", destination)


if __name__ == "__main__":
    asyncio.run(main())