export const CONFIG = {
  location: {
    zip: "92694",
    lat: 33.5427,
    lon: -117.6534,
    radiusMeters: 16093,
  },
  donation: {
    type: "whole-blood" as const,
    lastDonation: "2025-11-05",
  },
  redCross: {
    baseUrl: "https://blood.arc.cubeapis.com/v2.1",
  },
};

export type DonationType = typeof CONFIG.donation.type;
