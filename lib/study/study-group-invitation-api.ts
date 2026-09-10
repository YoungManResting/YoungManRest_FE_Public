import { csrfHeader, request } from "@/lib/api-client";
export async function sendStudyGroupInvitation(
  studyGroupId: number,
  nickname: string,
) {
  return request<void>(`/api/study-groups/${studyGroupId}/invitations`, {
    method: "POST",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify({ nickname }),
  });
}

export async function respondToStudyGroupInvitation(
  invitationId: number,
  response: "accept" | "reject",
) {
  return request<void>(
    `/api/study-group-invitations/${invitationId}/${response}`,
    { method: "POST", headers: await csrfHeader() },
  );
}
