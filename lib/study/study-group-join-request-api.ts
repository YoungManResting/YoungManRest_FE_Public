import { csrfHeader, request } from "@/lib/api-client";
import type { StudyGroupJoinRequest } from "@/lib/study/types";

export async function submitStudyGroupJoinRequest(studyGroupId: number) {
  return request<StudyGroupJoinRequest>(`/api/study-groups/${studyGroupId}/join-requests`, {
    method: "POST",
    headers: await csrfHeader(),
  });
}

export async function reviewStudyGroupJoinRequest(
  joinRequestId: number,
  decision: "approve" | "reject",
) {
  return request<void>(
    `/api/study-group-join-requests/${joinRequestId}/${decision}`,
    { method: "POST", headers: await csrfHeader() },
  );
}

export async function cancelStudyGroupJoinRequest(joinRequestId: number) {
  return request<void>(`/api/study-group-join-requests/${joinRequestId}`, {
    method: "DELETE",
    headers: await csrfHeader(),
  });
}
