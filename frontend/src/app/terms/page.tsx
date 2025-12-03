export default function page() {
  return (
    <main className="min-h-screen bg-gray-50 text-gray-800 pb-16 pt-8 px-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-extrabold text-emerald-600 mb-6 text-center">
          Terms & Conditions
        </h1>
        <p className="text-center text-gray-600 mb-10">
          By using our website, booking a room, or staying at our hotel, you
          agree to the terms and conditions outlined below.
        </p>

        <section className="space-y-6">
          <div>
            <h2 className="text-2xl font-semibold mb-2 text-gray-900">
              1. General Information
            </h2>
            <p className="text-gray-700 leading-relaxed">
              These Terms and Conditions govern all hotel reservations and
              website usage. We reserve the right to update these terms at any
              time without prior notice. Continued use of our services implies
              acceptance of any changes.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-2 text-gray-900">
              2. Booking Policy
            </h2>
            <p className="text-gray-700 leading-relaxed">
              Reservations may be made through our website or by contacting the
              hotel directly. Guests are responsible for providing accurate
              personal and payment details. A reservation is confirmed only
              after receiving a booking confirmation email or message from the
              hotel.
            </p>
            <p className="text-gray-700 leading-relaxed mt-2">
              The hotel may cancel any reservation if false or incomplete
              information is provided or in cases of suspected fraud.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-2 text-gray-900">
              3. Check-In & Identification
            </h2>
            <p className="text-gray-700 leading-relaxed">
              Check-in requires a valid government-issued ID and the original
              payment card if applicable. Early check-ins are subject to
              availability and may incur additional charges. Guests must be at
              least 18 years old to make a reservation or check in.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-2 text-gray-900">
              4. Pricing & Payment
            </h2>
            <p className="text-gray-700 leading-relaxed">
              Room prices are listed in the local currency and may change based
              on demand, availability, or promotional offers. Additional charges
              may apply for extra guests, services, or amenities. Full or
              partial prepayment may be required depending on the booking type.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-2 text-gray-900">
              5. Cancellations & No-Show Policy
            </h2>
            <p className="text-gray-700 leading-relaxed">
              Cancellation rules vary depending on the room type and rate
              selected during booking. No-shows may result in full or partial
              charges as per our cancellation policy. Failure to arrive without
              notice will be treated as a no-show and may void refund
              eligibility.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-2 text-gray-900">
              6. Guest Responsibilities & Conduct
            </h2>
            <p className="text-gray-700 leading-relaxed">
              Guests are expected to maintain respectful conduct and follow
              hotel rules. Any illegal, disruptive, or damaging behavior may
              result in removal from the property without refund. Guests are
              liable for any damages caused to hotel property, furniture, or
              equipment.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-2 text-gray-900">
              7. Personal Belongings & Security
            </h2>
            <p className="text-gray-700 leading-relaxed">
              The hotel is not responsible for loss, theft, or damage of
              personal items during your stay. Guests are encouraged to store
              valuables in designated secure storage or safes if provided.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-2 text-gray-900">
              8. Website Usage & Intellectual Property
            </h2>
            <p className="text-gray-700 leading-relaxed">
              All content, text, images, and branding on this website are the
              property of the hotel. Users may not copy, modify, publish, or
              reuse website content without written permission from the hotel.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-2 text-gray-900">
              9. Limitation of Liability
            </h2>
            <p className="text-gray-700 leading-relaxed">
              The hotel is not responsible for delays, service interruptions, or
              losses caused by external factors such as weather, government
              restrictions, technical issues, or third-party services. Maximum
              liability for any claim shall not exceed the total amount paid for
              the reservation.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-2 text-gray-900">
              10. Contact Us
            </h2>
            <p className="text-gray-700 leading-relaxed">
              For questions or concerns regarding these Terms and Conditions,
              please reach us via the{" "}
              <a
                href="/contact"
                className="text-indigo-600 hover:underline ml-1"
              >
                Contact Page
              </a>
              .
            </p>
          </div>
        </section>

        <p className="text-center text-gray-500 text-sm mt-12">
          Last updated on December 2025.
        </p>
      </div>
    </main>
  );
}
