"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/admin/guard";
import { logAdminAction } from "@/lib/admin/audit";

export async function approvePost(postId: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const { error } = await supabase
    .from("blog_posts")
    .update({ status: "published", published_at: new Date().toISOString() })
    .eq("id", postId);
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "approve_post", "blog_post", postId, {});
  revalidatePath("/admin/blog");
  revalidatePath("/blog");
}

export async function sendBackToDraft(postId: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const { error } = await supabase.from("blog_posts").update({ status: "draft" }).eq("id", postId);
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "ask_for_changes", "blog_post", postId, {});
  revalidatePath("/admin/blog");
}
