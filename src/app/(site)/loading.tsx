import { PageLoader } from "@/components/layout/PageLoader";

export default function Loading() {
  return (
    <div className="page-loader-shell page-loader-shell--in fixed inset-0 z-[90]">
      <PageLoader />
    </div>
  );
}
