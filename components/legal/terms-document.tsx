import {
  LegalDocument,
  type LegalSection,
} from "@/components/legal/legal-document";

const SECTIONS: LegalSection[] = [
  {
    id: "general",
    title: "총칙",
    articles: [
      {
        id: "purpose",
        heading: "제1조 목적",
        paragraphs: [
          "본 약관은 쉬었음.com이 제공하는 스터디 및 커뮤니티 관련 서비스의 이용 조건과 운영자 및 회원의 권리·의무를 정하는 것을 목적으로 합니다.",
        ],
      },
      {
        id: "definitions",
        heading: "제2조 용어의 정의",
        paragraphs: ["본 약관에서 사용하는 주요 용어의 뜻은 다음과 같습니다."],
        items: [
          "서비스: 쉬었음.com에서 제공하는 모든 웹 기반 기능",
          "회원: 약관에 동의하고 계정을 생성하여 서비스를 이용하는 사람",
          "콘텐츠: 회원이 서비스에 작성하거나 등록한 글, 코드, 이미지 및 기타 자료",
        ],
      },
    ],
  },
  {
    id: "account",
    title: "회원가입과 계정",
    articles: [
      {
        id: "registration",
        heading: "제3조 회원가입",
        paragraphs: [
          "이용자는 서비스가 정한 절차에 따라 가입을 신청하고 약관과 개인정보처리방침에 동의함으로써 회원이 될 수 있습니다. 회원은 정확하고 최신의 정보를 제공해야 합니다.",
        ],
      },
      {
        id: "account-management",
        heading: "제4조 계정 관리",
        paragraphs: [
          "회원은 자신의 계정 정보를 안전하게 관리할 책임이 있으며, 계정의 무단 사용을 발견한 경우 즉시 서비스에 알려야 합니다.",
        ],
      },
    ],
  },
  {
    id: "service",
    title: "서비스 이용",
    articles: [
      {
        id: "service-provision",
        heading: "제5조 서비스의 제공",
        paragraphs: [
          "서비스는 스터디 생성과 참여, 일정 관리, 코드 및 학습 기록 공유 등 개발자 학습과 협업을 돕는 기능을 제공합니다.",
          "서비스는 운영상 또는 기술상 필요한 경우 기능의 전부 또는 일부를 변경하거나 일시 중단할 수 있으며, 중요한 변경 사항은 사전에 안내합니다. 다만 긴급한 보안 조치나 장애 대응이 필요한 경우에는 사후 안내할 수 있습니다.",
        ],
      },
      {
        id: "prohibited-actions",
        heading: "제6조 금지 행위",
        paragraphs: ["회원은 서비스를 이용할 때 다음 행위를 해서는 안 됩니다."],
        items: [
          "타인의 계정이나 정보를 무단으로 사용하는 행위",
          "서비스의 정상적인 운영을 방해하거나 보안을 침해하는 행위",
          "타인의 권리를 침해하거나 불법·유해한 콘텐츠를 게시하는 행위",
          "광고성 정보, 스팸, 자동화된 수단을 이용해 서비스를 부정하게 이용하는 행위",
          "관련 법령 또는 공공질서와 미풍양속에 반하는 행위",
        ],
      },
    ],
  },
  {
    id: "content-and-liability",
    title: "콘텐츠와 책임",
    articles: [
      {
        id: "content-rights",
        heading: "제7조 콘텐츠의 권리",
        paragraphs: [
          "회원이 작성한 콘텐츠의 권리는 원칙적으로 해당 회원에게 있습니다. 회원은 서비스 제공, 운영, 보안, 검색 및 화면 표시를 위해 필요한 범위에서 콘텐츠를 저장·복제·전송·공개할 수 있도록 허락합니다.",
          "회원은 자신이 게시한 콘텐츠에 필요한 권리를 보유해야 하며, 타인의 저작권·초상권·개인정보 등 권리를 침해해서는 안 됩니다.",
        ],
      },
      {
        id: "content-management",
        heading: "제8조 콘텐츠 관리",
        paragraphs: [
          "서비스는 법령, 본 약관 또는 운영상 필요한 기준을 위반하거나 타인의 권리를 침해할 우려가 있는 콘텐츠를 확인한 경우 게시 제한, 수정 요청 또는 삭제 등의 조치를 할 수 있습니다.",
          "권리 침해 또는 부적절한 콘텐츠 신고와 이의 제기는 문의하기를 통해 접수할 수 있습니다.",
        ],
      },
      {
        id: "limitation",
        heading: "제9조 책임의 제한",
        paragraphs: [
          "서비스는 천재지변, 통신 장애 또는 운영자가 합리적으로 통제할 수 없는 사유로 발생한 손해에 대해 관련 법령이 허용하는 범위에서 책임을 지지 않습니다. 회원 간 분쟁은 당사자 간 해결을 원칙으로 합니다.",
        ],
      },
      {
        id: "termination",
        heading: "제10조 이용계약의 종료",
        paragraphs: [
          "회원은 언제든지 탈퇴를 요청할 수 있습니다. 약관 또는 관련 법령을 중대하게 위반한 경우 서비스는 사전 안내 후 이용을 제한하거나 계약을 종료할 수 있습니다.",
        ],
      },
      {
        id: "terms-change",
        heading: "제11조 약관의 변경과 문의",
        paragraphs: [
          "서비스는 관련 법령을 위반하지 않는 범위에서 본 약관을 변경할 수 있으며, 변경 내용과 시행일을 서비스 내에 안내합니다.",
          "서비스 이용, 콘텐츠 신고, 약관 관련 문의는 문의하기를 통해 접수할 수 있습니다.",
        ],
      },
    ],
  },
];

export function TermsDocument({
  relatedHref,
  supportHref,
}: {
  relatedHref: string;
  supportHref?: string;
}) {
  return (
    <LegalDocument
      title="서비스 이용약관"
      summary="쉬었음.com을 안전하고 편리하게 이용하기 위해 필요한 기본 원칙을 안내합니다."
      effectiveDate="2026년 8월 30일"
      sections={SECTIONS}
      related={{ href: relatedHref, label: "개인정보처리방침 보기" }}
      supportHref={supportHref}
    />
  );
}
