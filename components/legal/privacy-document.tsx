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
        heading: "제1조 개인정보처리방침의 목적",
        paragraphs: [
          "쉬었음.com(이하 ‘서비스’)은 이용자의 개인정보를 중요하게 여기며, 관련 법령에 따라 개인정보를 안전하게 처리하기 위해 노력합니다.",
          "본 방침은 서비스가 수집하는 개인정보, 이용 목적, 보관 기간, 이용자의 권리와 문의 방법을 안내합니다.",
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
          "서비스는 회원가입, 본인 확인, 스터디 운영, 문의 대응에 필요한 범위에서 개인정보를 수집합니다.",
        ],
        items: [
          "필수 정보: 이메일 주소, 닉네임, 소셜 로그인 식별자",
          "서비스 이용 과정에서 생성되는 정보: 접속 기록, 이용 기록, 기기 및 브라우저 정보",
          "이용자가 직접 입력하는 정보: 프로필, 스터디 및 포트폴리오 내용",
          "문의하기 폼을 통해 제공하는 정보: 이메일 주소와 문의 내용",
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
          "방문 통계 분석과 서비스 개선",
          "광고 제공 및 광고 성과 측정(동의 또는 법령상 허용되는 경우)",
        ],
      },
      {
        id: "cookies-and-ads",
        heading: "제5조 쿠키, 분석 및 광고",
        paragraphs: [
          "서비스는 이용 편의, 방문 통계 분석, 서비스 개선 및 광고 제공을 위해 쿠키, 웹 비콘, IP 주소, 기기·브라우저 정보 또는 이와 유사한 식별자를 사용할 수 있습니다.",
          "Google Analytics 및 Google AdSense를 사용하는 경우 Google을 포함한 제3자가 이용자의 브라우저에 쿠키를 저장하거나 읽고, 웹 비콘 또는 IP 주소를 통해 정보를 수집할 수 있습니다.",
          "이용자는 브라우저 설정에서 쿠키 저장을 거부하거나 삭제할 수 있습니다. 다만 일부 기능의 이용이 제한될 수 있으며, 광고 개인 최적화 설정은 Google 광고 설정에서 관리할 수 있습니다.",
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
        heading: "제6조 보유 및 이용 기간",
        paragraphs: [
          "개인정보는 수집·이용 목적이 달성되거나 회원이 탈퇴하면 지체 없이 삭제합니다. 다만 관계 법령에 따라 보관할 의무가 있거나 분쟁 대응이 필요한 경우에는 해당 기간 동안 별도로 보관할 수 있습니다.",
        ],
      },
      {
        id: "third-party",
        heading: "제7조 제3자 제공 및 처리 위탁",
        paragraphs: [
          "서비스는 이용자의 동의 없이 개인정보를 제3자에게 제공하지 않습니다. 다만 서비스 운영을 위해 다음 사업자에게 개인정보 처리 업무의 일부를 위탁하거나 관련 서비스를 이용할 수 있습니다.",
        ],
        items: [
          "Amazon Web Services, Oracle Cloud Infrastructure, Cloudflare: 서비스 인프라 운영 및 보안",
          "Google: 방문 통계 분석 및 광고 제공·측정",
          "소셜 로그인 제공자: 로그인과 계정 연동",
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
        heading: "제8조 이용자의 권리",
        paragraphs: [
          "이용자는 자신의 개인정보에 대한 열람, 정정, 삭제, 처리 정지 및 동의 철회를 요청할 수 있습니다. 요청은 문의하기를 통해 접수할 수 있으며, 서비스는 관련 법령에 따라 처리합니다.",
        ],
      },
      {
        id: "security",
        heading: "제9조 개인정보 보호 조치",
        paragraphs: [
          "서비스는 접근 권한 관리, 전송 구간 보호, 접속 기록 관리 등 개인정보의 분실·도난·유출을 방지하기 위한 합리적인 보호 조치를 시행합니다.",
        ],
      },
      {
        id: "privacy-contact",
        heading: "제10조 개인정보 관련 문의와 방침 변경",
        paragraphs: [
          "개인정보 처리에 관한 문의, 열람·삭제 요청 또는 본 방침에 대한 의견은 문의하기를 통해 접수할 수 있습니다.",
          "본 방침은 관련 법령 또는 서비스 변경에 따라 수정될 수 있으며, 중요한 변경 사항은 시행 전 서비스 내에 안내합니다.",
        ],
      },
    ],
  },
];

export function PrivacyDocument({
  relatedHref,
  supportHref,
}: {
  relatedHref: string;
  supportHref?: string;
}) {
  return (
    <LegalDocument
      title="개인정보처리방침"
      summary="쉬었음.com은 이용자의 개인정보를 소중히 다루며, 필요한 정보만 안전하게 처리합니다."
      effectiveDate="2026년 8월 30일"
      sections={SECTIONS}
      related={{ href: relatedHref, label: "서비스 이용약관 보기" }}
      supportHref={supportHref}
    />
  );
}
