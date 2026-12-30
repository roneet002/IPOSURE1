import type { Ipo } from "@/lib/types";
import IpoTable from "./IpoTable";

/** /open-ipos page: plain red-yellow-white table (PageHero upar hota he). */
export default function OpenIposTable({ ipos }: { ipos: Ipo[] }) {
  // Page already wraps content in container-site — table full content-width chahiye,
  // isliye yahan nested container-site nahi (warna padding double ho jaati thi).
  return (
    <div className="py-2">
      <IpoTable rows={ipos} />
    </div>
  );
}
