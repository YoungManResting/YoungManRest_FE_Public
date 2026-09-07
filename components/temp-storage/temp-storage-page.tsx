"use client";

import { useState } from "react";
import { Archive } from "lucide-react";

import { Modal } from "@/components/ui/modal";
import { PasswordKeypad } from "@/components/ui/password-keypad";

const STORAGE_COUNT = 20;

export function TempStoragePage() {
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  return (
    <>
      <section className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <h1 className="text-2xl font-bold tracking-[-0.03em] text-[#171717]">
          임시 보관함
        </h1>
        <p className="mt-2 text-sm text-[#737373]">
          입장할 보관함을 선택해주세요.
        </p>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: STORAGE_COUNT }, (_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setIsPasswordModalOpen(true)}
              className="group flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border border-[#e5e5e5] bg-white text-[#525252] transition-colors hover:border-[#a3a3a3] hover:bg-[#fafafa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
            >
              <Archive
                className="size-7 transition-transform group-hover:-translate-y-0.5"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <span className="mt-3 text-sm font-medium">보관함 {index + 1}</span>
            </button>
          ))}
        </div>
      </section>

      <Modal
        open={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        title="보관함 입장"
        widthClassName="max-w-[400px]"
      >
        <PasswordKeypad
          className="mx-auto"
          onSubmit={() => setIsPasswordModalOpen(false)}
        />
      </Modal>
    </>
  );
}
