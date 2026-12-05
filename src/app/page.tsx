import type { Metadata } from "next";
import { RecordsView } from "@/components/records/records-view";

export const metadata: Metadata = {
  title: "Wish History",
};

export default function HomePage() {
  return <RecordsView />;
}
