# To use mcp in mcp_client MCP package needs to be installed - pip install langchain-mcp-adapter - this is outdated 
# recent command is pip install "langchain[mcp]"

import os
import asyncio

from dotenv import load_dotenv
from langchain.mcp import MCPAdapter

load_dotenv(override=True)
TAVILY_API_KEY = os.getenv("TAVILY_API_KEY")
AVIATION_STACK_API_KEY = os.getenv("AVIATIONSTACK_API_KEY")

OPENWEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY")

client = MCPAdapter(
    {
        "tavily": {
            "transport": "streamable-http",
            "url": f"https://mcp.tavily.com/mcp/?tavilyApiKey={TAVILY_API_KEY}"
        },
        "aviationstack": {
            "transport": "stdio",
            "command": r"E:\multi_agent_system_demo\multi_agent_system_v2\aviationstack-mcp\.venv\Scripts\python.exe",
            "args": [
                "-m",
                "aviationstack_mcp",
                "mcp",
                "run"
            ],
            "env": {
                **os.environ,
                "AVIATION_STACK_API_KEY": AVIATION_STACK_API_KEY
            }
        },
        "weather": {
            "transport": "stdio",
            "command": r"E:\multi_agent_system_demo\langgraph_env3\Scripts\python.exe",
            "args": [
                r"E:\Multi_agent_system_with_MCP\custom_weather_mcp_server.py"
            ],
            "env": {
                **os.environ,
                "OPENWEATHER_API_KEY": OPENWEATHER_API_KEY
            }
        }
    }
)


#tool discovery

async def main():

    tools = await client.list_tools()

    print("\nAvailable MCP Tools:\n")

    for tool in tools:
        print(tool.name)


if __name__ == "__main__":
    asyncio.run(main())