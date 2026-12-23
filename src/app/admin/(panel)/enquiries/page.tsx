import { SubmitButton } from "@/components/admin/ui";
import { formatDate } from "@/components/website/blog/post-card";
import { setEnquiryStatus } from "@/lib/admin/actions-misc";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata = { title: "Registration enquiries" };

export default async function Enquiries() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("registration_enquiries").select("*").order("created_at", { ascending: false }).limit(200);
  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-semibold">Registration enquiries</h1>
      <p className="mt-1 text-muted">People who asked to be contacted about Papr.</p>
      {!data?.length ? (
        <p className="mt-8 rounded-xl border border-dashed border-border p-10 text-center text-muted">No enquiries yet. They appear here once registration opens.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-surface text-left text-muted">
              <tr><th className="px-4 py-3 font-normal">Name</th><th className="px-4 py-3 font-normal">Email</th><th className="px-4 py-3 font-normal">Company</th><th className="px-4 py-3 font-normal">Received</th><th className="px-4 py-3 font-normal">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.map((e) => (
                <tr key={e.id}>
                  <td className="px-4 py-3">{e.full_name}</td>
                  <td className="px-4 py-3"><a href={`mailto:${e.email}`} className="underline-offset-4 hover:underline">{e.email}</a></td>
                  <td className="px-4 py-3 text-muted">{e.company ?? "—"}</td>
                  <td className="px-4 py-3 text-muted">{formatDate(e.created_at)}</td>
                  <td className="px-4 py-3">
                    <form action={setEnquiryStatus} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={e.id} />
                      <select name="status" defaultValue={e.status} aria-label={`Status for ${e.full_name}`} className="rounded-lg border border-border bg-black px-2 py-1.5">
                        <option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option>
                      </select>
                      <SubmitButton variant="plain" pendingText="…">Update</SubmitButton>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
