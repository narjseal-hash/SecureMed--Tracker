# SecureMed Tracker - Interactive Prototype

An advanced web prototype designed to simulate a smart, secure pharmaceutical supply chain tracking and verification system. This application demonstrates how cryptographic tracking and real-time sensor monitoring protect patients from counterfeit and degraded medicines.

## Core Features Demonstrated

1. **Enterprise Dashboard (Left Panel):**
   * Register new medicine batches with custom temperature tolerance limits and expiration dates.
   * View live ledger statistics (active batches, critical alerts, scan counters).
   * Monitor status changes across all registered shipments.

2. **Consumer Smartphone Simulator (Center/Right Panel):**
   * A simulated mobile application containing a barcode scanner frame with active laser animations.
   * Scans medicine boxes using dynamic database lookups.
   * Generates interactive reports featuring:
     * **Verification Status:** Instantly identifies if a product is genuine, warning-flagged, or hazardous.
     * **Chain of Custody Timeline:** Displays step-by-step history from manufacturer to distributor and pharmacy.
     * **Thermal History Chart:** Renders dynamic SVG temperature profiles comparing readings to minimum/maximum thresholds.
     * **Anti-Cloning Alerts:** Detects and flags duplicate scans indicating cloned packaging.
     * **Efficacy Degradation Metric:** Calculates potency percentage based on cumulative heat exposure.

3. **Supply Chain Simulator Panel (Bottom Panel):**
   * **Expose to Heat:** Triggers minor and critical temperature breaches to check thermal safety alerts.
   * **Dynamic Recall:** Instantly flags a batch as unsafe to test automatic consumer warnings.
   * **Clone Attack:** Simulates scanning the same product package ID in different cities, triggering cloned QR alarms.
   * **Rogue Scan:** Tests the system's reaction when encountering self-generated fake QR codes.

## How to Run locally

This is a pure frontend application built with vanilla HTML5, CSS3, and JavaScript, requiring no dependencies.

1. Locate the project folder at:
   `C:\Users\ALNOOR\.gemini\antigravity\scratch\securemed-tracker`
2. Open `index.html` directly in any web browser (Chrome, Edge, Firefox, Safari) or run it using a local development server extension (e.g., Live Server).
