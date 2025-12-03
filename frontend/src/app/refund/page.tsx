export default function page() {
  return (
    <main className="min-h-screen bg-gray-50 text-gray-800 pb-16 pt-8 px-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-extrabold text-emerald-600 mb-6 text-center">
          Refund & Cancellation Policy
        </h1>
        <p className="text-center text-gray-600 mb-10">
          Please review our policy carefully before making or modifying a hotel
          reservation.
        </p>

        <section className="space-y-6">
          <div>
            <h2 className="text-2xl font-semibold mb-2 text-gray-900">
              1. Reservation Cancellation
            </h2>
            <p className="text-gray-700 leading-relaxed">
              Guests may cancel their reservation free of charge up to{" "}
              <b>48 hours before the scheduled check-in time</b>. Cancellations
              made within 48 hours may incur a cancellation fee equal to{" "}
              <b>the first night’s stay</b>.
            </p>
            <p className="text-gray-700 leading-relaxed mt-2">
              To cancel a reservation, please visit the{" "}
              <a
                href="/my-bookings"
                className="text-indigo-600 hover:underline"
              >
                My Bookings
              </a>{" "}
              page or contact our support team.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-2 text-gray-900">
              2. Refund Eligibility
            </h2>
            <p className="text-gray-700 leading-relaxed">
              Refunds are applicable under the following circumstances:
            </p>
            <ul className="list-disc list-inside text-gray-700 ml-4 mt-2 space-y-1">
              <li>
                Reservation cancelled within the allowed cancellation window
              </li>
              <li>
                Payment deducted but reservation not confirmed due to a system
                error
              </li>
              <li>
                Room unavailable upon arrival due to unforeseen circumstances
              </li>
              <li>Duplicate payments or system transaction failures</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-2">
              Approved refunds will be processed within <b>5–7 business days</b>{" "}
              to the original payment method.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-2 text-gray-900">
              3. Non-Refundable Situations
            </h2>
            <p className="text-gray-700 leading-relaxed">
              Refunds will not be provided for the following situations:
            </p>
            <ul className="list-disc list-inside text-gray-700 ml-4 mt-2 space-y-1">
              <li>
                Guests cancelling within 48 hours of check-in (unless eligible)
              </li>
              <li>No-shows or failure to arrive without prior notice</li>
              <li>
                Early departure after check-in (unused nights are
                non-refundable)
              </li>
              <li>
                Booking made under non-refundable promotional rates or offers
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-2 text-gray-900">
              4. Reservation Modifications (Rescheduling)
            </h2>
            <p className="text-gray-700 leading-relaxed">
              Guests may request a date change subject to room availability and
              price differences. Modification requests must be submitted{" "}
              <b>at least 24 hours before check-in</b>.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-2 text-gray-900">
              5. Payment Reversals
            </h2>
            <p className="text-gray-700 leading-relaxed">
              If you paid online (card, mobile banking), refunds will be issued
              through the same channel. Cash payments may be refunded as store
              credit or offered as a discount on future stays.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-2 text-gray-900">
              6. Booking Disputes or Issues
            </h2>
            <p className="text-gray-700 leading-relaxed">
              If you encounter issues with your booking, please contact us
              within <b>12 hours of check-in</b> for verification. We aim to
              resolve disputes promptly and fairly.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-2 text-gray-900">
              7. Changes to This Policy
            </h2>
            <p className="text-gray-700 leading-relaxed">
              We reserve the right to modify this policy at any time. Updates
              will be posted on this page with a new revision date.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-2 text-gray-900">
              8. Contact Us
            </h2>
            <p className="text-gray-700 leading-relaxed">
              For policy-related questions, please reach us via the{" "}
              <a href="/contact" className="text-indigo-600 hover:underline">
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
