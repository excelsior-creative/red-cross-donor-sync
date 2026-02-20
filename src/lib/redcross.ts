import { CONFIG } from "./config";
import { addMonths, formatISO } from "date-fns";

export type RedCrossDrive = {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  locationName?: string;
  latitude?: number;
  longitude?: number;
};

type RedCrossSearchResponse = {
  drives?: Array<{
    id?: string;
    name?: string;
    startDateTime?: string;
    endDateTime?: string;
    address?: {
      addressLine1?: string;
      city?: string;
      state?: string;
      zip?: string;
    };
    location?: {
      name?: string;
      coordinates?: {
        latitude?: number;
        longitude?: number;
      };
    };
  }>;
};

async function redCrossFetch<T>(path: string, body: unknown, token?: string): Promise<T> {
  const res = await fetch(`${CONFIG.redCross.baseUrl}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Red Cross API error ${res.status}: ${text}`);
  }

  return res.json() as Promise<T>;
}

async function getAuthToken(): Promise<string | undefined> {
  const username = process.env.RC_USERNAME;
  const password = process.env.RC_PASSWORD;
  if (!username || !password) return undefined;

  const res = await fetch(`${CONFIG.redCross.baseUrl}/authentication`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Red Cross auth error ${res.status}: ${text}`);
  }

  const json = (await res.json()) as { token?: string };
  return json.token;
}

export async function searchDrives(rangeStart: Date = new Date(), rangeEnd: Date = addMonths(new Date(), 3)) {
  let token: string | undefined;
  try {
    token = await getAuthToken();
  } catch (error) {
    if (process.env.RC_USERNAME || process.env.RC_PASSWORD) {
      console.warn("Red Cross auth failed; continuing without token", error);
    }
  }

  const payload = {
    type: "BLOOD",
    sort: "date",
    limit: 50,
    range: {
      from: formatISO(rangeStart),
      to: formatISO(rangeEnd),
    },
    bounds: {
      type: "Circle",
      radius: CONFIG.location.radiusMeters,
      coordinates: [CONFIG.location.lon, CONFIG.location.lat],
    },
  };

  const response = await redCrossFetch<RedCrossSearchResponse>("/drives/search", payload, token);
  const drives = response.drives ?? [];

  return drives
    .filter((drive) => drive.id && drive.startDateTime)
    .map((drive) => ({
      id: drive.id as string,
      name: drive.name ?? "Blood Drive",
      startDate: drive.startDateTime as string,
      endDate: drive.endDateTime ?? drive.startDateTime ?? "",
      address: drive.address?.addressLine1,
      city: drive.address?.city,
      state: drive.address?.state,
      postalCode: drive.address?.zip,
      locationName: drive.location?.name ?? drive.name,
      latitude: drive.location?.coordinates?.latitude,
      longitude: drive.location?.coordinates?.longitude,
    })) as RedCrossDrive[];
}
