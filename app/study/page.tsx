import { redirect } from "next/navigation";

export default function StudyPage() {
  redirect(encodeURI("/study/알고리즘-스터디"));
}
