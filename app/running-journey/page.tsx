import RunningJourneySection from "@/components/RunningJourneySection";
import { readRunningJourney } from "@/lib/running-journey";

export const dynamic = "force-dynamic";

export default function RunningJourneyPage() {
  const initial = readRunningJourney();

  return (
    <main className="page-wide" data-testid="running-journey-page">
      <div className="container rj-container">
        <RunningJourneySection initial={initial} />
      </div>
    </main>
  );
}
