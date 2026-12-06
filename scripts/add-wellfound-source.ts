import { createAdminClient } from "../src/lib/supabase/admin";

async function main() {
  const supabase = createAdminClient();

  const { data: source, error } = await supabase
    .from("sources")
    .upsert(
      { name: "Wellfound", base_url: "https://wellfound.com/jobs?remote=true", type: "scrape", is_active: true },
      { onConflict: "base_url" },
    )
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  console.log("Source:", source.id);

  const apiKey = process.argv[2];
  if (!apiKey) throw new Error("Usage: tsx scripts/add-wellfound-source.ts <scrape.do-api-key>");

  const { error: keyError } = await supabase.from("source_api_keys").insert({
    source_id: source.id,
    api_key: apiKey,
  });
  if (keyError) throw new Error(keyError.message);
  console.log("API key added.");
}

main();
