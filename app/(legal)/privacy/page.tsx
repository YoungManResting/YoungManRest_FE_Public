import type { Metadata } from "next";

import {
  LegalDocument,
  type LegalSection,
} from "@/components/legal/legal-document";

export const metadata: Metadata = {
  title: "개인정보처리방침 | 쉬었음.com",
  description: "쉬었음.com 개인정보처리방침입니다.",
};

const SECTIONS: LegalSection[] = [
  {
    id: "general",
    title: "총칙",
    articles: [
      {
        id: "purpose",
        heading: "제1조 개인정보처리방침의 목적",
        paragraphs: [
          "쉬었음.com은 이용자의 개인정보를 중요하게 여기며, 관련 법령에 따라 개인정보를 안전하게 처리하기 위해 노력합니다.",
          "본 방침은 서비스가 어떤 정보를 수집하고 어떠한 목적으로 이용하는지 안내하기 위한 예시 문안입니다.",
        ],
      },
      {
        id: "scope",
        heading: "제2조 적용 범위",
        paragraphs: [
          "본 방침은 쉬었음.com이 제공하는 웹 서비스와 이에 부수되는 기능에 적용됩니다.",
        ],
      },
    ],
  },
  {
    id: "collection",
    title: "개인정보의 수집 및 이용",
    articles: [
      {
        id: "collected-data",
        heading: "제3조 수집하는 개인정보",
        paragraphs: [
          "서비스는 회원가입, 본인 확인, 스터디 운영에 필요한 최소한의 정보를 수집할 수 있습니다.",
        ],
        items: [
          "필수 정보: 이메일 주소, 닉네임, 소셜 로그인 식별자",
          "서비스 이용 과정에서 생성되는 정보: 접속 기록, 이용 기록, 기기 및 브라우저 정보",
          "이용자가 직접 입력하는 정보: 프로필, 스터디 및 포트폴리오 내용",
        ],
      },
      {
        id: "use-purpose",
        heading: "제4조 개인정보의 이용 목적",
        paragraphs: ["수집한 정보는 다음 목적 범위 안에서 이용합니다."],
        items: [
          "회원 식별과 계정 관리",
          "스터디 기능 제공 및 이용자 간 협업 지원",
          "서비스 안정성 확보, 오류 분석 및 부정 이용 방지",
          "문의 대응과 중요 안내 전달",
        ],
      },
    ],
  },
  {
    id: "retention",
    title: "보관 및 제공",
    articles: [
      {
        id: "retention-period",
        heading: "제5조 보유 및 이용 기간",
        paragraphs: [
          "개인정보는 이용 목적이 달성되거나 회원이 탈퇴하면 지체 없이 파기합니다. 다만 관계 법령에 따라 보관할 의무가 있는 정보는 정해진 기간 동안 별도로 보관할 수 있습니다.",
        ],
      },
      {
        id: "third-party",
        heading: "제6조 제3자 제공 및 처리 위탁",
        paragraphs: [
          "서비스는 이용자의 동의 없이 개인정보를 외부에 제공하지 않습니다. 서비스 운영을 위해 처리를 위탁하는 경우에는 수탁자와 업무 내용을 사전에 안내합니다.",
        ],
      },
    ],
  },
  {
    id: "rights",
    title: "이용자의 권리와 보호",
    articles: [
      {
        id: "user-rights",
        heading: "제7조 이용자의 권리",
        paragraphs: [
          "이용자는 자신의 개인정보에 대한 열람, 정정, 삭제 및 처리 정지를 요청할 수 있으며 서비스는 관련 법령에 따라 이를 처리합니다.",
        ],
      },
      {
        id: "security",
        heading: "제8조 개인정보 보호 조치",
        paragraphs: [
          "서비스는 접근 권한 관리, 전송 구간 보호, 접속 기록 관리 등 개인정보의 분실·도난·유출을 방지하기 위한 합리적인 보호 조치를 시행합니다.",
        ],
      },
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="개인정보처리방침"
      summary="쉬었음.com은 이용자의 개인정보를 소중히 다루며, 필요한 정보만 안전하게 처리합니다."
      effectiveDate="2026년 8월 9일"
      sections={SECTIONS}
      related={{ href: "/terms", label: "서비스 이용약관 보기" }}
    />
  );
}
