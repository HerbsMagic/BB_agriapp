import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createSession } from "@/lib/auth-session";

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { user_json_url, full_name, plot_data } = await request.json();

    if (!user_json_url || !full_name) {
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

    const cleanPhoneString = phoneNumber.toString().replace(/\+/g, "").replace(/\s/g, "");
    const cleanCountryCode = countryCode.toString().replace(/\+/g, "");
    const fullPhone = cleanPhoneString.startsWith(cleanCountryCode) 
      ? `+${cleanPhoneString}` 
      : `+${cleanCountryCode}${cleanPhoneString}`;

    // 2. Initialize Supabase Admin client
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // 3. Check if phone already exists
    const { data: existingUser } = await supabaseAdmin
      .from("users")
      .select("id")
      .eq("phone_number", fullPhone)
      .maybeSingle();

    if (existingUser) {
      return NextResponse.json({ error: "Phone number already registered" }, { status: 400 });
    }

    // 4. Create the user
    const userId = crypto.randomUUID();
    const { data: newUser, error: dbError } = await supabaseAdmin
      .from("users")
      .insert({
        id: userId,
        phone_number: fullPhone,
        full_name: full_name,
        role: "farmer"
      })
      .select()
      .single();

    if (dbError) {
       console.error("Database error saving user:", dbError);
       return NextResponse.json({ error: "Failed to create user profile" }, { status: 500 });
    }

    // 5. Create the Plot if provided (Atomic signup)
    if (plot_data) {
        console.log("Creating plot for new user:", newUser.id);
        const { error: plotError } = await supabaseAdmin
          .from("plots")
          .insert({
            farmer_id: newUser.id,
            location_name: plot_data.location_name,
            size_acres: parseFloat(plot_data.size_acres),
            crop_variety: plot_data.crop_variety,
            plantation_date: plot_data.plantation_date
          });
        
        if (plotError) {
            console.error("Plot creation error during signup:", plotError);
        }
    }

    // 6. Create custom JWT session
    await createSession(newUser.id, newUser.role);

    return NextResponse.json({ 
      success: true, 
      nextPath: "/farmer/dashboard"
    });

  } catch (error: any) {
    console.error("Error in phone-signup:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
