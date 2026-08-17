import { CommunityPostSections } from "@/components/community/community-post-sections";
import { CommunityShell } from "@/components/community/webview/community-shell";

export default function WebviewCommunityPageRoute() {
  return (
    <CommunityShell>
      <CommunityPostSections categoryLabel="전체" communityPath="/webview/community" edgeToEdge />
    </CommunityShell>
  );
}
