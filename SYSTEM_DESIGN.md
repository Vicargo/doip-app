# System Design (Logical Architecture)

This document outlines the functional and logical architecture of the Digital Opportunity Intelligence Platform. It defines the flow of information but avoids specific technological implementations (which belong in `ARCHITECTURE.md`).

## System Overview

The platform operates as an **accumulative knowledge system**. Data continuously flows through a pipeline of sequential engines, constantly updating and enriching the profile of each company.

## The 7-Engine Architecture

This logical flow must be prioritized in the following order:

### 1. Discovery Engine

- **Purpose:** Identify new companies from multiple raw sources.
- **Function:** Aggregates lists of domains, business names, or industry registries. It serves as the top-of-funnel intake mechanism.

### 2. Company Repository

- **Purpose:** Act as the central entity and single source of truth.
- **Function:** Stores company data with full historical records. Every interaction, enrichment, and audit result over years must be appended here, ensuring the historical dataset outlives any current UI presentation.

### 3. Enrichment Engine (AI-Powered)

- **Purpose:** Transform raw company information into structured business intelligence.
- **Function:** Uses AI to extract non-deterministic information such as:
  - Value proposition and core services
  - Target clients (B2B, B2C, specific demographics)
  - Apparent size and market positioning
  - Growth signals (hiring trends, recent funding, expansion)

### 4. Audit Engine (Deterministic Rules)

- **Purpose:** Conduct objective, technical assessments of a company's digital footprint.
- **Function:** Utilizes strict, deterministic rules (NO AI guessing) to evaluate 4 main categories:
  - **SEO & Performance:** e.g., Lighthouse scores, basic indexing.
  - **UX & Responsive Design:** e.g., Mobile compatibility.
  - **Legal Compliance:** e.g., Cookie banners, privacy policies.
  - **Technology Stack:** e.g., CMS used, analytics tracking, e-commerce platforms.

### 5. Lead Scoring Engine

- **Purpose:** Quantify the commercial value of a lead based on data from Enrichment and Audit engines.
- **Function:** Applies mathematical models across four dimensions (Digital Maturity, Opportunity, Buying Probability, Priority Score). *See `SCORING.md` for logical breakdown.*

### 6. Opportunity Detection Engine (AI-Powered)

- **Purpose:** Identify specific products or services to sell to a company.
- **Function:** Connects the dots between the deterministic audit failures and the enriched company profile to categorize explicit needs (e.g., "Needs Website Redesign", "E-commerce Migration Opportunity", "SEO Optimization Required").

### 7. Reporting/Analytics & Feedback Loop

- **Purpose:** Improve the accuracy of the platform through real-world commercial results.
- **Function:** A feedback mechanism where commercial actions (Detected → Qualified → Contacted → Meeting → Proposal → Won/Lost) are fed back into the system to train and refine the rules and scoring models.
