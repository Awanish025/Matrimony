# Patel Matrimony

**Tagline:** *Connecting Hearts, Strengthening Families.*

A modern, secure, and culturally rooted matrimonial platform exclusively designed for the Patel community in India and worldwide.

## Architecture
- **Client (`/client`)**: React 18, Vite, Tailwind CSS, Redux Toolkit, React Router, Axios, Socket.IO Client, Lucide React
- **Server (`/server`)**: Node.js, Express.js, MongoDB & Mongoose, Socket.IO, JWT, Bcrypt, Multer + Cloudinary, Nodemailer, Razorpay, Helmet, Rate Limiting, Zod Validation, Mongo Sanitize

## Implemented Phases (Phases 1 – 10)
- **Phase 1:** Project setup, Maroon/Gold/Cream design system, responsive homepage, public directory preview, legal pages, contact inquiry API.
- **Phase 2:** Bcrypt password hashing, JWT authentication with `tokenVersion` session invalidation, Email & configurable SMS OTP verification, forgot/reset password, and RBAC middleware.
- **Phase 3:** 6-Step Matrimonial Profile Creation Wizard with progress tracking and magic-byte-validated photo uploads (Cloudinary / local `/uploads` fallback).
- **Phase 4:** Personalized Member Dashboard (completion score, verification request workflow, recommended matches, profile views, interests & shortlist stats).
- **Phase 5:** Advanced Search (gender, age, height, marital status, education, occupation, income, city, state, native place, sub-community, mother tongue, family type, sorting & pagination) and Privacy-Protected Profile Details.
- **Phase 6:** Interest workflow (send, accept, reject, withdraw, duplicate prevention, plan-based daily limits), Shortlists (+ premium "Who Shortlisted Me"), and preference-based Compatibility Scoring (never ranks by sub-caste).
- **Phase 7:** Consent-gated Real-Time Socket.IO Chat (mutually accepted interests only, block checks, typing indicators, read receipts) and live Notifications + user preferences.
- **Phase 8:** Admin Dashboard (RBAC `admin` only): platform stats, user suspension, profile verification queue, photo moderation, featured profile management, report resolution, and configurable membership plans.
- **Phase 9:** Premium Memberships with Razorpay order creation & HMAC-SHA256 payment verification (plus development sandbox checkout when keys are omitted).
- **Phase 10:** Security hardening, account deletion, input validation, rate limiting, and automated security/API test suite.

## Quick Start
```bash
npm run install:all
npm run dev
```

## Running Backend Security & API Tests
```bash
npm --prefix server test
```
