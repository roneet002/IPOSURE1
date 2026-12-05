import type { Ipo } from "@/lib/types";
import IpoTable from "./IpoTable";

/** /upcoming-ipos page: table with Notify Me buttons. */
export default function UpcomingCards({ ipos }: { ipos: Ipo[] }) {
  return (
    <div className="container-site py-8">
      <IpoTable rows={ipos} />
    </div>
  );
}
