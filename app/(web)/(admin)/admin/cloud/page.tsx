import type { Metadata } from "next";

import { CloudArchitecture, type CloudTopology } from "@/components/admin/cloud-architecture";
import cloudTopology from "@/lib/admin/cloud-topology.json";

export const metadata: Metadata = {
  title: "클라우드 - 관리자 페이지 - 쉬었음.com",
};

export default function AdminCloudPage() {
  return <CloudArchitecture topology={cloudTopology as unknown as CloudTopology} />;
}
