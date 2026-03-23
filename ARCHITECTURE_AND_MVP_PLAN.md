# Wedding & Event Scheduling Platform - Architectural Design & MVP Plan

## 1. System Architecture

**Microservices Architecture Diagram (Textual)**
- **Client Application (React)**: The frontend interface for both Customers and Vendors.
- **API Gateway (Nginx / Express Gateway)**: Single entry point for the frontend. Handles route dispatching, rate limiting, and attaches global headers.
- **Microservices** (communicating via HTTP/REST or a message broker like RabbitMQ for async events):
  1. **Auth Service**: Manages users, roles, and issues JWTs (Access + Refresh tokens). Data: `User` DB.
  2. **Listings Service**: Manages vendor profiles, service catalogs, pricing, and availability calendars. Data: `VendorProfile`, `Service`, `Availability` DB.
  3. **Booking Service**: Orchestrates the booking workflow (Request -> Approve -> Confirm) and enforces availability. Data: `Booking` DB.
  4. **Payment Service**: Processes payments via Stripe (or mock in MVP). Emits payment status events. Data: `Payment` DB.
  5. **Messaging Service**: Facilitates basic chat between customers and vendors using WebSockets (Socket.io). Data: `Conversation`, `Message` DB.
  6. **Notification Service**: Listens to system events (e.g., BookingRequested, MessageReceived) and sends emails/alerts. Data: Stateless.

**Event Flow Example (Booking Lifecycle)**:
1. Customer requests Booking -> `Booking Service`.
2. `Booking Service` contacts `Listings Service` to verify availability.
3. If available, creates `PENDING` booking, emits `BookingRequested` event.
4. `Notification Service` listens, notifies the Vendor.
5. Vendor approves -> `Booking Service` updates status to `APPROVED`, emits `BookingApproved` event.
6. `Payment Service` listens, generates a payment intent -> Customer pays.
7. Upon successful payment, booking status becomes `CONFIRMED`.

---

## 2. Data Model (ER Description)

Using **PostgreSQL** for relational integrity and strict structures. 

* **User**: `id` (PK), `email`, `password_hash`, `role` (enum: CUSTOMER, VENDOR), `created_at`, `updated_at`.
* **VendorProfile**: `id` (PK), `user_id` (FK -> User, One-to-One), `business_name`, `description`, `location`, `rating_avg`, `review_count`.
* **Service**: `id` (PK), `vendor_id` (FK -> VendorProfile, Many-to-One), `category` (enum: Photography, Catering, etc.), `name`, `description`, `base_price`.
* **Availability**: `id` (PK), `vendor_id` (FK -> VendorProfile), `date` (Date), `is_booked` (Boolean).
* **Booking**: `id` (PK), `customer_id` (FK -> User), `vendor_id` (FK -> VendorProfile), `service_id` (FK -> Service), `date`, `status` (enum: PENDING, APPROVED, CONFIRMED, REJECTED, CANCELLED), `total_price`.
* **Payment**: `id` (PK), `booking_id` (FK -> Booking, One-to-One), `amount`, `status` (enum: PENDING, COMPLETED, FAILED), `stripe_payment_intent_id`.
* **Review**: `id` (PK), `booking_id` (FK -> Booking, One-to-One), `customer_id` (FK -> User), `vendor_id` (FK -> VendorProfile), `rating` (1-5), `comment`.
* **Conversation**: `id` (PK), `customer_id` (FK -> User), `vendor_id` (FK -> VendorProfile).
* **Message**: `id` (PK), `conversation_id` (FK -> Conversation), `sender_id` (FK -> User), `content`, `timestamp`.

---

## 3. API Design (REST)

### Auth Service (Port 3001)
- `POST /auth/register` - `{ email, password, role }` -> `{ user, accessToken, refreshToken }` (Public)
- `POST /auth/login` - `{ email, password }` -> `{ accessToken, refreshToken }` (Public)
- `POST /auth/refresh` - `{ refreshToken }` -> `{ accessToken }` (Public)

### Listings Service (Port 3002)
- `GET /vendors` - Query `?category=&location=&minPrice=&maxPrice=` -> `[ { vendor_list } ]` (Public)
- `GET /vendors/:id` - -> `{ vendor, services, availability }` (Public)
- `POST /vendors/services` - `{ category, name, description, basePrice }` -> `{ service }` (Auth: Vendor)
- `POST /vendors/availability` - `{ date, isBooked }` -> `{ availability }` (Auth: Vendor)

### Booking Service (Port 3003)
- `POST /bookings` - `{ vendorId, serviceId, date }` -> `{ booking }` (Auth: Customer)
- `GET /bookings` - Query `?role=customer|vendor` -> `[ { list_of_bookings } ]` (Auth: Target User)
- `PATCH /bookings/:id/status` - `{ status }` -> `{ booking }` (Auth: Vendor [Approve/Reject] or Customer [Cancel])

### Payment Service (Port 3004)
- `POST /payments/create-intent` - `{ bookingId }` -> `{ clientSecret }` (Auth: Customer)
- `POST /payments/webhook` - Stripe payload -> `200 OK` (Public webhook signature verified)

### Messaging Service (Port 3005)
- `GET /messages/conversations` - -> `[ { conversations } ]` (Auth: User)
- `GET /messages/:conversationId` - -> `[ { messages } ]` (Auth: User in conversation)
- `POST /messages` - `{ conversationId, content }` -> `{ message }` (Auth: User in conversation)

---

## 4. UI Wireframe Plan (Textual)

- **Login/Signup Screen**: Standard form with Role Switcher (Customer vs. Vendor).
- **Home/Search Page (Customer)**: Hero section with comprehensive search bar (Category, Date, Location). Highlighted "Top Rated Vendors" grid below.
- **Vendor Listing/Search Results**: Sidebar mapping to API filters. Main view contains vendor cards displaying cover image, rating, base price, and location.
- **Vendor Profile Page**: Public vendor view. Shows bio, portfolio images, table of services. Embedded interactive Availability Calendar. Fixed "Request to Book" CTA panel.
- **Booking Flow**: Stepper checkout. 1) Select Service. 2) Pick Date. 3) Add Event Details. 4) Submit Request (No charge yet).
- **Dashboard (Customer)**: Tabs: "My Bookings" (Tracking Pending/Approved/Confirmed statuses), "My Reviews", and "Messages".
- **Dashboard (Vendor)**: Priority view of "Incoming Requests". Tabs for "Availability Manager" (calendar UI to block dates), "Services Config", and "Earnings".
- **Messaging Interface**: Split-pane view. Conversations list on the left, active WebSocket chat history on the right.

---

## 5. Phase-wise Development Plan

### Phase 1 MVP (Strict Minimal) - Weeks 1-6
* **Week 1**: Architecture setup. Docker Compose configurations for PostgreSQL and Base Node.js services. Core Auth Service implementation.
* **Week 2**: Listings Service & Frontend Scaffolding. DB migrations for VendorProfiles and Services. Vendor search/listings UI built in React.
* **Week 3**: Booking Service & Availability. Core conflict detection logic. Dashboard UI (Customer/Vendor) to view and approve strings of bookings.
* **Week 4**: Payment Integration. Setup Stripe Test Mode. Add Payment Intents to the Booking Flow (after Vendor Approval).
* **Week 5**: Messaging Service. Implement Socket.io in existing Node.js setup. React real-time chat UI integration.
* **Week 6**: End-to-End Testing. Bug fixes. Final MVP deployment pipeline using Docker Compose.

### Phase 2 (Scaling & Intelligence)
* **Advanced Payments**: Implement Stripe Connect for complex vendor payouts and partial up-front escrow holding.
* **Analytics**: Vendor dashboards showing page views, booking conversion rates, and revenue charting.
* **Calendar Sync**: Google Calendar API integration to auto-block Vendor Availability dates.
* **AI Matchmaking**: Recommendation engine matching users to vendors based on browsing patterns and budget inputs.
* **Mobile Ecosystem**: Launching React Native apps.

---

## 6. Starter Code Snippets

### 1. Auth (JWT Generation & Validation)
```javascript
// auth-service/controllers/auth.js
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const User = require('../models/User'); // assumed Sequelize

const generateTokens = (user) => {
  const accessToken = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ id: user.id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }
    const tokens = generateTokens(user);
    res.json(tokens);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
```

### 2. Listings Fetch API (Dynamic Filters)
```javascript
// listings-service/controllers/vendors.js
const { VendorProfile, Service } = require('../models');
const { Op } = require('sequelize');

exports.getVendors = async (req, res) => {
  try {
    const { category, location, minPrice, maxPrice } = req.query;
    
    let serviceFilter = {};
    if (category) serviceFilter.category = category;
    if (minPrice || maxPrice) {
        serviceFilter.base_price = { 
            ...(minPrice && { [Op.gte]: minPrice }), 
            ...(maxPrice && { [Op.lte]: maxPrice }) 
        };
    }

    const vendors = await VendorProfile.findAll({
      where: location ? { location: { [Op.iLike]: \`%\${location}%\` } } : {},
      include: [{
        model: Service,
        where: Object.keys(serviceFilter).length ? serviceFilter : undefined,
        required: Object.keys(serviceFilter).length > 0 // forces INNER JOIN if filtering by service
      }]
    });
    
    res.json(vendors);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
```

### 3. Booking Creation Pipeline
```javascript
// booking-service/controllers/booking.js
const { Booking, Availability } = require('../models');

// Step 1: Customer requests booking
exports.createBooking = async (req, res) => {
  try {
    const { vendorId, serviceId, date } = req.body;
    const customerId = req.user.id; // Decoded from JWT

    // Conflict detection: verify vendor hasn't blocked the date
    const availability = await Availability.findOne({ 
        where: { vendor_id: vendorId, date } 
    });

    if (availability && availability.is_booked) {
        return res.status(400).json({ error: 'Vendor is not available on this date' });
    }

    const booking = await Booking.create({
        customer_id: customerId, vendor_id: vendorId, service_id: serviceId, 
        date, status: 'PENDING'
    });

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Step 2: Vendor Approves Booking
exports.approveBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const vendorId = req.user.id; 

    const booking = await Booking.findOne({ where: { id, vendor_id: vendorId } });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    
    if (booking.status !== 'PENDING') {
        return res.status(400).json({ error: 'Only pending bookings can be approved' });
    }

    booking.status = 'APPROVED';
    await booking.save();

    // Mark calendar as booked to prevent double booking
    await Availability.upsert({
        vendor_id: vendorId,
        date: booking.date,
        is_booked: true
    });

    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
```
