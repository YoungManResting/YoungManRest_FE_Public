"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

import type { StudyGroupJoinRequest } from "@/lib/study/types";

type StudyJoinRequestContextValue = {
  joinRequests: StudyGroupJoinRequest[];
  addJoinRequest: (joinRequest: StudyGroupJoinRequest) => void;
  removeJoinRequest: (joinRequestId: number) => void;
  hasPendingJoinRequest: (studyGroupId: number) => boolean;
};

const StudyJoinRequestContext = createContext<StudyJoinRequestContextValue | null>(null);

export function StudyJoinRequestProvider({
  initialJoinRequests,
  children,
}: {
  initialJoinRequests: StudyGroupJoinRequest[];
  children: ReactNode;
}) {
  const [joinRequests, setJoinRequests] = useState(initialJoinRequests);

  const addJoinRequest = (joinRequest: StudyGroupJoinRequest) => {
    setJoinRequests((current) => [
      ...current.filter((item) => item.studyGroupId !== joinRequest.studyGroupId),
      joinRequest,
    ]);
  };
  const removeJoinRequest = (joinRequestId: number) => {
    setJoinRequests((current) =>
      current.filter((item) => item.joinRequestId !== joinRequestId),
    );
  };
  const hasPendingJoinRequest = (studyGroupId: number) =>
    joinRequests.some((joinRequest) => joinRequest.studyGroupId === studyGroupId);

  return (
    <StudyJoinRequestContext
      value={{
        joinRequests,
        addJoinRequest,
        removeJoinRequest,
        hasPendingJoinRequest,
      }}
    >
      {children}
    </StudyJoinRequestContext>
  );
}

export function useStudyJoinRequests() {
  const context = useContext(StudyJoinRequestContext);
  if (!context) {
    throw new Error("useStudyJoinRequests must be used within StudyJoinRequestProvider");
  }
  return context;
}
