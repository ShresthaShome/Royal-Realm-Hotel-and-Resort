import { Suspense } from "react";
import SearchClient from "./SearchClient";
import Loader from "../loading";

export default function Page() {
  return (
    <Suspense fallback={<Loader />}>
      <SearchClient />
    </Suspense>
  );
}
