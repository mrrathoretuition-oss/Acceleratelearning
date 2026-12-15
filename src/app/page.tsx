import Prospectus from "@/components/Prospectus";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function Home() {
  const store = getStore();
  return <Prospectus storage={store ? store.kind : null} />;
}
