export const CODE_EXECUTION_SOURCE_MAX_BYTES = 256 * 1024;
export const CODE_EXECUTION_INPUT_MAX_BYTES = 256 * 1024;

export function utf8ByteLength(value: string) {
  return new TextEncoder().encode(value).byteLength;
}

export function codeExecutionPayloadError({
  sourceCode,
  standardInput,
}: {
  sourceCode: string;
  standardInput: string;
}) {
  if (utf8ByteLength(sourceCode) > CODE_EXECUTION_SOURCE_MAX_BYTES) {
    return "소스 코드는 256 KiB 이하여야 합니다.";
  }
  if (utf8ByteLength(standardInput) > CODE_EXECUTION_INPUT_MAX_BYTES) {
    return "표준 입력은 256 KiB 이하여야 합니다.";
  }
  return null;
}
