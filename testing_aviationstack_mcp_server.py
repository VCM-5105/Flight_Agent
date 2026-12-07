import os
import asyncio
from dotenv import load_dotenv
from langchain.mcp import MCPAdapter

load_dotenv(override=True)

AVIATION_STACK_API_KEY = os.getenv("AVIATIONSTACK_API_KEY")

MCP_CONFIG = {
    "mcpServers": {
        "aviationstack": {
            # Local cloned repo on your D: drive:
            "command": r"D:\Multi_Agent_Flight_Booking\aviationstack-mcp\.venv\Scripts\python.exe",
            "args": [
                "-m",
                "aviationstack_mcp",
                "mcp",
                "run",
            ],
            "env": {
                **os.environ,
                "AVIATION_STACK_API_KEY": AVIATION_STACK_API_KEY or "",
            },
            # Alternative zero-setup config recommended by aviationstack-mcp docs:
            # "command": "uvx",
            # "args": ["aviationstack-mcp"],
            # "env": {**os.environ, "AVIATION_STACK_API_KEY": AVIATION_STACK_API_KEY or ""},
        }
    }
}


async def main():
    async with MCPAdapter(MCP_CONFIG) as adapter:
        tools = await adapter.list_tools()

    print("\nAvailable Tools:\n")
    for tool in tools:
        print(tool.name)


if __name__ == "__main__":
    asyncio.run(main())