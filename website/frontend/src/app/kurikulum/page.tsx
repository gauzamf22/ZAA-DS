import { getAllMeetings, getMonths } from "@/lib/content";
import { CurriculumClient } from "@/components/CurriculumClient";

export default function KurikulumPage() {
  const months = getMonths();
  const meetings = getAllMeetings();
  return <CurriculumClient months={months} meetings={meetings} />;
}
