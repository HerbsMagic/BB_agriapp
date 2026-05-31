"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Cloud, Droplets, Wind, Sun, CloudRain } from "lucide-react";

interface WeatherData {
  temp: number;
  condition: string;
  humidity: number;
  wind: number;
}

export function WeatherWidget({ city = "Pune" }: { city?: string }) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWeather() {
      try {
        const apiKey = process.env.NEXT_PUBLIC_WEATHER_API_KEY;
        if (!apiKey || apiKey === "your_openweathermap_api_key_here") {
          // Mock data if no API key
          setWeather({ temp: 32, condition: "Sunny", humidity: 45, wind: 12 });
          setLoading(false);
          return;
        }

        const res = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`
        );
        const data = await res.json();
        
        if (data.main) {
          setWeather({
            temp: Math.round(data.main.temp),
            condition: data.weather[0].main,
            humidity: data.main.humidity,
            wind: Math.round(data.wind.speed * 3.6), // m/s to km/h
          });
        }
      } catch (error) {
        console.error("Error fetching weather:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchWeather();
  }, [city]);

  if (loading) {
    return (
      <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white animate-pulse">
        <CardContent className="p-6 h-32"></CardContent>
      </Card>
    );
  }

  const getWeatherIcon = (condition: string) => {
    switch (condition?.toLowerCase()) {
      case "rain": return <CloudRain className="w-12 h-12 text-white" />;
      case "clouds": return <Cloud className="w-12 h-12 text-white" />;
      case "clear":
      default: return <Sun className="w-12 h-12 text-yellow-300 fill-yellow-300" />;
    }
  };

  return (
    <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 overflow-hidden relative">
      <div className="absolute top-0 right-0 p-4 opacity-20">
        {getWeatherIcon(weather?.condition || "Clear")}
      </div>
      <CardContent className="p-6 relative z-10">
        <div className="flex justify-between items-end">
          <div>
            <p className="text-sm font-medium text-blue-100 opacity-80">{city}</p>
            <h2 className="text-4xl font-bold mt-1">{weather?.temp || "--"}°C</h2>
            <p className="text-sm font-medium mt-1">{weather?.condition || "Unknown"}</p>
          </div>
          <div className="flex space-x-4 text-xs font-medium text-blue-100">
            <div className="flex flex-col items-center">
              <Droplets className="w-4 h-4 mb-1" />
              <span>{weather?.humidity || "--"}%</span>
            </div>
            <div className="flex flex-col items-center">
              <Wind className="w-4 h-4 mb-1" />
              <span>{weather?.wind || "--"} km/h</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
