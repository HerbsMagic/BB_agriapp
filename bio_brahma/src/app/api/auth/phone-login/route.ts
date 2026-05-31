import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createSession } from "@/lib/auth-session";

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  console.log("API Triggered: /api/auth/phone-login");
  try {
    const { user_json_url } = await request.json();

    if (!user_json_url) {
      return NextResponse.json({ error: "Missing user_json_url" }, { status: 400 });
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

    const cleanPhoneString = phoneNumber.toString().replace(/\+/g, "").replace(/\s/g, "");
    const cleanCountryCode = countryCode.toString().replace(/\+/g, "");
    let fullPhone = cleanPhoneString.startsWith(cleanCountryCode) 
      ? `+${cleanPhoneString}` 
      : `+${cleanCountryCode}${cleanPhoneString}`;


    // 2. Initialize Supabase Admin client
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // 3. Look up the user in our 'users' table
    let { data: user, error: userError } = await supabaseAdmin
      .from("users")
      .select("id, role")
      .eq("phone_number", fullPhone)
      .maybeSingle();

    // If user not found, don't auto-signup. Instead, tell frontend to redirect to signup.
    if (userError || !user) {
       console.log(`User not found (${fullPhone}), requiring registration.`);
       return NextResponse.json({ 
         error: "Phone number not registered. Please sign up first.", 
         needsSignup: true 
       }, { status: 404 });
    }


    // 4. Create Custom Session
    await createSession(user.id, user.role);

    // 5. Track login event for analytics
    try {
      await supabaseAdmin
        .from("analytics_events")
        .insert({
          user_id: user.id,
          event_type: "login",
          page: "/login",
          metadata: { role: user.role },
        });
    } catch {
      // Analytics tracking failure should not block login
    }

    // Determine dashboard path
    let nextPath = "/farmer/dashboard";
    if (user.role === "pm") nextPath = "/pm/dashboard";
    else if (user.role === "advisor") nextPath = "/advisor/dashboard";
    
    // Check for plots if farmer
    if (user.role === "farmer") {
        const { count } = await supabaseAdmin
          .from("plots")
          .select("*", { count: "exact", head: true })
          .eq("farmer_id", user.id);
        
        if (!count || count === 0) {
          nextPath = "/farmer/dashboard"; // Dashboard handles setup now
        }
    }

    return NextResponse.json({ 
      success: true, 
      nextPath: nextPath,
      role: user.role
    });

  } catch (error: any) {
    console.error("Error in phone-login:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
