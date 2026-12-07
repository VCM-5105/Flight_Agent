# pip install fastmcp httpx python-dotenv

import os
import httpx
from dotenv import load_dotenv
from fastmcp import FastMCP

load_dotenv(override=True)

mcp = FastMCP("Weather Server")

OPENWEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY")
BASE_URL = "https://api.openweathermap.org/data/2.5"


@mcp.tool
async def get_current_weather(city: str) -> dict:
    """Get the current weather conditions and temperature in Celsius for a city."""
    if not OPENWEATHER_API_KEY:
        return {"error": "OPENWEATHER_API_KEY is missing from environment variables."}

    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.get(
            f"{BASE_URL}/weather",
            params={
                "q": city,
                "appid": OPENWEATHER_API_KEY,
                "units": "metric",
            },
        )

    data = response.json()
    if response.status_code != 200:
        return data

    return {
        "city": data["name"],
        "temperature_c": data["main"]["temp"],
        "feels_like_c": data["main"]["feels_like"],
        "humidity": data["main"]["humidity"],
        "condition": data["weather"][0]["description"],
        "wind_speed": data["wind"]["speed"],
    }


@mcp.tool
async def get_forecast(city: str) -> dict:
    """Get the upcoming short-term weather forecast in Celsius for a city."""
    if not OPENWEATHER_API_KEY:
        return {"error": "OPENWEATHER_API_KEY is missing from environment variables."}

    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.get(
            f"{BASE_URL}/forecast",
            params={
                "q": city,
                "appid": OPENWEATHER_API_KEY,
                "units": "metric",
            },
        )

    data = response.json()
    if response.status_code != 200:
        return data

    forecast = [
        {
            "datetime": item["dt_txt"],
            "temperature": item["main"]["temp"],
            "weather": item["weather"][0]["description"],
        }
        for item in data.get("list", [])[:5]
    ]

    return {
        "city": city,
        "forecast": forecast,
    }


if __name__ == "__main__":
    mcp.run()