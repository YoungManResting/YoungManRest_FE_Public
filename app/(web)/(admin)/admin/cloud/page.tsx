import { CloudArchitecture, type CloudTopology } from "@/components/admin/cloud-architecture";
import cloudTopology from "@/lib/admin/cloud-topology.json";

export default function AdminCloudPage() {
  return <CloudArchitecture topology={cloudTopology as unknown as CloudTopology} />;
}
