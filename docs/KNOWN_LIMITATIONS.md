# Known limitations

- **One slot per booking** – a customer books one hour at a time; multi-hour bookings need several bookings.
- **Payments run in Razorpay test mode** (or mock mode locally without keys). No refunds are issued when a paid booking is cancelled.
- **Pending bookings expire after 10 minutes** – expiry is evaluated lazily when availability or bookings are requested, not by a background job.
- **No image upload** – turf images are added as URLs.
- **No email/SMS notifications** for bookings.
- **Turf deletion** does not remove or block existing bookings for that turf.
- **Admin accounts are seeded** with `npm run seed:admin`; there is no UI to create admins.
- **Basic automated testing** – workflows are covered by the Postman collection and the double-booking script, not a full unit-test suite.
