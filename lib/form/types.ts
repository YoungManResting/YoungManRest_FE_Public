/**
 * 폼에 배치되는 텍스트 입력 필드 한 개.
 * 폼마다 개수가 달라지므로 백엔드에서는 이 배열 전체를 JSON 컬럼 하나로 저장한다.
 */
export type FormTextField = {
  /** 응답을 저장할 때 사용하는 키. 폼 안에서 유일해야 한다. */
  key: string;
  /** 입력 필드 위에 노출되는 타이틀. */
  title: string;
  /** 타이틀 아래에 붙는 보조 설명. */
  description?: string;
  placeholder?: string;
  required?: boolean;
  /** 여러 줄 입력 여부. */
  multiline?: boolean;
};

/**
 * 폼 한 개의 정의.
 * `title`·`subtitle`·`submitLabel`은 각각의 컬럼, `fields`는 JSON 컬럼에 대응한다.
 */
export type FormDefinition = {
  /** `/form/{slug}` 경로에 사용되는 식별자. */
  slug: string;
  /** 제목 (고정 영역). */
  title: string;
  /** 부제목 (고정 영역). */
  subtitle: string;
  /** 확인 버튼에 표시할 텍스트. */
  submitLabel: string;
  fields: FormTextField[];
};
