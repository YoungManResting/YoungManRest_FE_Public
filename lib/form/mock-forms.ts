import type { FormDefinition } from "./types";

/** 백엔드 연동 전까지 사용하는 목 데이터. 실제로는 DB 행 한 개에 대응한다. */
const MOCK_FORMS: FormDefinition[] = [
  {
    slug: "test",
    title: "쉬었음 프리미엄을 가장 먼저 사용해 보세요",
    subtitle:
      "프리미엄 좌석이 곧 쉬었음.com에 열립니다. 2026년 9월 30일 이전에 신청한 스터디 그룹은 정식 출시 후 30일 동안 프리미엄 기능을 무료로 사용할 수 있습니다. 아래 간단한 양식을 작성해 주시면 준비가 되는 대로 알려드리겠습니다. 기존 스터디 그룹과 새로 만들 그룹 모두 신청할 수 있습니다.",
    submitLabel: "확인",
    fields: [
      {
        key: "name",
        title: "이름",
        placeholder: "홍길동",
        required: true,
      },
      {
        key: "email",
        title: "이메일",
        description: "신청 결과를 안내받을 주소와 동일해야 합니다.",
        placeholder: "you@example.com",
        required: true,
      },
      {
        key: "organization",
        title: "소속 또는 스터디 그룹 이름",
        placeholder: "쉬었음 알고리즘 스터디",
        required: true,
      },
      {
        key: "headcount",
        title: "함께 사용할 인원",
        placeholder: "예) 5명",
      },
      {
        key: "currentTools",
        title: "지금 사용하고 있는 학습 도구가 있나요?",
        placeholder: "예) 노션, 깃허브 이슈",
      },
      {
        key: "message",
        title: "추가로 알려주실 내용이 있나요?",
        description: "필요한 기능이나 궁금한 점을 자유롭게 적어 주세요.",
        multiline: true,
      },
    ],
  },
];

/** 슬러그로 폼 정의를 찾는다. 없으면 `null`. */
export function getMockForm(slug: string): FormDefinition | null {
  return MOCK_FORMS.find((form) => form.slug === slug) ?? null;
}

/** 관리자 화면에서 목록으로 보여줄 폼 전체. */
export function listMockForms(): FormDefinition[] {
  return MOCK_FORMS;
}
