import type { Ipo } from "@/lib/types";
import IpoTable from "./IpoTable";

/** /recently-listed page: listed IPOs table. */
export default function RecentlyListedTable({ ipos }: { ipos: Ipo[] }) {
  return (
    <div className="container-site py-8">
      <IpoTable rows={ipos} />
    </div>
  );
}
