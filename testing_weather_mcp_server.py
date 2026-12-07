import os
import sys
import asyncio
from dotenv import load_dotenv
from langchain.mcp import MCPAdapter

# load_dotenv()
load_dotenv(override=True)

OPENWEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY")

MCP_CONFIG = {
    "mcpServers": {
        "weather": {
            # Uses your active D:\Multi_Agent_Flight_Booking\langgraph_env3 Python executable
            "command": sys.executable,
            "args": [
                r"D:\Multi_Agent_Flight_Booking\custom_weather_mcp_server.py"
            ],
            "env": {
                **os.environ,
                "OPENWEATHER_API_KEY": OPENWEATHER_API_KEY,
            },
        }
    }
}


async def main():
    print("Loading tools...")

    async with MCPAdapter(MCP_CONFIG) as adapter:
        tools = await adapter.list_tools()

    print("Tools loaded!")
    for tool in tools:
        print(tool.name)


if __name__ == "__main__":
    asyncio.run(main())