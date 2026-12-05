import { createAdminClient } from "../src/lib/supabase/admin";

async function main() {
  const supabase = createAdminClient();

  const { data: sources, error } = await supabase
    .from("sources")
    .select("id, name, base_url")
    .ilike("name", "We Work Remotely%");
  if (error) throw new Error(error.message);
  if (!sources || sources.length === 0) throw new Error("No WWR sources found.");

  const main = sources.find((s) => s.name === "We Work Remotely - Programming") ?? sources[0];
  const others = sources.filter((s) => s.id !== main.id);

  console.log(`Main source: ${main.name} (${main.base_url})`);

  const { error: renameError } = await supabase.from("sources").update({ name: "We Work Remotely" }).eq("id", main.id);
  if (renameError) throw new Error(renameError.message);

  for (const other of others) {
    const { error: urlError } = await supabase
      .from("source_urls")
      .upsert({ source_id: main.id, url: other.base_url }, { onConflict: "source_id,url" });
    if (urlError) {
      console.log(`FAILED to add URL from ${other.name}: ${urlError.message}`);
      continue;
    }
    const { error: deleteError } = await supabase.from("sources").delete().eq("id", other.id);
    console.log(deleteError ? `FAILED to delete ${other.name}: ${deleteError.message}` : `Merged in: ${other.name}`);
  }

  console.log("Done.");
}

main();
