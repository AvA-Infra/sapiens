import type { Metadata } from "next";
import { ProgressView } from "@/components/student/ProgressView";

export const metadata: Metadata = { title: "Progresso" };

export default function ProgressoPage() {
  return <ProgressView />;
}
