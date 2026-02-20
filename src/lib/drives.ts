import { searchDrives, type RedCrossDrive } from "./redcross";
import { isEligibleOn } from "./eligibility";

export type FilteredDrive = RedCrossDrive & { eligible: boolean };

export async function getFilteredDrives() {
  const drives = await searchDrives();
  return drives.map((drive) => ({
    ...drive,
    eligible: isEligibleOn(new Date(drive.startDate)),
  })).filter((drive) => drive.eligible);
}
