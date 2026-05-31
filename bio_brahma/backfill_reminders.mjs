import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Load the schedule
const schedule = JSON.parse(fs.readFileSync('./src/lib/agronomy_schedule.json', 'utf8'));

async function backfill() {
  console.log("Fetching existing reminders...");
  const { data: reminders, error: fetchError } = await supabase
    .from('reminders')
    .select('id, type, title, description, title_mr, description_mr');

  if (fetchError) {
    console.error("Error fetching reminders:", fetchError);
    return;
  }

  console.log(`Found ${reminders.length} reminders. Upgrading to bilingual...`);
  
  let updatedCount = 0;

  for (const reminder of reminders) {
    let newTitleMr = null;
    let newDescMr = null;

    if (reminder.type === 'irrigation') {
      newTitleMr = "सिंचनाची वेळ";
    } else if (reminder.type === 'advisor_visit') {
      newTitleMr = "पीक सल्लागारासोबत शेत भेट";
    } else if (reminder.type === 'fertilizer') {
      // Find matching operation in schedule
      const matchedItem = schedule.find(item => item.operation === reminder.title);
      if (matchedItem) {
        newTitleMr = matchedItem.operation_mr;
        newDescMr = `प्रमाण: ${matchedItem.dose_mr} | पद्धत: ${matchedItem.method_mr}`;
      }
    }

    if (newTitleMr || newDescMr) {
      const { error: updateError } = await supabase
        .from('reminders')
        .update({ 
          title_mr: newTitleMr || reminder.title_mr,
          description_mr: newDescMr || reminder.description_mr
        })
        .eq('id', reminder.id);

      if (updateError) {
        console.error(`Failed to update reminder ${reminder.id}:`, updateError);
      } else {
        updatedCount++;
      }
    }
  }

  console.log(`Successfully backfilled ${updatedCount} existing reminders with Marathi translations!`);
}

backfill();
