import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getSession } from "@/lib/auth-session";

export const dynamic = 'force-dynamic';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

/**
 * GET — Fetch all visits logged by this advisor.
 * Query param: ?farmer_id=xxx (optional filter)
 */
export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "advisor") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const farmerIdFilter = searchParams.get("farmer_id");

    let query = supabaseAdmin
      .from("advisor_visits")
      .select("*")
      .eq("advisor_id", session.userId)
      .order("visit_date", { ascending: false });

    if (farmerIdFilter) {
      query = query.eq("farmer_id", farmerIdFilter);
    }

    const { data: visits, error } = await query;
    if (error) throw error;

    // Fetch farmer names for display
    const farmerIds = [...new Set((visits || []).map(v => v.farmer_id))];
    let farmerMap: Record<string, string> = {};

    if (farmerIds.length > 0) {
      const { data: farmers } = await supabaseAdmin
        .from("users")
        .select("id, full_name")
        .in("id", farmerIds);

      if (farmers) {
        farmerMap = farmers.reduce((acc: any, f) => {
          acc[f.id] = f.full_name;
          return acc;
        }, {});
      }
    }

    const enrichedVisits = (visits || []).map(v => ({
      ...v,
      farmerName: farmerMap[v.farmer_id] || "Unknown Farmer"
    }));

    return NextResponse.json(enrichedVisits);
  } catch (error: any) {
    console.error("Error fetching advisor visits:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/**
 * POST — Log a new field visit.
 * Body: FormData with fields: farmer_id, plot_id, notes, gps_lat, gps_lon, photo (File)
 */
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "advisor") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const farmerId = formData.get("farmer_id") as string;
    const plotId = formData.get("plot_id") as string | null;
    const notes = formData.get("notes") as string;
    const gpsLat = formData.get("gps_lat") ? parseFloat(formData.get("gps_lat") as string) : null;
    const gpsLon = formData.get("gps_lon") ? parseFloat(formData.get("gps_lon") as string) : null;
    const photoFile = formData.get("photo") as File | null;

    if (!farmerId) {
      return NextResponse.json({ error: "farmer_id is required" }, { status: 400 });
    }

    // Verify the farmer is assigned to this advisor
    const { data: farmer } = await supabaseAdmin
      .from("users")
      .select("advisor_id")
      .eq("id", farmerId)
      .single();

    if (!farmer || farmer.advisor_id !== session.userId) {
      return NextResponse.json({ error: "This farmer is not assigned to you" }, { status: 403 });
    }

    // Upload photo if provided
    let photoUrl = null;
    if (photoFile && photoFile.size > 0) {
      const ext = photoFile.name.split('.').pop();
      const fileName = `${session.userId}/visit_${Date.now()}.${ext}`;
      const { data: uploadData, error: uploadErr } = await supabaseAdmin.storage
        .from("farmer-inputs")
        .upload(fileName, photoFile);
      if (uploadErr) throw uploadErr;
      photoUrl = supabaseAdmin.storage.from("farmer-inputs").getPublicUrl(uploadData.path).data.publicUrl;
    }

    const { data: visit, error: insertErr } = await supabaseAdmin
      .from("advisor_visits")
      .insert({
        advisor_id: session.userId,
        farmer_id: farmerId,
        plot_id: plotId || null,
        notes: notes || null,
        gps_lat: gpsLat,
        gps_lon: gpsLon,
        photo_url: photoUrl,
        visit_date: new Date().toISOString()
      })
      .select()
      .single();

    if (insertErr) throw insertErr;

    return NextResponse.json({ success: true, visit });
  } catch (error: any) {
    console.error("Error logging visit:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
