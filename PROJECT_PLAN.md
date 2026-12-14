# Syncura Digital Card – Project Plan

**Company:** Syncura Solutions  
**Product Name:** Syncura Digital Card  
**Product Type:** Digital Visiting Card Platform  
**Development Tool:** Antigravity IDE  
**Initial Target:** 2–3 Real Business Customers  
**Development Status:** Initial MVP Development

---

# 1. Project Overview

We are planning to build a Digital Visiting Card Platform under the Syncura Solutions brand.

The main purpose of this platform is to provide digital visiting cards to small businesses, shop owners, PG owners, professionals and other local businesses.

Every customer will receive a unique digital profile URL and QR code.

When someone scans the QR code, the customer's digital visiting card will open in a mobile-friendly web page containing all relevant business information.

The platform will be managed by the Syncura team through an Admin Dashboard.

**Important:** Initially, customers will not create their own accounts or manage their profiles. Syncura administrators will create and manage all customer profiles.

Our initial goal is to serve 2–3 real customers, understand their requirements and build a reliable platform around their actual needs.

---

# 2. Business Model

The platform will initially follow an Admin-Based Business Model.

### How the Business Will Work

1. A customer contacts Syncura for a digital visiting card.
2. Syncura collects the customer's business information, contact details, logo and images.
3. An admin creates the customer's profile through the Admin Dashboard.
4. Admin selects the appropriate profile design.
5. Admin previews and publishes the profile.
6. The system generates a unique public URL and QR code.
7. Syncura shares the QR code and profile URL with the customer.
8. The customer can print the QR code, share it on WhatsApp or use it anywhere.
9. Anyone scanning the QR code can view the customer's digital visiting card.

The customer does not need technical knowledge or an account to use the service.

---

# 3. Initial Target Customers

Initially, we will focus on 2–3 real customers.

These customers are our pilot users. They will help us understand actual business requirements.

### Customer 1 – Shop Owner

The digital profile should include:

- Shop Name
- Shop Logo
- Owner Name
- Business Category
- Business Description
- Contact Number
- WhatsApp Number
- Email Address
- Shop Address
- Google Maps Location
- Opening Hours
- Shop Photos
- Products or Product Categories
- Website
- Instagram and Facebook Links
- Call Now Button
- WhatsApp Button
- Save Contact Button
- Share Profile Button

### Customer 2 – PG Owner

The digital profile should include:

- PG Name
- Owner / Manager Name
- PG Logo (Optional)
- Property Description
- Contact Number
- WhatsApp Number
- PG Address
- Google Maps Location
- Property Photos
- Available Facilities
- Room Types
- Accommodation Details
- Important Information
- Rules (Optional)
- Enquiry Button
- Call Now Button
- WhatsApp Button
- Share Profile Button

### Customer 3 – Future Pilot Customer

The third customer can be another local business, professional or service provider.

We should build the platform in a reusable way so that adding new business categories later does not require rebuilding the entire application.

**Important:** Shop and PG are our initial real-world use cases. The platform should not be restricted to only these two categories.

---

# 4. Main Project Objectives

The first version should focus on the following objectives:

1. Build a professional public website for Syncura Digital Card.
2. Build a secure Admin Dashboard.
3. Allow admins to add and manage customers.
4. Support different business categories.
5. Create professional digital visiting card profiles.
6. Generate unique QR codes.
7. Provide permanent public profile URLs.
8. Allow admins to edit customer details.
9. Make all public profiles mobile-friendly.
10. Make sharing and saving contact information easy.

The most important priority is the customer-facing digital visiting card experience.

---

# 5. Website Structure

The application will have two main sections.

## A. Public Website

The public website will introduce Syncura Digital Card and explain its benefits.

Required pages:

- Home
- Features
- How It Works
- Templates
- Contact Us
- About Syncura
- Get Your Digital Card

The main CTA should be:

**Get Your Digital Visiting Card**

Initially, this button can redirect customers to a WhatsApp enquiry or contact form.

Do not build customer self-registration in the initial version.

## B. Admin Dashboard

The Admin Dashboard will be used internally by Syncura.

Initial modules:

1. Dashboard
2. Customers
3. Add Customer
4. Digital Cards
5. QR Code Management
6. Profile Templates
7. Basic Settings

The dashboard should be clean, professional and easy to operate.

---

# 6. Admin Dashboard Requirements

## Dashboard

Show basic information:

- Total Customers
- Total Published Cards
- Draft Profiles
- Suspended Profiles
- Recently Added Customers

Do not build complex analytics in the initial version.

## Customer Management

Admin should be able to:

- Add Customer
- Edit Customer
- View Customer Details
- Search Customers
- Filter by Business Category
- Publish Profile
- Suspend Profile
- Preview Digital Card
- Download QR Code

Customer list should display:

- Customer Name
- Business Name
- Category
- Contact Number
- Profile Status
- Profile URL
- Created Date
- Available Actions

## Add / Edit Customer

The form should contain organized sections:

1. Basic Information
2. Business Information
3. Contact Information
4. Address and Location
5. Business Category Details
6. Images and Gallery
7. Social Media Links
8. Profile Design
9. Preview and Publish

Category-specific fields should appear dynamically.

For example, selecting Shop should show shop-related fields, while selecting PG should show accommodation-related fields.

Do not make one unnecessarily large form containing every possible field for every business.

---

# 7. Digital Visiting Card Requirements

Every customer must have an individual public profile.

Example URL:

`card.syncurasolutions.com/customer-name`

The public profile should display the customer's available business information.

### Common Features

- Business Logo
- Business Name
- Owner Name
- Business Description
- Contact Number
- WhatsApp
- Email
- Website
- Address
- Google Maps
- Business Hours
- Social Media
- Gallery
- Save Contact
- Share Profile

Only display sections for which the admin has entered information.

Do not show empty sections, empty buttons or placeholder information.

### Important Actions

**Call Now:** Directly opens the phone dialer.

**WhatsApp:** Opens WhatsApp with the customer's number.

**Email:** Opens the email application.

**Directions:** Opens the supplied Google Maps destination.

**Save Contact:** Downloads a VCF contact file.

**Share Profile:** Allows visitors to share the digital card URL.

All actions must work correctly on mobile devices.

---

# 8. Shop-Specific Profile

For shop customers, provide additional sections:

- Products
- Product Categories
- Product Images
- Product Descriptions
- Optional Prices
- Shop Gallery
- Services (Optional)

Initially, this is only a business showcase.

Do not build a complete e-commerce system.

No shopping cart, checkout, inventory or order management in the first version.

---

# 9. PG-Specific Profile

For PG customers, provide additional sections:

- Property Gallery
- Facilities
- Room Types
- Accommodation Details
- Property Description
- Rules and Information
- Enquiry Contact

Examples of facilities may include Wi-Fi, food, laundry and parking, but only display facilities confirmed by the PG owner.

Do not build room booking, tenant management, rent collection or property management in the first version.

The purpose is to display information and allow potential customers to contact the PG owner.

---

# 10. QR Code System

QR code generation is one of the most important features.

Every published digital card must have a unique QR code.

### QR Code Requirements

- Generate a unique QR code for every customer.
- QR code must contain the customer's permanent public profile URL.
- Admin can download the QR code.
- QR code should be available in PNG format.
- SVG format can also be supported if practical.
- Provide a simple print-friendly layout.
- Include the business name with the QR code.

### Dynamic QR Code Concept

Do not encode the customer's complete business information directly inside the QR code.

Instead, encode a permanent URL.

Example:

`card.syncurasolutions.com/shop-name`

If the customer changes their mobile number, address or other information, the admin only needs to update the profile.

The existing QR code will continue to work.

The QR code should not need to be regenerated whenever profile details change.

Avoid changing the public URL after publishing.

---

# 11. Design Requirements

The design must look professional, modern and manually designed.

We do not want a generic AI-generated website appearance.

### Design Direction

- Clean and professional layouts.
- Good typography.
- Proper spacing.
- Mobile-first responsive design.
- Simple navigation.
- Consistent colors.
- Clear buttons.
- Proper image handling.
- Fast-loading pages.
- Professional business-oriented appearance.

### Avoid

- Excessive gradients.
- Blue-purple gradient backgrounds everywhere.
- Glowing effects.
- Glassmorphism.
- Decorative blobs and unnecessary circles.
- Excessive animations.
- Too many rounded cards.
- Repetitive icon grids.
- Oversized headings.
- Unnecessary dashboard widgets.
- Fake statistics and testimonials.

The UI should feel like a professionally designed commercial software product, not a website generated from a generic AI template.

---

# 12. Initial Templates

We should initially create a small number of professional profile layouts.

Suggested designs:

1. Professional Business
2. Shop / Retail Business
3. Accommodation / PG Business

Each design should be responsive and optimized for mobile screens.

Do not create too many templates initially.

Focus on making these designs look polished and usable.

Use reusable components wherever possible.

---

# 13. Recommended Technology Stack

Preferred technologies:

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS

### Backend
- Next.js Server APIs / Server Actions where appropriate

### Database
- PostgreSQL
- Supabase

### Authentication
- Supabase Auth for admin login

### Image Storage
- Supabase Storage

### Hosting
- Vercel

### QR Code
- A suitable maintained QR code generation library

### Contact Download
- VCF / vCard generation

Use these technologies unless there is a strong technical reason to change them.

Before adding dependencies, check compatibility and avoid unnecessary packages.

---

# 14. Database Planning

The database should be designed to support multiple business categories.

Suggested initial entities:

### Customers

- ID
- Customer Name
- Business Name
- Phone
- Email
- Business Category
- Created At
- Updated At

### Digital Cards

- ID
- Customer ID
- Unique Slug
- Template Key
- Profile Data
- Status
- Published At
- Created At
- Updated At

### Card Media

- ID
- Card ID
- Image Path
- Media Type
- Sort Order
- Created At

### Admin Users

Use Supabase Auth for authentication.

Do not store plaintext passwords.

Category-specific information can be stored using a validated flexible profile structure, while common information should remain properly organized.

The final schema must include appropriate relationships, constraints and indexes.

---

# 15. Security Requirements

Security must be implemented from the beginning.

- Admin login must be secure.
- Only authorized admins can create or edit customer records.
- Public visitors can access only published public profile information.
- Draft profiles must not be publicly accessible.
- Suspended profiles must not expose customer information.
- Configure Supabase Row Level Security.
- Keep private API keys and service-role credentials on the server.
- Validate form inputs.
- Validate uploaded images.
- Protect admin routes.
- Do not expose private customer information.
- Take database backups.
- Get customer permission before publishing their information and photographs.

---

# 16. Profile Status

Initially, support three profile statuses:

**Draft:** Profile is being created and is not public.

**Published:** Profile is publicly accessible through its URL and QR code.

**Suspended:** Profile is temporarily unavailable to visitors.

Do not delete customer data automatically when a profile is suspended.

---

# 17. Features Not Required Initially

Do not develop the following features in the first MVP:

- Customer Registration
- Customer Login
- Customer Dashboard
- Customer Self-Service Profile Editing
- Subscription Management
- Online Payment Gateway
- Razorpay Integration
- Advanced Analytics
- QR Scan Tracking
- NFC Cards
- Physical Visiting Card Printing Management
- Reseller Management
- White-label System
- Custom Domains for Customers
- E-commerce System
- PG Booking System
- Tenant Management
- Mobile Application
- Complex Admin Permissions

These can be added in future versions after understanding actual customer requirements.

Do not spend development time on future features before the initial customers can use the product.

---

# 18. Development Roadmap

Development should happen in small phases.

## Phase 1 – Project Foundation

- Inspect the existing repository.
- Set up Next.js.
- Configure TypeScript.
- Configure Tailwind CSS.
- Set up project structure.
- Connect Supabase.
- Create initial database schema.
- Configure authentication.
- Build admin layout.
- Build admin login.

## Phase 2 – Customer Management

- Customer listing.
- Add customer.
- Edit customer.
- Search customers.
- Business category selection.
- Draft and published status.

## Phase 3 – Digital Card Development

- Shared public profile.
- Shop-specific profile sections.
- PG-specific profile sections.
- Profile images.
- Gallery.
- Contact buttons.
- Mobile responsive layouts.
- Profile preview.

## Phase 4 – QR Code System

- Unique public URLs.
- QR generation.
- QR download.
- Save Contact.
- Share Profile.
- QR testing on mobile devices.

## Phase 5 – Pilot Customer Testing

- Add the first shop customer.
- Add the first PG customer.
- Add a third customer if available.
- Collect feedback.
- Fix UI and functionality issues.
- Verify all QR codes.
- Deploy the application to Vercel.

---

# 19. Future Development Possibilities

These are future opportunities, not part of the initial MVP.

- Subscription Plans
- Annual Renewals
- Razorpay Payments
- Profile Analytics
- QR Scan Analytics
- Advanced Business Templates
- Product Catalogues
- Customer Enquiry Management
- Gujarati / Hindi / English Content
- NFC Visiting Cards
- Physical QR Visiting Cards
- Reseller Accounts
- Agency Dashboard
- White-label Platform
- Custom Domains
- Customer Self-Service Profile Updates
- Multiple Team Members
- Advanced Business Profiles

Only add these when there is a real business requirement.

---

### Future Feature Specification A: QR Code Analytics (Post-MVP)

**Scope:** Future phase only (not part of Phase 1–4 MVP).

- **Permanent Tracking URL:** QR codes continue encoding a permanent URL (e.g., `card.syncurasolutions.com/<slug>?src=qr` or a dedicated `/q/<slug>` redirect) so analytics keep working even when business details are updated.
- **Metrics:**
  - Total QR scans per digital card.
  - Estimated unique visitors using a privacy-friendly anonymous visitor identifier (e.g., salted hash / anonymous token—no raw IP storage or unnecessary PII).
  - Returning visitor tracking.
  - Daily, weekly, and monthly analytics views.
  - Display **Total Scans** and **Unique Visitors** as separate metrics.
  - Optional approximate geographic analytics (country/region/city level from request headers where available).
- **Security & Privacy:**
  - Do not store unnecessary personal information.
  - Never expose visitor or scan analytics publicly; restrict analytics reads to active admins via RLS.
- **Planned Schema Extension (Future Migration):** Add a `card_scan_events` (or `card_visits`) table referencing `digital_cards(id)` with `event_type`, `visitor_hash`, `is_returning`, optional `approx_region`, and `created_at` indexed by `(card_id, created_at)`.

---

### Future Feature Specification B: Individual Business Page SEO (Post-MVP)

**Scope:** Future phase only (not part of Phase 1–4 MVP).

- **SEO-Friendly Public URLs:** Each published business card uses its slug-based public URL (e.g., `card.syncurasolutions.com/<slug>`), server-rendered or prerendered via Next.js App Router.
- **Per-Business Metadata & Structured Data:**
  - Unique `<title>` and `<meta name="description">` generated from each business's actual entered profile data (never use duplicate descriptions or fake SEO copy across customer pages).
  - Canonical URL (`<link rel="canonical">`) pointing to the card's permanent public URL.
  - Schema.org JSON-LD structured data (e.g., `LocalBusiness`) where applicable using verified business fields.
- **Indexing & Visibility Controls:**
  - Admin toggle per card: **"Allow Search Engine Indexing"**, persisted in a future migration (e.g., `allow_indexing BOOLEAN` on `digital_cards`).
  - Proper `robots` meta directives (`noindex, nofollow` when indexing is disabled).
  - Dynamic XML sitemap (`sitemap.xml`) including **only** cards where `status = 'published'` and `allow_indexing = true`. Draft, suspended, and non-indexable cards must never appear in the sitemap.
- **Deployment & Search Console Documentation:**
  - Add Google Search Console verification (DNS TXT or meta tag) and sitemap submission (`sitemap.xml`) instructions to the deployment documentation.
  - **Expectation Note:** Google indexing and search ranking cannot be guaranteed.

---

# 20. Antigravity Development Instructions

These instructions must be followed throughout the project.

1. Read this PROJECT_PLAN.md before starting development.
2. Inspect the existing repository and its instructions before modifying files.
3. Understand the existing code before making changes.
4. Do not replace working code unnecessarily.
5. Develop one phase at a time.
6. Do not generate the complete application in one large implementation.
7. Before starting a task, explain the intended changes.
8. Keep code modular and reusable.
9. Do not make unrelated UI changes.
10. Do not invent customer information or business claims.
11. Use realistic demo data only when clearly identified as demo data.
12. Follow the agreed design direction.
13. Implement proper loading, empty, success and error states.
14. Validate all forms.
15. Maintain security and database policies.
16. Test the changes after implementation.
17. Report which files were changed and what functionality was completed.
18. Update project documentation when requirements change.
19. Do not start future-phase features without approval.

If a major technical decision requires changing the agreed architecture, explain the reason before proceeding.

---

# 21. First Development Task

Start with Phase 1 – Project Foundation only.

Before writing code:

1. Inspect the existing repository.
2. Identify the current framework and dependencies.
3. Check whether any existing project structure or code should be preserved.
4. Review existing project instructions.
5. Suggest the folder structure.
6. Identify the minimum files required.
7. Explain the implementation plan.

After reviewing the project, proceed with the foundation without introducing unrelated features.

Do not start customer management, templates, QR generation, payments or analytics in this first task.

---

# 22. First MVP Success Criteria

The first MVP will be considered successful when:

- Syncura admin can log in securely.
- Admin can create a Shop customer.
- Admin can create a PG customer.
- Admin can enter and edit customer information.
- Both customers have professional digital profiles.
- Profiles work properly on mobile.
- Each profile has a unique public URL.
- Each profile has a downloadable QR code.
- QR codes continue working after profile information changes.
- Visitors can call or contact the business easily.
- Admin can manage the profiles without technical difficulty.

## Final Product Direction

Build a simple, reliable and professional Digital Visiting Card Platform under Syncura Solutions.

Our first priority is not to build a huge SaaS platform.

Our first priority is to serve the first 2–3 real customers properly.

Start small, understand actual customer needs, validate the product and expand gradually.

**Build only what is required for the initial customers. Do not overcomplicate the first version.**