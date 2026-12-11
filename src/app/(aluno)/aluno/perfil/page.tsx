import type { Metadata } from "next";
import { Profile } from "@/components/student/Profile";

export const metadata: Metadata = { title: "Perfil" };

export default function PerfilPage() {
  return <Profile />;
}
