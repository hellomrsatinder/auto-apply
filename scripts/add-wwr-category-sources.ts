import { createAdminClient } from "../src/lib/supabase/admin";

const CATEGORIES: { name: string; slug: string }[] = [
  { name: "Front-End Programming", slug: "remote-front-end-programming-jobs" },
  { name: "Back-End Programming", slug: "remote-back-end-programming-jobs" },
  { name: "Full-Stack Programming", slug: "remote-full-stack-programming-jobs" },
  { name: "DevOps & Sysadmin", slug: "remote-devops-sysadmin-jobs" },
  { name: "Design", slug: "remote-design-jobs" },
  { name: "Product Design", slug: "remote-product-design-jobs" },
  { name: "UX/UI Design", slug: "remote-ux-ui-design-jobs" },
  { name: "Product", slug: "remote-product-jobs" },
  { name: "Sales & Marketing", slug: "remote-sales-and-marketing-jobs" },
  { name: "Management & Finance", slug: "remote-management-and-finance-jobs" },
  { name: "Customer Support", slug: "remote-customer-support-jobs" },
  { name: "All Other", slug: "all-other-remote-jobs" },
];

async function main() {
  const supabase = createAdminClient();

  for (const c of CATEGORIES) {
    const name = `We Work Remotely - ${c.name}`;
    const base_url = `https://weworkremotely.com/categories/${c.slug}.rss`;
    const { error } = await supabase.from("sources").upsert(
      { name, base_url, type: "rss", is_active: true },
      { onConflict: "base_url" },
    );
    console.log(error ? `FAILED ${name}: ${error.message}` : `OK ${name}`);
  }
}

main();
