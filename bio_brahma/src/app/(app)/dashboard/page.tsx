import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sprout, AlertCircle, Calendar, Plus } from "lucide-react";
import { WeatherWidget } from "@/components/dashboard/weather-widget";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("users")
    .select("*")
    .eq("id", user?.id)
    .single();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Welcome, {profile?.full_name || "Farmer"}
          </h1>
          <p className="text-sm text-slate-500">
            Here&apos;s an overview of your sugarcane plots today.
          </p>
        </div>
      </div>

      <WeatherWidget city={profile?.region || "Pune"} />

      <h2 className="text-lg font-semibold text-slate-900 mt-8 mb-4">Your Plots</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-md flex items-center justify-between">
              Plot 1 - North Field
              <span className="text-xs font-normal px-2 py-1 bg-green-100 text-green-700 rounded-full">Healthy (95%)</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-500 mb-4">2.5 Acres • Co 86032</p>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-600">Next Task: Irrigation</span>
              <span className="font-medium text-slate-900">Tomorrow</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-yellow-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-md flex items-center justify-between">
              Plot 2 - River Side
              <span className="text-xs font-normal px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full">Attention (72%)</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-500 mb-4">1.2 Acres • CoM 0265</p>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-600">Next Task: Fertilization</span>
              <span className="font-medium text-red-600">Overdue</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="pt-4">
        <Link href="/queries/new">
          <Button className="w-full py-6 text-lg shadow-md" size="lg">
            <Plus className="w-5 h-5 mr-2" />
            Ask Advisor a Question
          </Button>
        </Link>
      </div>
    </div>
  );
}
