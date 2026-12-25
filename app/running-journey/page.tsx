import RunningJourneySection from "@/components/RunningJourneySection";
import TulisanBacksound from "@/components/TulisanBacksound";
import { readRunningJourney } from "@/lib/running-journey";

export const dynamic = "force-dynamic";

export default async function RunningJourneyPage() {
  const initial = await readRunningJourney();

  return (
    <main className="page-wide" data-testid="running-journey-page">
      <TulisanBacksound src="/Audio/Shivers.mp3" />
      <div className="container rj-container">
        <RunningJourneySection initial={initial} />
      </div>
    </main>
  );
}
