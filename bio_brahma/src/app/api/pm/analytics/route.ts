import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getSession } from "@/lib/auth-session";

export const dynamic = 'force-dynamic';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

/**
 * GET — PM Analytics dashboard data.
 * Returns engagement metrics: total visitors, homepage visitors,
 * daily logins, avg engagement time, onboarded users.
 */
export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "pm") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const pmId = session.userId;
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();

    // ─── 1. Total unique users who visited (landed) ───
    const { data: allVisitors } = await supabaseAdmin
      .from("analytics_events")
      .select("user_id, session_id")
      .eq("event_type", "page_visit")
      .gte("created_at", thirtyDaysAgo);

    const uniqueUserIds = new Set((allVisitors || []).map(v => v.user_id).filter(Boolean));
    const uniqueSessionIds = new Set((allVisitors || []).map(v => v.session_id).filter(Boolean));
    // Total users landed = unique logged-in users + unique anonymous sessions
    const totalUsersLanded = uniqueUserIds.size + (uniqueSessionIds.size - uniqueUserIds.size > 0 ? uniqueSessionIds.size - uniqueUserIds.size : 0);

    // ─── 2. Homepage visitors ───
    const { data: homepageVisits } = await supabaseAdmin
      .from("analytics_events")
      .select("user_id, session_id")
      .eq("event_type", "page_visit")
      .in("page", ["/", "/login", "/signup"])
      .gte("created_at", thirtyDaysAgo);

    const homepageUserIds = new Set((homepageVisits || []).map(v => v.user_id || v.session_id).filter(Boolean));
    const homepageVisitors = homepageUserIds.size;

    // ─── 3. Daily logins (last 7 days) ───
    const { data: loginEvents } = await supabaseAdmin
      .from("analytics_events")
      .select("created_at")
      .eq("event_type", "login")
      .gte("created_at", sevenDaysAgo)
      .order("created_at", { ascending: true });

    // Group by day
    const dailyLogins: { date: string; count: number }[] = [];
    const loginsByDay: Record<string, number> = {};
    
    // Pre-fill last 7 days
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = d.toISOString().split("T")[0];
      loginsByDay[dateStr] = 0;
    }
    
    (loginEvents || []).forEach(ev => {
      const dateStr = new Date(ev.created_at).toISOString().split("T")[0];
      if (loginsByDay[dateStr] !== undefined) {
        loginsByDay[dateStr]++;
      }
    });

    Object.entries(loginsByDay).forEach(([date, count]) => {
      dailyLogins.push({ date, count });
    });

    const totalLoginsLast7Days = dailyLogins.reduce((sum, d) => sum + d.count, 0);

    // ─── 4. Average engagement time ───
    // Match session_start and session_end events by session_id
    const { data: sessionStarts } = await supabaseAdmin
      .from("analytics_events")
      .select("session_id, created_at")
      .eq("event_type", "session_start")
      .gte("created_at", sevenDaysAgo);

    const { data: sessionEnds } = await supabaseAdmin
      .from("analytics_events")
      .select("session_id, created_at")
      .eq("event_type", "session_end")
      .gte("created_at", sevenDaysAgo);

    let avgEngagementMinutes = 0;
    if (sessionStarts && sessionEnds && sessionStarts.length > 0) {
      const startMap: Record<string, string> = {};
      sessionStarts.forEach(s => {
        if (s.session_id) startMap[s.session_id] = s.created_at;
      });

      const durations: number[] = [];
      sessionEnds.forEach(e => {
        if (e.session_id && startMap[e.session_id]) {
          const startTime = new Date(startMap[e.session_id]).getTime();
          const endTime = new Date(e.created_at).getTime();
          const diffMinutes = (endTime - startTime) / (1000 * 60);
          // Filter out unreasonable durations (> 0 and < 120 minutes)
          if (diffMinutes > 0 && diffMinutes < 120) {
            durations.push(diffMinutes);
          }
        }
      });

      if (durations.length > 0) {
        avgEngagementMinutes = Math.round(
          (durations.reduce((a, b) => a + b, 0) / durations.length) * 10
        ) / 10;
      }
    }

    // ─── 5. Onboarded users (farmers + advisors under this PM) ───
    const { count: onboardedFarmers } = await supabaseAdmin
      .from("users")
      .select("*", { count: "exact", head: true })
      .eq("pm_id", pmId)
      .eq("role", "farmer");

    const { count: onboardedAdvisors } = await supabaseAdmin
      .from("users")
      .select("*", { count: "exact", head: true })
      .eq("pm_id", pmId)
      .eq("role", "advisor");

    const totalOnboarded = (onboardedFarmers || 0) + (onboardedAdvisors || 0);

    // ─── 6. Recent activity (last 20 page visits) ───
    const { data: recentActivity } = await supabaseAdmin
      .from("analytics_events")
      .select("event_type, page, created_at, user_id")
      .in("event_type", ["page_visit", "login"])
      .gte("created_at", sevenDaysAgo)
      .order("created_at", { ascending: false })
      .limit(20);

    // Enrich with user names
    const activityUserIds = [...new Set((recentActivity || []).map(a => a.user_id).filter(Boolean))];
    let userNameMap: Record<string, string> = {};
    if (activityUserIds.length > 0) {
      const { data: users } = await supabaseAdmin
        .from("users")
        .select("id, full_name, role")
        .in("id", activityUserIds);
      
      (users || []).forEach(u => {
        userNameMap[u.id] = `${u.full_name} (${u.role})`;
      });
    }

    const enrichedActivity = (recentActivity || []).map(a => ({
      type: a.event_type,
      page: a.page,
      time: a.created_at,
      userName: a.user_id ? (userNameMap[a.user_id] || "Unknown User") : "Anonymous",
    }));

    // ─── 7. Peak usage hour ───
    const hourCounts: Record<number, number> = {};
    (allVisitors || []).forEach(v => {
      const hour = new Date(v.session_id ? v.session_id : Date.now()).getHours?.() || 
                   new Date().getHours();
      // Use created_at from the events for accurate hour tracking
    });

    // Re-fetch with created_at for peak hour calculation
    const { data: allPageVisits } = await supabaseAdmin
      .from("analytics_events")
      .select("created_at")
      .eq("event_type", "page_visit")
      .gte("created_at", sevenDaysAgo);

    const peakHourCounts: Record<number, number> = {};
    (allPageVisits || []).forEach(v => {
      const hour = new Date(v.created_at).getHours();
      peakHourCounts[hour] = (peakHourCounts[hour] || 0) + 1;
    });

    let peakHour = 0;
    let peakHourCount = 0;
    Object.entries(peakHourCounts).forEach(([h, c]) => {
      if (c > peakHourCount) {
        peakHour = parseInt(h);
        peakHourCount = c;
      }
    });

    const formatHour = (h: number) => {
      if (h === 0) return "12 AM";
      if (h === 12) return "12 PM";
      return h > 12 ? `${h - 12} PM` : `${h} AM`;
    };

    return NextResponse.json({
      totalUsersLanded: Math.max(totalUsersLanded, uniqueSessionIds.size),
      homepageVisitors,
      dailyLogins,
      totalLoginsLast7Days,
      avgEngagementMinutes,
      totalOnboarded,
      onboardedFarmers: onboardedFarmers || 0,
      onboardedAdvisors: onboardedAdvisors || 0,
      recentActivity: enrichedActivity,
      peakHour: formatHour(peakHour),
      peakHourCount,
    });
  } catch (error: any) {
    console.error("Error fetching PM analytics:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
