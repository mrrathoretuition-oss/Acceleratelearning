import Prospectus from "@/components/Prospectus";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function Home() {
  const store = getStore();
  const storage = store ? store.kind : process.env.FORMS_PROVIDER === "netlify" ? "netlify" : null;
  return <Prospectus storage={storage} />;
}
