/** 폼 페이지와 관리자 폼 제작 화면이 같은 모습을 갖도록 공유하는 클래스 이름. */

export const FORM_TITLE_CLASS_NAME =
  "m-0 text-[34px] font-semibold leading-[1.22] tracking-[-0.015em] text-[#0d0d0d] max-[480px]:text-[27px]";
export const FORM_SUBTITLE_CLASS_NAME =
  "mt-5 text-[15px] leading-[1.65] text-[rgba(13,13,13,0.62)]";
export const FORM_BODY_CLASS_NAME = "mt-11 flex flex-col gap-7";
export const FORM_SECTION_LABEL_CLASS_NAME =
  "text-[13px] font-bold leading-5 text-[rgba(13,13,13,0.45)]";
export const FORM_DIVIDER_CLASS_NAME = "border-t border-[rgba(13,13,13,0.1)]";

export const FIELD_CLASS_NAME = "flex flex-col";
export const FIELD_PAIR_CLASS_NAME =
  "grid grid-cols-2 gap-5 max-[560px]:grid-cols-1";
export const FIELD_LABEL_CLASS_NAME =
  "text-[14px] font-medium leading-5 text-[#0d0d0d] [word-break:keep-all]";
export const FIELD_REQUIRED_MARK_CLASS_NAME =
  "ml-0.5 text-[rgba(13,13,13,0.62)]";
export const FIELD_DESCRIPTION_CLASS_NAME =
  "mt-1.5 text-[13px] leading-[1.55] text-[rgba(13,13,13,0.52)]";

const CONTROL_CLASS_NAME =
  "mt-2.5 w-full rounded-lg border bg-white px-3.5 text-[15px] leading-6 text-[#0d0d0d] outline-0 transition-colors duration-150 placeholder:text-[rgba(13,13,13,0.34)]";
export const FIELD_INPUT_CLASS_NAME = `${CONTROL_CLASS_NAME} h-12 py-0`;
export const FIELD_TEXTAREA_CLASS_NAME = `${CONTROL_CLASS_NAME} min-h-[132px] resize-y py-3`;
export const FIELD_IDLE_CLASS_NAME =
  "border-[rgba(13,13,13,0.18)] focus:border-[#0d0d0d]";
export const FIELD_INVALID_CLASS_NAME =
  "border-red-400 focus:border-red-500";
export const FIELD_ERROR_TEXT_CLASS_NAME =
  "mt-2 text-[12.5px] leading-5 text-red-500";

export const CHECKBOX_LABEL_CLASS_NAME =
  "inline-flex cursor-pointer items-center gap-2 text-[14px] font-medium leading-5 text-[#0d0d0d]";
export const CHECKBOX_CLASS_NAME =
  "size-[17px] cursor-pointer accent-[#0d0d0d]";

export const PRIMARY_BUTTON_CLASS_NAME =
  "inline-flex h-12 min-w-[132px] cursor-pointer items-center justify-center self-start rounded-full border-0 px-8 text-[15px] font-semibold leading-6 text-white transition-colors duration-200 ease-out";
export const PRIMARY_BUTTON_READY_CLASS_NAME =
  "bg-[#0d0d0d] hover:bg-[#3c3c3c]";
export const PRIMARY_BUTTON_IDLE_CLASS_NAME = "bg-[rgba(13,13,13,0.28)]";
export const SECONDARY_BUTTON_CLASS_NAME =
  "inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 self-start rounded-full border border-[rgba(13,13,13,0.18)] bg-white px-6 text-[14px] font-semibold leading-5 text-[#0d0d0d] transition-colors duration-150 hover:bg-[rgba(13,13,13,0.04)]";
export const TEXT_BUTTON_CLASS_NAME =
  "inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-1.5 text-[13px] font-semibold leading-5 text-[rgba(13,13,13,0.52)] transition-colors hover:text-red-600 disabled:cursor-not-allowed disabled:text-[rgba(13,13,13,0.28)] disabled:hover:text-[rgba(13,13,13,0.28)]";
