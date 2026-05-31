import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");
  const city = searchParams.get("city");

  if (!lat && !lon && !city) {
    return NextResponse.json({ error: "Location missing" }, { status: 400 });
  }

  const apiKey = process.env.NEXT_PUBLIC_WEATHER_API_KEY; 
  if (!apiKey) {
    return NextResponse.json({ error: "Weather API key not configured" }, { status: 500 });
  }

  // 1. Fetch Current Weather
  let currentUrl = `https://api.openweathermap.org/data/2.5/weather?appid=${apiKey}&units=metric`;
  if (lat && lon) currentUrl += `&lat=${lat}&lon=${lon}`;
  else currentUrl += `&q=${encodeURIComponent(city || "")}`;

  // 2. Fetch 5-Day Forecast
  let forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?appid=${apiKey}&units=metric`;
  if (lat && lon) forecastUrl += `&lat=${lat}&lon=${lon}`;
  else forecastUrl += `&q=${encodeURIComponent(city || "")}`;

  try {
    const [currentRes, forecastRes] = await Promise.all([
      fetch(currentUrl),
      fetch(forecastUrl)
    ]);

    const currentData = await currentRes.json();
    const forecastData = await forecastRes.json();

    if (!currentRes.ok) throw new Error(currentData.message || "Current fetch failed");
    if (!forecastRes.ok) throw new Error(forecastData.message || "Forecast fetch failed");

    // Find the first occurrence of rain in the forecast
    const rainBlock = forecastData.list.find((item: any) => item.weather[0].main === 'Rain');
    let rainInHours = null;
    if (rainBlock) {
        const now = Math.floor(Date.now() / 1000);
        rainInHours = Math.round((rainBlock.dt - now) / 3600);
    }

    // Process Forecast to get daily summary
    const dailyForecast: any[] = [];
    const seenDays = new Set();
    forecastData.list.forEach((item: any) => {
        const date = new Date(item.dt * 1000).toLocaleDateString("en-US", { weekday: 'short' });
        if (!seenDays.has(date) && dailyForecast.length < 5) {
            seenDays.add(date);
            dailyForecast.push({
                day: date,
                temp: Math.round(item.main.temp),
                condition: item.weather[0].main,
                icon: item.weather[0].icon
            });
        }
    });

    return NextResponse.json({
        current: {
            temp: Math.round(currentData.main.temp),
            feels_like: Math.round(currentData.main.feels_like),
            condition: currentData.weather[0].main,
            description: currentData.weather[0].description,
            humidity: currentData.main.humidity,
            wind: currentData.wind.speed,
            city: currentData.name,
            icon: currentData.weather[0].icon
        },
        forecast: dailyForecast,
        rainInHours: rainInHours
    });
  } catch (error: any) {
    console.error("Weather API error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
