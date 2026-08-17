import { CommunityPostSections } from "@/components/community/community-post-sections";
import { WebviewCommunityShell } from "@/components/community/webview-community-shell";

export default function WebviewCommunityPageRoute() {
  return (
    <WebviewCommunityShell>
      <CommunityPostSections categoryLabel="전체" communityPath="/webview/community" edgeToEdge />
    </WebviewCommunityShell>
  );
}
