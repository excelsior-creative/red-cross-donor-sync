import { addDays, differenceInCalendarDays, parseISO } from "date-fns";
import { CONFIG, type DonationType } from "./config";

const WAIT_DAYS: Record<DonationType, number> = {
  "whole-blood": 56,
};

export function getNextEligibleDate(lastDonationIso = CONFIG.donation.lastDonation, type: DonationType = CONFIG.donation.type) {
  return addDays(parseISO(lastDonationIso), WAIT_DAYS[type]);
}

export function isEligibleOn(date: Date, lastDonationIso = CONFIG.donation.lastDonation, type: DonationType = CONFIG.donation.type) {
  const next = getNextEligibleDate(lastDonationIso, type);
  return date >= next;
}

export function eligibilityStatus() {
  const next = getNextEligibleDate();
  const today = new Date();
  const eligible = today >= next;
  const daysUntil = eligible ? 0 : differenceInCalendarDays(next, today);
  return { eligible, nextEligibleDate: next, daysUntil };
}
