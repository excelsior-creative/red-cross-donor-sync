import { google } from "googleapis";
import { formatISO, parseISO } from "date-fns";
import type { RedCrossDrive } from "./redcross";

const SCOPES = ["https://www.googleapis.com/auth/calendar"];

function getClient() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error("Missing Google Calendar env vars. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN");
  }

  const oauth2Client = new google.auth.OAuth2(clientId, clientSecret);
  oauth2Client.setCredentials({ refresh_token: refreshToken, scope: SCOPES });

  return google.calendar({ version: "v3", auth: oauth2Client });
}

const calendarId = process.env.GOOGLE_CALENDAR_ID ?? "primary";

function buildEventId(drive: RedCrossDrive) {
  return `redcross-${drive.id}`.replace(/[^a-zA-Z0-9-_]/g, "").toLowerCase();
}

function buildEvent(drive: RedCrossDrive) {
  const start = parseISO(drive.startDate);
  const end = drive.endDate ? parseISO(drive.endDate) : undefined;
  const locationParts = [drive.address, drive.city, drive.state, drive.postalCode].filter(Boolean);
  const location = locationParts.join(", ");
  const description = [
    `Drive ID: ${drive.id}`,
    location ? `Address: ${location}` : undefined,
    "Sign up: https://www.redcrossblood.org/give.html/find-drive",
  ].filter(Boolean).join("\n");

  return {
    id: buildEventId(drive),
    summary: `🩸 Blood Drive - ${drive.locationName ?? drive.name}`,
    location,
    description,
    start: { dateTime: formatISO(start) },
    end: { dateTime: formatISO(end ?? start) },
    colorId: "11",
  };
}

export async function upsertDriveEvents(drives: RedCrossDrive[]) {
  const calendar = getClient();
  const created: string[] = [];
  const updated: string[] = [];

  for (const drive of drives) {
    const event = buildEvent(drive);

    try {
      await calendar.events.get({ calendarId, eventId: event.id! });
      await calendar.events.update({ calendarId, eventId: event.id!, requestBody: event });
      updated.push(drive.id);
    } catch (error) {
      const err = error as { code?: number };
      if (err.code === 404) {
        await calendar.events.insert({ calendarId, requestBody: event });
        created.push(drive.id);
      } else {
        throw error;
      }
    }
  }

  return { created, updated };
}
