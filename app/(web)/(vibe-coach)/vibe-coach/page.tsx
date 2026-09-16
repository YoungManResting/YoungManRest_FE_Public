import { redirect } from "next/navigation";
import { vibeCoachAudienceHref } from "@/lib/vibe-coach/urls";

export default function VibeCoachPage() {
  redirect(vibeCoachAudienceHref("대학생"));
}
