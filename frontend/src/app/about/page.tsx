"use client";

export default function page() {
  return (
    <main className="min-h-screen bg-white text-gray-800 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-6 border-b-2 border-emerald-600 pb-2">
          Our Story
        </h1>

        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-emerald-600 mb-4">
            A Legacy of Hospitality
          </h2>
          <p className="text-lg text-gray-700 mb-4 leading-relaxed">
            <b>The Royal Realm Hotel & Resort</b> was established in 2018 with a
            singular vision: to create a sanctuary of comfort and sophistication
            for global travelers. Founded on the principles of traditional
            hospitality, we embarked on a mission to blend timeless elegance
            with modern amenities, offering a truly distinctive stay experience.
            Our commitment goes beyond providing accommodation; we strive to
            make every guest feel a sense of home and serenity from the moment
            they arrive.
          </p>
          <p className="text-lg text-gray-700 leading-relaxed">
            Over the years, The Royal Realm has become a recognized landmark,
            known for its dedication to detail and unwavering quality. This
            foundation allows us to maintain the highest standards of
            personalized service for which we are celebrated.
          </p>
        </section>

        <hr className="my-8 border-gray-200" />

        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-emerald-600 mb-4">
            Our Commitment and Values
          </h2>
          <p className="text-lg text-gray-700 mb-4 leading-relaxed">
            Our commitment is centered on delivering uncompromising quality in
            every aspect of our operation. We believe that true luxury lies in
            thoughtful attention and genuine care. We prioritize sustainability,
            ethical operation, and positive community engagement as core values
            that shape our daily decisions.
          </p>
          <p className="text-lg text-gray-700 leading-relaxed">
            Our goal is simple: to ensure your time with us is seamless,
            enriching, and exceeds every expectation. We are dedicated to
            continuous refinement and improvement, ensuring The Royal Realm
            remains a benchmark for excellence in the hospitality sector.
          </p>
        </section>

        <hr className="my-8 border-gray-200" />

        <section>
          <h2 className="text-2xl font-semibold text-emerald-600 mb-4">
            The Perfect Location
          </h2>
          <p className="text-lg text-gray-700 leading-relaxed">
            Strategically located in the cultural and business heart of the
            city, The Royal Realm offers unparalleled access to key attractions
            while providing a peaceful escape from the urban rush. Whether your
            visit is for business or leisure, our prime positioning allows you
            to explore the local culture, dining, and commerce with ease. We
            invite you to experience the harmony of convenience and tranquility
            that defines our location.
          </p>
        </section>
      </div>
    </main>
  );
}
