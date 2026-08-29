import { CommunityWriteForm } from "@/components/community/community-write-form";
import { getCommunityBoards } from "@/lib/community/server-api";

export default async function CommunityWritePage() {
  const boards = await getCommunityBoards();

  return (
    <>
      <h1 className="text-[34px] font-bold leading-tight tracking-[-0.03em] text-[#1d1d1f]">
        게시글 작성
      </h1>

      <CommunityWriteForm boards={boards} />
    </>
  );
}
