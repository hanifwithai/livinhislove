import type { CorosPersonalRecord } from "@/lib/coros";
import type { RunRecord } from "@/lib/strava";

export type AllTimeRecord = {
  key: string;
  label: string;
  distanceText: string;
  seconds: number | null;
  paceSecPerKm: number | null;
  date: string;
  elevationMeters: number | null;
  activityId?: string;
};

const ORDER = ["biggest-climb", "longest-run", "1km", "3km", "5km", "10km", "half-marathon", "marathon"];

function distanceTextFor(rec: CorosPersonalRecord): string {
  switch (rec.key) {
    case "1km":
      return "1 km";
    case "3km":
      return "3 km";
    case "5km":
      return "5 km";
    case "10km":
      return "10 km";
    case "half-marathon":
      return "Half Marathon";
    case "marathon":
      return "Marathon";
    case "longest-run":
      return `Longest Run${rec.distanceKm != null ? ` · ${rec.distanceKm.toFixed(2)} km` : ""}`;
    case "biggest-climb":
      return `Biggest Climb${rec.elevationMeters != null ? ` · ${Math.round(rec.elevationMeters)} m` : ""}`;
    default:
      return rec.label;
  }
}

export function allTimeRecordsFromCoros(records: CorosPersonalRecord[]): AllTimeRecord[] {
  return records
    .filter((r) => r.date)
    .map((r) => ({
      key: r.key,
      label: r.label,
      distanceText: distanceTextFor(r),
      seconds: r.seconds ?? null,
      paceSecPerKm: r.paceSecPerKm ?? null,
      date: r.date,
      elevationMeters: r.elevationMeters ?? null,
      activityId: r.activityId,
    }))
    .sort((a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key));
}

function paceOf(activity: RunRecord): number | null {
  return activity.distanceMeters > 0 && activity.movingTimeSec > 0
    ? activity.movingTimeSec / (activity.distanceMeters / 1000)
    : null;
}

function pickBest(activities: RunRecord[], targetKm: number, tolerance = 1.25): RunRecord | null {
  const candidates = activities.filter(
    (a) =>
      a.distanceMeters > 0 &&
      a.movingTimeSec > 0 &&
      a.distanceMeters / 1000 >= targetKm * 0.9 &&
      a.distanceMeters / 1000 <= targetKm * tolerance
  );
  if (candidates.length === 0) return null;
  return candidates.reduce((best, a) => (paceOf(a)! < paceOf(best)! ? a : best), candidates[0]);
}

function makeRecord(
  key: string,
  label: string,
  activity: RunRecord | null,
  distanceText: string,
  elevationOverride?: number
): AllTimeRecord {
  if (!activity) {
    return {
      key,
      label,
      distanceText,
      seconds: null,
      paceSecPerKm: null,
      date: "",
      elevationMeters: elevationOverride ?? null,
    };
  }
  return {
    key,
    label,
    distanceText,
    seconds: activity.movingTimeSec,
    paceSecPerKm: paceOf(activity),
    date: activity.date,
    elevationMeters: elevationOverride ?? activity.elevationMeters,
    activityId: activity.id,
  };
}

export function buildAllTimeRecords(activities: RunRecord[]): AllTimeRecord[] {
  const runs = activities.filter((a) => a.distanceMeters > 0 && a.movingTimeSec > 0);
  const longest = runs.reduce<RunRecord | null>(
    (best, a) => (!best || a.distanceMeters > best.distanceMeters ? a : best),
    null
  );
  const climber = runs.reduce<RunRecord | null>(
    (best, a) => (!best || a.elevationMeters > best.elevationMeters ? a : best),
    null
  );

  const records: AllTimeRecord[] = [
    makeRecord(
      "biggest-climb",
      "Biggest Climb",
      climber,
      climber ? `Biggest Climb · ${Math.round(climber.elevationMeters)} m` : "Biggest Climb",
      climber?.elevationMeters
    ),
    makeRecord(
      "longest-run",
      "Longest Run",
      longest,
      longest ? `Longest Run · ${(longest.distanceMeters / 1000).toFixed(2)} km` : "Longest Run"
    ),
    makeRecord("1km", "1 km", pickBest(runs, 1), "1 km"),
    makeRecord("3km", "3 km", pickBest(runs, 3), "3 km"),
    makeRecord("5km", "5 km", pickBest(runs, 5), "5 km"),
    makeRecord("10km", "10 km", pickBest(runs, 10), "10 km"),
    makeRecord("half-marathon", "Half Marathon", pickBest(runs, 21.0975, 1.05), "Half Marathon"),
    makeRecord("marathon", "Marathon", pickBest(runs, 42.195, 1.05), "Marathon"),
  ];

  return records.sort((a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key));
}