# Suraksha+ Project To-Do List

## Phase 1: Project Setup & Foundation
- [ ] Initialize cross-platform Flutter project and configure core architecture (Riverpod/Provider).
- [ ] Setup Firebase project (Auth, Firestore, Realtime DB, Storage, FCM).
- [ ] Configure deployment environments (Dev, Staging, Prod).

## Phase 2: Core UI/UX & Navigation
- [ ] Implement global theme (Safety-First Minimal Design: Red, Green, Black colors, large fonts).
- [ ] Develop Home Screen (Large SOS button, status indicator).
- [ ] Develop Emergency Screen (Active banner, recording indicator, 3-5 sec cancel option).
- [ ] Develop Live Tracking Screen (Map view, real-time updates).
- [ ] Develop Contacts Management Screen.
- [ ] Develop Settings (Trigger preferences, privacy controls).
- [ ] Add haptic feedback and visual confirmation responses.

## Phase 3: Hardware & Sensor Integrations
- [ ] Implement SOS Triggers: Hardware Power Button press, Custom Shake detection (Sensors Plus).
- [ ] Integrate Background Services (WorkManager) to ensure triggers work when the app is in the background or device is locked.
- [ ] Implement Media Capture (Camera & Audio Recorder) to instantly record evidence upon SOS.

## Phase 4: Core Services & APIs
- [ ] Implement User Authentication (Firebase OTP).
- [ ] Integrate Geolocator and Google Maps SDK for real-time tracking.
- [ ] Implement route safety visualization (Safe/Moderate/Risky).
- [ ] Develop alert dispatch system (Send to Contacts, Cloud, and Notifications).

## Phase 5: Resilience & Offline Capabilities (Fail-safe Mechanisms)
- [ ] Setup local database (Hive/SQLite) for caching and offline support.
- [ ] Integrate SMS Gateway fallback (e.g., Twilio) for low/no internet scenarios.
- [ ] Implement logic for edge cases: No GPS -> last known location, App crash -> auto-restart background service.

## Phase 6: Security & Performance
- [ ] Define Firestore and Storage security rules (Secure media access, encrypted data).
- [ ] Optimize battery consumption (Low-power GPS mode vs High accuracy in emergency).
- [ ] Review response timelines (Trigger <0.5s, Alert <2s, Location <3s, Recording instant).

## Phase 7: Testing & QA
- [ ] Write Unit and Integration tests for critical path logic (SOS flow).
- [ ] Conduct field testing under different scenarios (low connectivity, battery saver mode, screen locked).

## Phase 8: Deployment
- [ ] Finalize App Store and Play Store assets.
- [ ] Submit for review and publish.

## Phase 9: Future Enhancements (Post-MVP)
- [ ] Wearable (Smartwatch) integration.
- [ ] AI/ML Models (Voice distress detection, anomaly detection).
- [ ] Public safety / Law enforcement integration.
