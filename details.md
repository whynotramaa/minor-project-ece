# WANDR — User Data Requirements

---

# 1. Traveller Data Requirements

## 1.1 Basic Profile (Mandatory)
- Full Name
- Email
- Phone Number
- Password (handled via auth system)
- Profile Photo (optional)

---

## 1.2 Personal Details
- Date of Birth / Age
- Gender (optional)
- Nationality
- ID Proof Type (Aadhar / Passport / PAN)
- ID Number

---

## 1.3 Travel Preferences
- Dietary Preference:
  - Veg
  - Non-veg
  - Jain
  - Vegan
- Preferred Cuisines
- Budget Range:
  - Budget
  - Mid-range
  - Premium
- Travel Style:
  - Luxury
  - Backpacking
  - Family
  - Adventure
  - Couple
- Accommodation Preference:
  - Hotel
  - Hostel
  - Resort
  - Homestay
- Flight Preference:
  - Economy
  - Business

---

## 1.4 Group Details (Per Booking)
- Number of Travellers
- Traveller List:
  - Name
  - Age
  - Gender
- Relationship Type:
  - Solo
  - Couple
  - Family
  - Friends

---

## 1.5 Trip-Specific Inputs
- Travel Dates
- Pickup Location:
  - Airport
  - Railway Station
  - Custom Location
- Special Requests:
  - Early Check-in
  - Late Checkout
  - Dietary Restrictions
  - Accessibility Needs

---

## 1.6 Health & Safety (Optional)
- Medical Conditions (optional)
- Emergency Contact:
  - Name
  - Phone Number
  - Relation

---

## 1.7 Payments & Billing
- Payment Method:
  - UPI
  - Card
- Billing Name
- Billing Address
- GST Number (optional)

---

## 1.8 Engagement Data (System Generated)
- Wishlist
- Previous Trips
- Reviews & Ratings
- Search History

---

## 1.9 Data Collection Phases

### Phase 1 — Signup
- Name
- Email
- Phone

### Phase 2 — Profile Enrichment
- Preferences
- Travel Style
- Dietary

### Phase 3 — Booking
- Group Details
- ID Proof
- Special Requests

---

# 2. Agent Data Requirements

## 2.1 Personal Identity (KYC Core)
- Full Name
- Date of Birth
- Phone Number
- Email
- Profile Photo

---

## 2.2 Business Details
- Agency Name
- Business Type:
  - Individual
  - Company
  - Partnership
- Years in Business
- Business Description
- Office Address

---

## 2.3 Government & Legal
- PAN Number
- GST Number (optional but recommended)
- Business Registration Number (if applicable)

---

## 2.4 KYC Documents (Uploads)
- PAN Card (Front Image)
- Profile Photo
- Agency Logo
- Business Proof (optional)

---

## 2.5 Banking & Payouts
- Account Holder Name
- Bank Account Number
- IFSC Code
- Bank Name
- UPI ID (backup payout method)

---

## 2.6 Platform Identity (Public Profile)
- Display Name
- Bio / About Section
- Specializations:
  - Domestic
  - International
  - Honeymoon
  - Adventure
  - Luxury
- Languages Spoken

---

## 2.7 Operational Details
- Supported Destinations
- Package Types Offered
- Pricing Strategy:
  - Fixed
  - Dynamic
- Cancellation Policy
- Refund Rules

---

## 2.8 Performance Metrics (System Generated)
- Ratings
- Reviews
- Total Bookings
- Conversion Rate
- Response Rate

---

## 2.9 Compliance & Trust Layer
- KYC Status:
  - Pending
  - Approved
  - Rejected
- Risk Flags (future fraud detection)
- Terms & Conditions Acceptance

---

## 2.10 Data Collection Phases

### Phase 1 — Registration
- Basic Identity
- Account Creation

### Phase 2 — KYC
- Documents Upload
- Business + Legal Info

### Phase 3 — Activation
- Bank Details
- Profile Completion

### Phase 4 — Operations
- Package Creation
- Booking Management

---

# 3. Priority Summary

## Traveller (Must-Have)
- Identity
- Travel Dates
- Group Details
- Dietary Preference
- Budget

## Agent (Must-Have)
- KYC
- Bank Details
- Business Identity
- Package Information

---
