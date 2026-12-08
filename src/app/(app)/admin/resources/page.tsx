import { AdminForm, PublishToggle } from "@/components/admin/controls";
import { Select, TextArea, TextInput } from "@/components/admin/inputs";
import { uploadResource } from "@/lib/admin/actions";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Datasets and resources" };

const size = (b: number | null) => (b == null ? "" : b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);

export default async function ResourcesAdmin() {
  const supabase = await createClient();
  const [{ data: resources }, { data: subjects }] = await Promise.all([
    supabase.from("resources").select("id, title, file_type, size_bytes, storage_path, url, is_published, subjects(name)").order("created_at", { ascending: false }),
    supabase.from("subjects").select("id, name").order("sort_order"),
  ]);
  const publicUrl = (path: string) => supabase.storage.from("resources").getPublicUrl(path).data.publicUrl;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-elevated text-left text-xs uppercase tracking-wider text-muted">
            <tr>
              <th scope="col" className="px-4 py-2.5">Resource</th>
              <th scope="col" className="px-4 py-2.5">Subject</th>
              <th scope="col" className="px-4 py-2.5">File</th>
              <th scope="col" className="px-4 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {resources?.map((r) => {
              const href = r.storage_path ? publicUrl(r.storage_path) : r.url;
              return (
                <tr key={r.id}>
                  <td className="px-4 py-2.5">
                    {href ? (
                      <a href={href} className="hover:text-primary" target="_blank" rel="noreferrer">
                        {r.title}
                      </a>
                    ) : (
                      r.title
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-muted">{(r.subjects as unknown as { name: string } | null)?.name ?? "All subjects"}</td>
                  <td className="px-4 py-2.5 text-muted">
                    {r.file_type?.toUpperCase()} {size(r.size_bytes)}
                  </td>
                  <td className="px-4 py-2.5">
                    <PublishToggle table="resources" id={r.id} published={r.is_published} label={`resource ${r.title}`} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <section aria-labelledby="upload-h" className="h-fit rounded-2xl border border-border bg-card p-4">
        <h2 id="upload-h" className="mb-3 font-semibold">Upload a dataset or resource</h2>
        <AdminForm action={uploadResource} submitLabel="Upload" resetOnSuccess>
          <TextInput uid="r" label="Title" name="title" required minLength={3} />
          <TextInput uid="r" label="Slug" name="slug" required pattern="[a-z0-9-]+" />
          <Select uid="r" label="Subject" name="subject_id" options={[{ value: "", label: "All subjects" }, ...(subjects ?? []).map((s) => ({ value: s.id, label: s.name }))]} />
          <TextArea uid="r" label="Description" name="description" maxLength={1000} />
          <div>
            <label htmlFor="r-file" className="mb-1.5 block text-sm font-medium">
              File
            </label>
            <input id="r-file" name="file" type="file" required accept=".csv,.xlsx,.pdf,.json,.pbix" className="block w-full text-sm" aria-describedby="r-file-hint" />
            <p id="r-file-hint" className="mt-1 text-xs text-muted">
              CSV, XLSX, PDF, JSON or PBIX, up to 10 MB. Files are public once published, so never upload personal data.
            </p>
          </div>
        </AdminForm>
      </section>
    </div>
  );
}
