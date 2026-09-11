import { Search } from "lucide-react";

export function SearchField({
  id,
  name = "q",
  defaultValue = "",
  placeholder,
  label,
  submitLabel,
  maxLength = 100,
}: {
  id: string;
  name?: string;
  defaultValue?: string;
  placeholder: string;
  label: string;
  submitLabel: string;
  maxLength?: number;
}) {
  return (
    <>
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        name={name}
        type="text"
        defaultValue={defaultValue}
        enterKeyHint="search"
        maxLength={maxLength}
        placeholder={placeholder}
        className="h-9 w-full rounded-full border border-[#e5e8eb] bg-white px-3 pr-10 text-sm text-[#333d4b] outline-none placeholder:text-[#8b95a1] focus:border-[#3182f6]"
      />
      <button
        type="submit"
        aria-label={submitLabel}
        className="absolute right-3 top-1/2 inline-flex size-5 -translate-y-1/2 cursor-pointer items-center justify-center text-[#6b7684]"
      >
        <Search aria-hidden="true" className="size-5" />
      </button>
    </>
  );
}
