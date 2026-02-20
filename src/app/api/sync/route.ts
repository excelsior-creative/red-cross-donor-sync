import { NextResponse } from "next/server";
import { getFilteredDrives } from "@/lib/drives";
import { upsertDriveEvents } from "@/lib/google-calendar";

export async function POST() {
  try {
    const drives = await getFilteredDrives();
    const result = await upsertDriveEvents(drives);
    return NextResponse.json({ drives: drives.length, ...result });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
