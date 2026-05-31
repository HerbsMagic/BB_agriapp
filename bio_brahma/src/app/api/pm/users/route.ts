import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getSession } from "@/lib/auth-session";

export const dynamic = 'force-dynamic';

// Initialize Supabase Admin client
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "pm") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const unassigned = searchParams.get("unassigned") === "true";

    let query = supabaseAdmin.from("users").select("*");

    if (unassigned) {
      // Fetch farmers who haven't been claimed by any PM
      query = query.eq("role", "farmer").is("pm_id", null);
    } else {
      // Fetch users linked to THIS PM
      query = query.eq("pm_id", session.userId);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Error fetching users:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}


export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "pm") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // DIAGNOSTIC: Check if the PM actually exists in the users table
    const { data: pmRecord, error: pmError } = await supabaseAdmin
      .from("users")
      .select("id")
      .eq("id", session.userId)
      .single();

    if (pmError || !pmRecord) {
      console.error("PM Verification Failed:", { sessionUserId: session.userId, error: pmError });
      return NextResponse.json({ 
        error: `Session Error: Your PM profile (ID: ${session.userId}) was not found in the users table. Please register again at /pm-signup.` 
      }, { status: 400 });
    }

    const { full_name, user_json_url, role } = await request.json();

    if (!full_name || !user_json_url || !role) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // 1. Fetch verified phone details from phone.email
    const phoneEmailResponse = await fetch(user_json_url);
    if (!phoneEmailResponse.ok) {
      return NextResponse.json({ error: "Failed to verify phone number" }, { status: 400 });
    }

    const phoneEmailData = await phoneEmailResponse.json();
    const phoneNumber = phoneEmailData.user_phone_number;
    const countryCode = phoneEmailData.user_country_code;

    if (!phoneNumber) {
      return NextResponse.json({ error: "No phone number returned" }, { status: 400 });
    }

    // Format E.164 phone
    const cleanPhoneString = phoneNumber.toString().replace(/\+/g, "").replace(/\s/g, "");
    const cleanCountryCode = countryCode.toString().replace(/\+/g, "");
    const basePhone = cleanPhoneString.startsWith(cleanCountryCode) 
      ? `+${cleanPhoneString}` 
      : `+${cleanCountryCode}${cleanPhoneString}`;

    const fullPhone = basePhone;

    // Map display roles to DB roles
    const roleMap: Record<string, string> = {
      "Farmer": "farmer",
      "Advisor": "advisor",
      "Project Manager": "pm"
    };

    const dbRole = roleMap[role] || role.toLowerCase();

    console.log("Creating user for PM:", session.userId);
    console.log("New User Details:", { full_name, fullPhone, dbRole });

    // Check if user already exists
    const { data: existingUser } = await supabaseAdmin
      .from("users")
      .select("id")
      .eq("phone_number", fullPhone)
      .maybeSingle();

    if (existingUser) {
      return NextResponse.json({ error: "This phone number is already registered." }, { status: 400 });
    }

    const { data: newUser, error: dbError } = await supabaseAdmin
      .from("users")
      .insert({
        id: crypto.randomUUID(),
        full_name,
        phone_number: fullPhone,
        role: dbRole,
        pm_id: session.userId // LINK TO THE PM
      })
      .select()
      .single();

    if (dbError) {
      console.error("Database error during user creation:", dbError);
      throw dbError;
    }

    return NextResponse.json({ success: true, user: newUser });
  } catch (error: any) {
    console.error("Error creating user:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}


