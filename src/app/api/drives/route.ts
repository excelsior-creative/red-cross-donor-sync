import { NextResponse } from "next/server";
import { getFilteredDrives } from "@/lib/drives";

export async function GET() {
  try {
    const drives = await getFilteredDrives();
    return NextResponse.json({ drives });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
