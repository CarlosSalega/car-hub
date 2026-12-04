import { ShowroomHeaderSkeleton } from "@/components/public/ShowroomHeaderSkeleton";
import { SquareLoader } from "@/components/ui/square-loader";

/**
 * The loading state of the public routes (S7/T7). The header lives inside each
 * page rather than in a shared layout, so navigating unmounts it and mounts it
 * again; the skeleton keeps its shape, at its real heights, so nothing moves
 * when the page arrives. It is a flow container, not a `fixed inset-0` overlay:
 * blocking and blurring the page for a wait this short makes it feel longer.
 */
export default function PublicLoading() {
  return (
    <div className="bg-background flex min-h-screen flex-col">
      <ShowroomHeaderSkeleton />

      <div className="flex flex-1 items-center justify-center">
        <SquareLoader />
      </div>
    </div>
  );
}
