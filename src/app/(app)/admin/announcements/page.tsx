import { AdminForm, PublishToggle } from "@/components/admin/controls";
import { TextArea, TextInput } from "@/components/admin/inputs";
import { createAnnouncement } from "@/lib/admin/actions";
import { timeAgo } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Announcements" };

export default async function AnnouncementsAdmin() {
  const supabase = await createClient();
  const { data: rows } = await supabase.from("announcements").select("id, title, body, href, is_published, ends_at, created_at").order("created_at", { ascending: false });
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="space-y-3">
        {rows?.length ? (
          rows.map((a) => (
            <article key={a.id} className="rounded-2xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-medium">{a.title}</h3>
                <PublishToggle table="announcements" id={a.id} published={a.is_published} label={`announcement ${a.title}`} />
              </div>
              <p className="mt-1 text-sm text-muted">{a.body}</p>
              <p className="mt-2 text-xs text-muted">
                Created {timeAgo(a.created_at)}
                {a.ends_at && ` · ends ${new Date(a.ends_at).toLocaleDateString()}`}
                {a.href && ` · links to ${a.href}`}
              </p>
            </article>
          ))
        ) : (
          <p className="text-sm text-muted">No announcements yet. Published announcements appear at the top of every learner's Home page.</p>
        )}
      </div>
      <section aria-labelledby="ann-h" className="h-fit rounded-2xl border border-border bg-card p-4">
        <h2 id="ann-h" className="mb-3 font-semibold">New announcement</h2>
        <AdminForm action={createAnnouncement} submitLabel="Save announcement" resetOnSuccess>
          <TextInput uid="a" label="Title" name="title" required minLength={3} maxLength={120} />
          <TextArea uid="a" label="Message" name="body" required minLength={3} maxLength={2000} />
          <TextInput uid="a" label="Link (optional)" name="href" placeholder="/courses/statistics" hint="A path on this site." />
          <TextInput uid="a" label="End date (optional)" name="ends_at" type="date" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="is_published" className="accent-[rgb(var(--primary))]" /> Publish now
          </label>
        </AdminForm>
      </section>
    </div>
  );
}
