import { getFilteredDrives } from "@/lib/drives";
import { eligibilityStatus } from "@/lib/eligibility";
import { format } from "date-fns";

export default async function Home() {
  const drives = await getFilteredDrives();
  const status = eligibilityStatus();

  return (
    <main className="min-h-screen bg-red-50 text-slate-900">
      <div className="mx-auto max-w-4xl px-6 py-12">
        <header className="mb-10">
          <p className="text-sm uppercase tracking-[0.3em] text-red-700">Red Cross Donor Sync</p>
          <h1 className="mt-3 text-4xl font-semibold">Blood drives near Ladera Ranch</h1>
          <p className="mt-3 text-base text-slate-600">
            Auto-sync eligible blood drives within 10 miles to your Google Calendar.
          </p>
        </header>

        <section className="grid gap-6 rounded-2xl border border-red-100 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-lg font-semibold">Eligibility status</h2>
            <p className="mt-2 text-slate-700">
              {status.eligible
                ? "✅ You are eligible to donate now."
                : `⏳ Eligible in ${status.daysUntil} days (${format(status.nextEligibleDate, "MMM d, yyyy")}).`}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <form action="/api/sync" method="post">
              <button className="rounded-full bg-red-600 px-5 py-2 text-white shadow hover:bg-red-700">
                Sync Now
              </button>
            </form>
            <a
              className="rounded-full border border-red-200 px-5 py-2 text-red-700 hover:bg-red-100"
              href="https://www.redcrossblood.org/give.html/find-drive"
              target="_blank"
              rel="noreferrer"
            >
              Find Drives on RedCross
            </a>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold">Upcoming eligible drives</h2>
          <div className="mt-4 grid gap-4">
            {drives.length === 0 && (
              <p className="text-slate-600">No eligible drives found in the next 3 months.</p>
            )}
            {drives.map((drive) => (
              <div key={drive.id} className="rounded-2xl border border-red-100 bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-2">
                  <div className="text-sm uppercase tracking-[0.2em] text-red-600">
                    {format(new Date(drive.startDate), "EEE, MMM d · h:mm a")}
                  </div>
                  <div className="text-lg font-semibold">{drive.locationName ?? drive.name}</div>
                  <div className="text-slate-600">
                    {[drive.address, drive.city, drive.state, drive.postalCode].filter(Boolean).join(", ")}
                  </div>
                  <a
                    className="text-sm font-medium text-red-600 hover:text-red-700"
                    href="https://www.redcrossblood.org/give.html/find-drive"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Sign up on RedCross →
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
