"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

const faqs = [
  {
    question: "Can I cancel or modify my reservation online?",
    answer:
      "Yes. Guests can cancel or reschedule their bookings directly from the My Bookings page, subject to the cancellation policy associated with the reservation.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We accept major credit and debit cards, mobile payments, and international payment gateways. Corporate and bulk bookings may request invoice-based payment.",
  },
  {
    question: "Is breakfast included in the room price?",
    answer:
      "Some room packages include complimentary breakfast. The inclusion will be clearly mentioned during booking and in the booking details.",
  },
  {
    question: "Do you offer airport pickup and drop services?",
    answer:
      "Airport transfers are available upon request for an additional charge. You can mention the requirement in special notes while booking.",
  },
  {
    question: "Is my payment information secure?",
    answer:
      "Yes, all transactions are encrypted and securely processed through trusted PCI-compliant providers.",
  },
  {
    question: "How can hotel staff manage bookings?",
    answer:
      "Staff members can log into the admin dashboard to approve, modify, or cancel bookings, assign rooms, and manage guest details.",
  },
  {
    question: "What is the check-in and check-out time?",
    answer:
      "Standard check-in starts at 2 PM and check-out is until 11 AM. Early check-in or late check-out requests depend on availability.",
  },
  {
    question: "Can guests leave reviews after staying?",
    answer:
      "Guests may submit reviews and ratings only after their stay has been completed and verified through their booking history.",
  },
  {
    question: "Do you support corporate or long-term stay discounts?",
    answer:
      "Yes. Discounts for long stays and corporate partners are available upon request and depend on duration and room type.",
  },
];

export default function page() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <main className="min-h-screen bg-gray-50 pt-8 pb-16 px-6 text-gray-800">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-extrabold text-center text-emerald-600 mb-6">
          Frequently Asked Questions
        </h1>
        <p className="text-center text-gray-600 mb-12">
          Find answers to common questions about our hotel, management, and
          more.
        </p>

        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className="bg-white rounded-xl shadow-md hover:shadow-lg transition overflow-hidden"
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex justify-between items-center px-6 py-4 text-left cursor-pointer"
              >
                <h2 className="text-lg font-semibold text-gray-800">
                  {faq.question}
                </h2>
                {openIndex === i ? (
                  <ChevronUp className="text-rose-600 w-5 h-5" />
                ) : (
                  <ChevronDown className="text-rose-600 w-5 h-5" />
                )}
              </button>

              {openIndex === i && (
                <div className="px-6 pb-5 text-gray-600 border-t border-gray-100">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
