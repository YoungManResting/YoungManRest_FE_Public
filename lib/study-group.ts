export function formatStudyGroupName(studyGroup: string) {
  let decodedStudyGroup = studyGroup;

  try {
    decodedStudyGroup = decodeURIComponent(studyGroup);
  } catch {
    // 잘못 인코딩된 세그먼트는 원문을 유지한다.
  }

  return decodedStudyGroup.replaceAll("-", " ");
}
