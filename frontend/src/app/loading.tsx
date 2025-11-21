import { Loader2 } from "lucide-react";

export default function Loader() {
  return (
    <div className="flex flex-col items-center justify-center h-screen text-center gap-3">
      <div className="flex flex-col items-center justify-center h-screen text-center gap-3">
        <Loader2 className="h-10 w-10 text-emerald-600 animate-spin" />
        <p className="text-gray-700 font-medium">Loading... Please wait!</p>
      </div>
    </div>
  );
}
