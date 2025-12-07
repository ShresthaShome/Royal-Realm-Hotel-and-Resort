# Royal Realm Hotel & Resort – Web Application

A modern, luxury-themed hotel web application built with **Next.js 15**, **TypeScript**, **Tailwind CSS**, and additional tools. This project simulates a complete hotel booking experience — from browsing rooms and suites to making reservations, managing bookings, and viewing offers and amenities.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Pages](#pages)
- [Deployment](#deployment)
- [Installation](#installation)
- [Usage](#usage)
- [License](#license)

## Features

- **Home Page:** Hero section, luxury hotel intro, featured rooms, guest testimonials, booking CTA.
- **Rooms & Suites:** View rooms, pricing, amenities list, image gallery, and booking button on each room.
- **Booking System:** Select dates, guest count, view price breakdown, confirm bookings.
- **User Authentication:** Register/Login, user profile, booking history, update profile data.
- **Reviews & Testimonials:** Guest review list and ability to submit reviews (mock form).
- **Amenities:** Spa, pool, gym, restaurant, conference hall, free Wi-Fi, parking.
- **Contact & Support:** Contact form, location map, phone, email, FAQs.
- **Responsive Design:** Fully mobile-friendly with smooth UI and animations.

## Tech Stack

- **Frontend:** Next.js 15 (App Router), TypeScript, React
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **Icons:** Lucide-react
- **Forms:** Custom UI components
- **State Management:** useState & useEffect hooks
- **API Call:** Axios

## Project Structure

/app
/about
/rooms
/booking
/user
/contact
/faq
/terms
/privacy-policy
/refund-policy

/components
/ui (Reusable components: Button, Carousel, Checkbox, Input-OTP)

/public
/images

## Pages

| Page                     | Features                                                |
| ------------------------ | ------------------------------------------------------- |
| Home                     | Hero, featured rooms, offers, testimonials, booking CTA |
| Rooms                    | Pricing, amenities, gallery, room details               |
| Booking                  | Date selection, guest count, price summary              |
| User Profile             | View & manage bookings, update info                     |
| Contact                  | Form, map & details                                     |
| FAQ                      | Booking & stay related questions                        |
| Terms / Privacy / Refund | Hotel policies                                          |

## Deployment

Only Frontend: [https://royal-realm-hotel.vercel.app/](https://royal-realm-hotel.vercel.app/)

## Installation

1. Clone the repository

```
git clone https://github.com/ShresthaShome/Royal-Realm-Hotel-and-Resort.git
cd Royal-Realm-Hotel-and-Resort/backend
```

2. Install dependencies

```
composer install
```

3. Run development server

```
php artisan serve
```

4. After this you only need to visit frontend at deployed website [https://royal-realm-hotel.vercel.app/](https://royal-realm-hotel.vercel.app/). That's all.

## Usage

- Browse rooms, view amenities, and check offers.
- Login/Register to manage bookings.
- Make reservations and download invoices.
- Submit feedback and contact support.

Future Improvements:

- Real backend integration
- Payment gateway (Stripe, PayPal)
- Admin dashboard
- Multi-language support
- Notifications & WhatsApp booking

## License

This project is open-source and available under the MIT License.

Developed with ❤️ by **Shrestha Shome Ullas** ✨
