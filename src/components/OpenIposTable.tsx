import type { Ipo } from "@/lib/types";
import IpoTable from "./IpoTable";

/** /open-ipos page: plain red-yellow-white table (PageHero upar hota he). */
export default function OpenIposTable({ ipos }: { ipos: Ipo[] }) {
  return (
    <div className="container-site py-8">
      <IpoTable rows={ipos} />
    </div>
  );
}
