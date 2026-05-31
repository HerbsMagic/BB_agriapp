import { createClient } from "@supabase/supabase-js";
import agronomySchedule from "./agronomy_schedule.json";

/**
 * Automatically generates a set of initial reminders based on the plantation date.
 * Each reminder has 3 notification windows: 1 day before, 2 hours before, and on time.
 */
export async function generateInitialReminders(
  plotId: string, 
  farmerId: string,
  plantationDate: string, 
  yieldTarget: string
) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const startDate = new Date(plantationDate);
  const reminders = [];

  // 1. IRRIGATION (Every 12 days for basic watering reminders)
  for (let i = 1; i <= 8; i++) {
    const dueDate = new Date(startDate);
    dueDate.setDate(dueDate.getDate() + (i * 12));
    reminders.push({
      plot_id: plotId,
      farmer_id: farmerId,
      type: "irrigation",
      title: "Irrigation Due",
      title_mr: "सिंचनाची वेळ",
      due_date: dueDate.toISOString(),
      status: "pending",
      notify_before_1_day: true,
      notify_before_2_hours: true,
      notify_on_time: true
    });
  }

  // 2. DYNAMIC NUTRITION CALENDAR (From Excel Sheet)
  agronomySchedule.forEach(item => {
    const dueDate = new Date(startDate);
    dueDate.setDate(dueDate.getDate() + item.dap);
    reminders.push({
      plot_id: plotId,
      farmer_id: farmerId,
      type: "fertilizer", // Since it's nutrition/fertigation
      title: item.operation,
      title_mr: item.operation_mr,
      description: `Dose: ${item.dose} | Method: ${item.method}`,
      description_mr: `प्रमाण: ${item.dose_mr} | पद्धत: ${item.method_mr}`,
      due_date: dueDate.toISOString(),
      status: "pending",
      notify_before_1_day: true,
      notify_before_2_hours: true,
      notify_on_time: true
    });
  });

  // 3. ADVISOR VISIT
  const visitDays = yieldTarget === "100+" ? [15, 45, 75] : [30, 60];
  visitDays.forEach(days => {
    const dueDate = new Date(startDate);
    dueDate.setDate(dueDate.getDate() + days);
    dueDate.setHours(10, 0, 0, 0); 
    reminders.push({
      plot_id: plotId,
      farmer_id: farmerId,
      type: "advisor_visit",
      title: "Field Visit with Crop Advisor",
      title_mr: "पीक सल्लागारासोबत शेत भेट",
      due_date: dueDate.toISOString(),
      status: "pending",
      notify_before_1_day: true,
      notify_before_2_hours: true,
      notify_on_time: true
    });
  });

  // Batch insert all reminders (could be 60+ reminders)
  const { error } = await supabase.from("reminders").insert(reminders);
  
  if (error) {
    console.error("Error generating reminders:", error);
    throw error;
  }

  return { success: true, count: reminders.length };
}
