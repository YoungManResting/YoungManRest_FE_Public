import { ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import communityPreview from "@/public/images/landing/service-previews/community-content.webp";
import mandalartPreview from "@/public/images/landing/service-previews/mandalart-content.webp";
import portfolioPreview from "@/public/images/landing/service-previews/portfolio-content.webp";
import studyPreview from "@/public/images/landing/service-previews/study.webp";
import todoPreview from "@/public/images/landing/service-previews/todo-content.webp";

const services = [
  {
    name: "스터디",
    description: "함께 문제를 풀고, 일정과 자료를 한 공간에서 관리하는 온라인 스터디",
    href: "/study",
    image: studyPreview,
    imageAlt: "알고리즘 집중 스터디의 문제 일정 화면",
    className: "bg-[#eafcf2]",
  },
  {
    name: "Todo",
    description: "오늘 해야 할 일을 정리하고 꾸준한 흐름을 만들어가는 할 일 관리",
    href: "/todolist",
    image: todoPreview,
    imageAlt: "오늘의 할 일 목록 화면",
    className: "bg-[#f1eeff]",
  },
  {
    name: "만다라트",
    description: "목표를 81칸으로 나누어, 지금 할 수 있는 작은 실천으로 연결하는 계획표",
    href: "/mandalart",
    image: mandalartPreview,
    imageAlt: "꾸준한 성장을 위한 만다라트 계획표 화면",
    className: "bg-[#e5f4ff]",
  },
  {
    name: "커뮤니티",
    description: "공부와 취업의 고민, 경험을 나누며 함께 답을 찾아가는 커뮤니티",
    href: "/community",
    image: communityPreview,
    imageAlt: "알고리즘 스터디 경험을 나눈 커뮤니티 화면",
    className: "bg-[#e6f9fc]",
  },
  {
    name: "포트폴리오",
    description: "나의 성장 과정과 결과물을 한눈에 보여주는 나만의 소개 페이지",
    href: "/portfolio",
    image: portfolioPreview,
    imageAlt: "알고리즘 문제 해결 포트폴리오 편집 화면",
    className: "bg-[#fff1ed]",
  },
] as const;

const faqs = [
  {
    question: "쉬었음.com은 어떤 서비스인가요?",
    answer:
      "쉬었음.com은 목표를 세우고, 오늘의 일을 실행하고, 함께 공부한 경험을 기록·공유하는 과정을 한곳에서 이어갈 수 있도록 만든 개인 성장 플랫폼입니다. 필요한 기능만 골라 독립적으로 사용할 수도 있습니다.",
  },
  {
    question: "스터디에서는 무엇을 할 수 있나요?",
    answer:
      "스터디 그룹을 만들거나 초대를 받아 참여하고, 일정과 학습 자료를 함께 관리할 수 있습니다. 문제 풀이용 소스 코드, 개인 메모, 댓글 기반의 논의를 같은 작업 공간에서 이어갈 수 있습니다.",
  },
  {
    question: "Todo와 만다라트는 어떻게 다르게 사용하나요?",
    answer:
      "만다라트는 큰 목표를 세부 목표와 작은 행동으로 나누어 방향을 정리하는 도구입니다. Todo는 날짜별 할 일, 완료 여부, 순서를 관리하며 오늘의 실행에 집중하도록 돕습니다. 목표가 막막할 때는 만다라트로 방향을 잡고, 당장 할 일은 Todo에 적어 실행해 보세요.",
  },
  {
    question: "만다라트에 작성한 내용은 저장되나요?",
    answer:
      "로그인한 사용자의 만다라트는 81칸 구성으로 저장되며, 입력 후 자동 저장됩니다. 핵심 목표와 세부 목표의 관계를 한눈에 보면서 계획을 계속 다듬을 수 있습니다.",
  },
  {
    question: "포트폴리오는 어떻게 만들고 공유하나요?",
    answer:
      "에디터에서 프로젝트와 경험을 자유롭게 작성하면 내용이 자동 저장됩니다. 공개 설정을 켜면 나만의 링크로 결과물을 공유할 수 있고, 비공개로 전환해 작성 중인 내용을 관리할 수도 있습니다.",
  },
  {
    question: "커뮤니티에서는 어떤 도움을 받을 수 있나요?",
    answer:
      "공부, 개발, 취업 준비 과정에서 생기는 고민과 경험을 게시글과 댓글로 나눌 수 있습니다. 혼자 해결하기 어려운 문제를 질문하고, 다른 사람의 경험을 참고하며 다음 행동을 정하는 데 활용할 수 있습니다.",
  },
] as const;

/** 쉬었음의 서비스 소개를 알리는 랜딩 하단 제목 영역. */
export function ServiceShowcase() {
  return (
    <>
      <section className="py-24 sm:py-32">
        <div className="mx-auto w-full max-w-[1296px] px-6">
          <div className="gap-16 lg:flex">
            <div className="mb-8 w-64 shrink-0 lg:mb-0">
              <h2 className="text-sm font-medium tracking-[-0.01em] text-[#1d1d1f] md:text-base">
                서비스 소개
              </h2>
            </div>
            <div className="space-y-6 text-[16px] font-normal leading-[1.55] tracking-[-0.02em] text-[#4e5968] md:text-lg">
              <p>
                개발자로 취업하고 싶지만, 어디서부터 어떻게 준비해야 할지 막막한 순간이 많습니다.
                채용 공고는 넘쳐나지만 나에게 맞는 공고를 찾기는 어렵고, 포트폴리오와 이력서, 면접 준비까지 혼자 해결해야 할 일은 끝이 없습니다.
              </p>
              <p>
                쉬었음은 개발자로 취업하고 싶은 취준생들이 직접 만든 플랫폼입니다.
                취업을 준비하며 실제로 겪었던 불편함에서 출발해, 채용 공고를 찾고 준비하고 지원하는 과정을 더 쉽고 효율적으로 만들고 있습니다. 개발자 취업 준비에 필요한 것들을 한곳에서 이어갈 수 있도록 돕습니다.
              </p>
            </div>
          </div>
        </div>
        <div className="mt-16 flex flex-col overflow-hidden rounded-2xl sm:mt-24">
          {services.map((service, index) => {
            const isReversed = index % 2 === 1;

            return (
              <Link
                key={service.href}
                href={service.href}
                className={`grid w-full overflow-hidden text-[#202124] no-underline md:min-h-[360px] md:grid-cols-[minmax(0,0.48fr)_minmax(0,0.52fr)] ${service.className}`}
              >
                <div
                  className={`flex min-h-[220px] items-start px-6 py-10 md:items-center ${
                    isReversed
                      ? "min-[1296px]:pl-16 min-[1296px]:pr-[calc((100vw-1248px)/2)] md:order-2"
                      : "min-[1296px]:pl-[calc((100vw-1248px)/2)] min-[1296px]:pr-16"
                  }`}
                >
                <div className="max-w-[440px]">
                  <h3 className="m-0 text-2xl font-bold tracking-[-0.04em]">{service.name}</h3>
                  <p className="mt-2 text-[16px] font-normal leading-[26px] tracking-[-0.5px]">
                    {service.description}
                  </p>
                </div>
              </div>
                <div
                  className={`flex items-center justify-end px-6 pb-10 md:py-10 ${
                    isReversed
                      ? "min-[1296px]:pl-[calc((100vw-1248px)/2)] md:order-1 md:justify-start md:pl-6 md:pr-0"
                      : "min-[1296px]:pr-[calc((100vw-1248px)/2)] md:pl-0 md:pr-6"
                  }`}
                >
                <div className="relative aspect-[16/10] w-full max-w-[520px] overflow-hidden rounded-2xl ring-1 ring-black/5 shadow-[0_10px_30px_rgba(0,0,0,0.08)]">
                  <Image
                    src={service.image}
                    alt={service.imageAlt}
                    fill
                    placeholder="blur"
                    sizes="(max-width: 767px) calc(100vw - 48px), 520px"
                    className="object-cover object-top"
                  />
                </div>
              </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="px-6 py-24 sm:py-32" aria-labelledby="faq-heading">
        <div className="mx-auto w-full max-w-[860px]">
          <h2
            id="faq-heading"
            className="text-[36px] font-medium leading-[1.18] tracking-[-0.055em] text-[#1d1d1f]"
          >
            자주 묻는 질문(FAQ)
          </h2>

          <div className="mt-12">
            {faqs.map(({ answer, question }) => (
              <details key={question} className="group">
                <summary className="m-0 flex cursor-pointer list-none items-center justify-between gap-3 break-keep px-0.5 py-4 text-[15px] font-semibold leading-normal text-[#26313f] transition-colors hover:text-[#3182f6] group-open:text-[#3182f6] [&::-webkit-details-marker]:hidden md:py-[18px] md:text-base">
                  <span>{question}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className="size-5 shrink-0 text-[#adb5bd] transition-[transform,color] duration-200 group-open:rotate-180 group-open:text-[#3182f6]"
                  />
                </summary>
                <p className="px-0.5 pb-[18px] text-sm font-medium leading-[1.7] text-[#4e5968] md:text-[15px]">
                  {answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
