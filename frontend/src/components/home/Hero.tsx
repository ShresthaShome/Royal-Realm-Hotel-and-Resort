import Link from "next/link";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";

export default function Hero() {
  const router = useRouter();

  return (
    <section className="relative w-full h-[90vh] overflow-hidden">
      <video
        className="hidden sm:block absolute inset-0 w-full h-full object-cover"
        src="https://core.dhakaregency.com/folders/hero-banner/files/Video-for-Website-(Horizontal)-@-DHAKA-REGENCY-01_1719834725029.webm"
        autoPlay
        loop
        muted
      />

      <video
        className="block sm:hidden absolute inset-0 w-full h-full object-cover"
        src="https://core.dhakaregency.com/folders/video/files/Vertical-Video_1719465753461.webm"
        autoPlay
        loop
        muted
      />

      <div className="absolute inset-0 bg-black/50 z-10"></div>

      <div className="absolute z-20 top-1/2 left-6 sm:left-10 transform -translate-y-1/2 flex flex-col items-center w-full">
        <h1 className="text-white font-bold text-xl sm:text-3xl lg:text-5xl leading-tight">
          Ullas Shome's Hotel & Resort
        </h1>

        <p className="text-white mt-3 text-sm sm:text-lg">
          Shantikunjo Road, Tangail 1900, Bangladesh
        </p>

        <div className="flex flex-wrap mt-4 gap-4 text-white text-sm underline">
          <Link href="tel:01712121212" className="cursor-pointer">
            +8801712121212
          </Link>

          <Link
            href="https://www.google.com/maps/place/Sheikh+Russel+Hall,+MBSTU/@24.230829,89.8949352,14z/data=!4m6!3m5!1s0x39fdfba9ee19bb87:0x5e717d4d2273d19a!8m2!3d24.2399392!4d89.8919786!16s%2Fg%2F11pw1rk2km?entry=ttu&g_ep=EgoyMDI1MTExOC4wIKXMDSoASAFQAw%3D%3D"
            target="_blank"
            className="cursor-pointer"
            rel="noreferrer"
          >
            Location
          </Link>

          <Link href="/contact" className="cursor-pointer">
            Contact Us
          </Link>
        </div>

        <Button
          onClick={() => router.push("/rooms")}
          className="mt-6 bg-indigo-600 px-6 py-2 rounded-md font-semibold hover:bg-emerald-500 hover:cursor-pointer text-white transition w-40 h-12"
        >
          Book Now
        </Button>
      </div>
    </section>
  );
}
