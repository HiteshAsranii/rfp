# RFP Management System with AI-Powered Proposal Analysis

An intelligent RFP (Request for Proposal) management system that automates vendor proposal evaluation using AI. The system generates RFPs, sends them to vendors, receives email responses, extracts structured data using LLMs, and provides comparative analysis with scoring.

## Table of Contents

- [Project Setup](#project-setup)
- [Tech Stack](#tech-stack)
- [API Documentation](#api-documentation)
- [Design Decisions & Assumptions](#design-decisions--assumptions)
- [Architecture Overview](#architecture-overview)

---

## Project Setup

### Prerequisites

Before running this project, ensure you have:

- **Node.js**: v18.0.0 or higher
- **MongoDB**: v5.0 or higher (running locally or connection string)
- **Ollama**: Latest version with a compatible LLM model installed
  - Install from: https://ollama.ai
  - Pull a model: `ollama pull llama3.2:latest` or `ollama pull deepseek-r1:8b`
- **Email Account**: Gmail account with App Password or SMTP/IMAP credentials
- **Git**: For cloning the repository

### Installation Steps

#### 1. Clone the Repository

```bash
git clone <repository-url>
cd rfp
```

#### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```env
# MongoDB Configuration
MONGODB_URI=mongodb://127.0.0.1:27017/rfp

# Server Configuration
PORT=5000
NODE_ENV=development

# Ollama Configuration
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=deepseek-r1:8b

# Email Configuration (Gmail example)
# Gmail SMTP/IMAP setup: https://support.google.com/accounts/answer/185833
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=your-email@gmail.com

# IMAP Configuration (for receiving vendor responses)
IMAP_HOST=imap.gmail.com
IMAP_PORT=993
IMAP_USER=your-email@gmail.com
IMAP_PASS=your-app-password
```

**Gmail App Password Setup:**
1. Go to Google Account settings
2. Enable 2-Step Verification
3. Generate App Password: https://myaccount.google.com/apppasswords
4. Use the generated password in `SMTP_PASS` and `IMAP_PASS`

#### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

Create a `.env` file in the `frontend/` directory:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

#### 4. Start MongoDB

```bash
# If using local MongoDB
mongod --dbpath /path/to/data/directory

# Or use Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

#### 5. Start Ollama

```bash
# Start Ollama service
ollama serve

# In another terminal, pull a model if not already done
ollama pull deepseek-r1:8b
# OR
ollama pull llama3.2:latest
```

#### 6. Run the Application

**Backend:**
```bash
cd backend
npm run dev
# Server runs on http://localhost:5000
```

**Frontend:**
```bash
cd frontend
npm run dev
# Frontend runs on http://localhost:5173
```

### Email Configuration Details

The system uses two email mechanisms:

**Outbound (SMTP):** Send RFPs to vendors
- Uses Nodemailer with Gmail SMTP
- Port 587 (TLS) or 465 (SSL)

**Inbound (IMAP):** Receive vendor proposal responses
- Polls inbox every 2 minutes for unread emails
- Matches emails to RFPs using reference numbers
- Automatically extracts and analyzes proposals

**Email Format Requirements:**

Vendor responses must include:
```
REFERENCE NUMBER: <rfp-id-from-email>
```

Example vendor response:
```
Subject: Re: RFP Response

We propose 20 laptops with following specs:
- AMD Ryzen 5 processor
- 16GB RAM
- 512GB SSD

Price: $2,000 per unit
Total: $40,000
Delivery: 30 days
Payment: Net 30 days
Warranty: 24 months

REFERENCE NUMBER: 6935a7c727baf0e92c04c439
```

### Seed Data / Initial Setup

No seed data required. To test the system:

1. **Create a Vendor:**
   - Navigate to Vendor Management
   - Add vendor with email address

2. **Create an RFP:**
   - Go to Create RFP page
   - Enter requirements (items, specs, budget, etc.)
   - System generates RFP document

3. **Send to Vendors:**
   - Select vendors to receive RFP
   - System sends email with reference number

4. **Vendor Responds:**
   - Vendor replies to email with proposal details
   - Must include `REFERENCE NUMBER: <id>` in email body

5. **AI Analysis:**
   - System polls inbox, extracts proposal
   - AI analyzes against RFP requirements
   - Generates score, pros/cons, recommendation

---

## Tech Stack

### Frontend
- **Framework:** React 18 with TypeScript
- **Build Tool:** Vite
- **Routing:** React Router v6
- **Styling:** CSS3 with CSS Modules
- **HTTP Client:** Axios
- **Type Safety:** TypeScript 5.x

### Backend
- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** MongoDB with Mongoose ODM
- **Email (Outbound):** Nodemailer (SMTP)
- **Email (Inbound):** node-imap (IMAP polling)
- **Email Parsing:** mailparser

### AI & Machine Learning
- **LLM Provider:** Ollama (local inference)
- **Supported Models:**
  - DeepSeek R1 8B (recommended)
  - LLaMA 3.2
  - Any Ollama-compatible model
- **Use Cases:**
  - RFP document generation from user input
  - Proposal data extraction (items, prices, terms)
  - Comparative analysis and scoring
  - Pros/cons generation

### Development Tools
- **Package Manager:** npm
- **Linting:** ESLint
- **Version Control:** Git
- **API Testing:** Postman/Thunder Client (recommended)

### Key Libraries

**Backend:**
- `mongoose` - MongoDB ODM
- `express` - Web framework
- `nodemailer` - Email sending
- `imap` - Email receiving
- `mailparser` - Email parsing
- `axios` - HTTP client for Ollama API
- `dotenv` - Environment configuration

**Frontend:**
- `react-router-dom` - Client-side routing
- `axios` - API requests

---

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### RFP Endpoints

#### 1. Create RFP
**POST** `/rfp`

Creates a new RFP from natural language input using AI.

**Request Body:**
```json
{
  "userInput": "I need 20 laptops with 8GB RAM, 512GB SSD, Ryzen 5 5400HS processor"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "_id": "6935a7c727baf0e92c04c439",
    "title": "Laptops",
    "description": "20 laptops",
    "items": [
      {
        "name": "laptop",
        "quantity": 20,
        "specs": {
          "ram": "8gb ddr4",
          "storage": "512 gb ssd",
          "processor": "Ryzen 5 5400HS"
        }
      }
    ],
    "emailBody": "Subject: Request for Proposal...",
    "status": "ready",
    "createdAt": "2025-12-07T16:13:59.417Z"
  }
}
```

**Error Response (500):**
```json
{
  "success": false,
  "message": "Failed to generate RFP: Ollama service unavailable"
}
```

#### 2. Get All RFPs
**GET** `/rfp?status=sent`

Retrieves all RFPs with optional status filter.

**Query Parameters:**
- `status` (optional): `ready`, `sent`, `closed`

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "6935a7c727baf0e92c04c439",
      "title": "Laptops",
      "status": "sent",
      "items": [...],
      "createdAt": "2025-12-07T16:13:59.417Z"
    }
  ],
  "count": 1
}
```

#### 3. Get RFP by ID
**GET** `/rfp/:id`

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "6935a7c727baf0e92c04c439",
    "title": "Laptops",
    "items": [...],
    "emailBody": "...",
    "status": "sent"
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "message": "RFP not found"
}
```

#### 4. Send RFP to Vendors
**POST** `/rfp/:id/send`

Sends RFP email to selected vendors.

**Request Body:**
```json
{
  "vendorIds": ["6935a72227baf0e92c04c432", "6935a72227baf0e92c04c433"]
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "RFP sent to 2 vendors successfully",
  "data": {
    "sentTo": ["vendor1@example.com", "vendor2@example.com"]
  }
}
```

#### 5. Delete RFP
**DELETE** `/rfp/:id`

**Success Response (200):**
```json
{
  "success": true,
  "message": "RFP deleted successfully"
}
```

---

### Vendor Endpoints

#### 1. Create Vendor
**POST** `/vendor`

**Request Body:**
```json
{
  "name": "labs",
  "email": "vendor@example.com",
  "contactName": "John Doe",
  "phone": "+1234567890"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "_id": "6935a72227baf0e92c04c432",
    "name": "labs",
    "email": "vendor@example.com",
    "contactName": "John Doe",
    "phone": "+1234567890"
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Vendor with this email already exists"
}
```

#### 2. Get All Vendors
**GET** `/vendor`

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "6935a72227baf0e92c04c432",
      "name": "labs",
      "email": "vendor@example.com"
    }
  ],
  "count": 1
}
```

#### 3. Update Vendor
**PUT** `/vendor/:id`

**Request Body:**
```json
{
  "contactName": "Jane Smith",
  "phone": "+9876543210"
}
```

#### 4. Delete Vendor
**DELETE** `/vendor/:id`

**Success Response (200):**
```json
{
  "success": true,
  "message": "Vendor deleted successfully"
}
```

---

### Proposal Endpoints

#### 1. Get Proposals for RFP
**GET** `/proposal/rfp/:rfpId`

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "6935b401bce92cf1d625057a",
      "rfpId": "6935a7c727baf0e92c04c439",
      "vendorId": "6935a72227baf0e92c04c432",
      "vendor": {
        "name": "labs",
        "email": "vendor@example.com"
      },
      "items": [
        {
          "rfpItemId": "6935a7c727baf0e92c04c43a",
          "name": "Laptops (AMD Ryzen 5, 16GB RAM, 512GB SSD)",
          "quantity": 20,
          "unitPrice": 2000,
          "totalPrice": 40000
        }
      ],
      "totalPrice": 40000,
      "deliveryDays": 25,
      "paymentTerms": "Net 30 days",
      "warrantyMonths": 24,
      "aiScore": 75,
      "pros": [
        "Quantity matches (20 laptops)",
        "Storage matches requirement (512GB SSD)",
        "Excellent warranty (24 months)"
      ],
      "cons": [
        "RAM exceeds requirement: 16GB provided vs 8GB requested",
        "CPU model differs: Ryzen 5 6000 series vs Ryzen 5 5400HS requested"
      ],
      "recommendation": "Good proposal with minor spec differences.",
      "processingStatus": "analyzed"
    }
  ],
  "count": 1
}
```

#### 2. Get Proposal by ID
**GET** `/proposal/:id`

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "6935b401bce92cf1d625057a",
    "rawResponse": "20 laptops\nAMD Ryzen 5...",
    "items": [...],
    "aiScore": 75,
    "pros": [...],
    "cons": [...],
    "processingStatus": "analyzed"
  }
}
```

#### 3. Manually Trigger Analysis
**POST** `/proposal/:id/analyze`

Manually triggers AI analysis for a proposal (useful if automatic analysis failed).

**Success Response (200):**
```json
{
  "success": true,
  "message": "Proposal analysis completed"
}
```

**Error Response (500):**
```json
{
  "success": false,
  "message": "Failed to analyze proposal: Ollama not responding"
}
```

#### 4. Delete Proposal
**DELETE** `/proposal/:id`

**Success Response (200):**
```json
{
  "success": true,
  "message": "Proposal deleted successfully"
}
```

#### 5. Get Proposal Statistics
**GET** `/proposal/stats/:rfpId`

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "total": 3,
    "analyzed": 2,
    "processing": 1,
    "received": 0,
    "averageScore": 72.5,
    "totalValue": 125000
  }
}
```

---

### RFP-Vendor Endpoints

#### 1. Get Vendors for RFP
**GET** `/rfp-vendor/:rfpId`

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "6935a81627baf0e92c04c446",
      "rfpId": "6935a7c727baf0e92c04c439",
      "vendorId": "6935a72227baf0e92c04c432",
      "hasResponded": true,
      "respondedAt": "2025-12-07T16:33:37.609Z",
      "vendor": {
        "name": "labs",
        "email": "vendor@example.com"
      }
    }
  ]
}
```

---

## Design Decisions & Assumptions

### Key Design Decisions

#### 1. **Hybrid AI + Rule-Based Scoring System**

**Decision:** Use LLM for initial analysis (0-100 score) but apply manual penalty rules afterward.

**Rationale:**
- LLMs can provide inconsistent scoring
- Hard business rules ensure compliance (e.g., 0% item match = disqualified)
- Penalties are deterministic: 15 points per compliance issue

**Implementation:**
```
Final Score = clamp(0, 100, AI_Score - (failures × 15))
```

#### 2. **Local LLM with Ollama**

**Decision:** Use Ollama for local AI inference instead of cloud APIs (OpenAI, Anthropic).

**Rationale:**
- **Cost:** No per-token charges
- **Privacy:** Vendor proposals contain sensitive pricing data
- **Flexibility:** Easy model switching (DeepSeek, LLaMA, etc.)

**Trade-off:** Requires local GPU/CPU resources, slightly lower accuracy

#### 3. **Email-Based Proposal Submission**

**Decision:** Accept proposals via email polling (IMAP) rather than web forms.

**Rationale:**
- **Real-world workflow:** Vendors typically respond via email
- **No vendor onboarding:** No need for vendors to create accounts
- **Automation:** IMAP polling checks inbox every 2 minutes

**Challenge:** Requires email parsing and reference number matching.

#### 4. **Item Matching Algorithm**

**Decision:** Use fuzzy keyword matching instead of relying solely on AI.

**Rationale:**
- AI can hallucinate matches
- Keyword-based matching is deterministic
- Handles generic names ("laptop") and specific names ("Dell Latitude 5540")

**Algorithm:**
```javascript
// Match if:
1. Exact match (normalized)
2. Substring match ("laptop" in "Dell Latitude Laptop")
3. 20% keyword overlap (for detailed specs)
```

#### 5. **Database Schema: One Proposal Per Vendor Per RFP**

**Decision:** Enforce unique constraint on `(rfpId, vendorId)`.

**Rationale:**
- Prevents duplicate submissions
- Each vendor can only submit one proposal per RFP

**Future Enhancement:** Allow proposal updates/revisions.

#### 6. **Processing Status Flow**

**States:**
```
received → processing → analyzed
```

- `received`: Email parsed, proposal created
- `processing`: AI analysis in progress
- `analyzed`: Extraction and scoring complete

#### 7. **Dynamic Scoring Weights**

**Decision:** Calculate scoring weights based on what's specified in the RFP.

**Example:**
```
RFP specifies: Items, Warranty, Budget
Weights: Items=60%, Warranty=15%, Budget=10%, Other=15%

RFP specifies: Items only
Weights: Items=60%, Other=40%
```

**Rationale:** Emphasize what the buyer actually cares about.

#### 8. **Background Email Polling**

**Decision:** Poll inbox every 2 minutes (configurable).

**Rationale:**
- Balance between responsiveness and server load
- Acceptable delay for proposal processing
- Avoids constant IMAP connections

---

### Assumptions

#### Email Assumptions

1. **Vendor emails are unique**: One vendor = one email address
2. **Reference number format**: 24-character MongoDB ObjectId (hex string)
3. **Vendor includes reference**: System cannot match proposals without `REFERENCE NUMBER: <id>`
4. **Email format**: Plain text or HTML (parsed to text)
5. **IMAP access**: Gmail or similar provider with IMAP enabled
6. **Email order**: Older emails processed first (IMAP fetch order)

#### Proposal Format Assumptions

1. **Structured pricing**: Vendors provide unit price and quantity
2. **Time formats**:
   - Delivery: "X days", "X weeks", "end of month"
   - Warranty: "X months", "X years"
3. **Currency**: USD (dollar sign `$`)
4. **Payment terms**: Standard formats ("Net 30", "Net 45", etc.)
5. **Item descriptions**: Vendors provide item name + specifications

#### AI Model Assumptions

1. **JSON output**: LLM always returns valid JSON
2. **Extraction accuracy**: 90%+ accuracy with temperature=0.3
3. **Hallucination mitigation**: Clear prompts prevent invented data
4. **Model availability**: Ollama service always running locally

#### Scoring Assumptions

1. **Disqualification thresholds**:
   - 0% items quoted → score = 0
   - <30% items quoted → score = 0
   - No pricing → score = 0

2. **Penalty weights**:
   - Each compliance issue = -15 points
   - Budget overage >20% = major issue

3. **Score interpretation**:
   - 80-100: Excellent
   - 60-79: Good
   - 40-59: Acceptable with concerns
   - 0-39: Poor / Disqualified

#### Business Logic Assumptions

1. **RFP lifecycle**: `ready → sent → closed`
2. **One proposal per vendor per RFP**: No revisions allowed
3. **Vendor invitation required**: Only invited vendors' proposals are processed
4. **Auto-analysis**: Every proposal is automatically analyzed upon receipt
5. **Email as source of truth**: Raw email body stored for audit trail

#### Data Validation Assumptions

1. **Item specs are optional**: RFP may or may not specify detailed specs
2. **Budget is optional**: Not all RFPs have budget constraints
3. **Delivery deadline is optional**: Some RFPs are flexible on timing
4. **Warranty requirements are optional**: Not always specified

#### System Limitations

1. **No email attachments**: Proposals must be in email body (PDFs not parsed)
2. **No multi-currency**: Only USD supported
3. **No proposal revisions**: Vendor cannot update submitted proposal
4. **No vendor authentication**: Anyone can respond if they have reference number
5. **Single language**: English only (LLM prompts in English)

---

## Architecture Overview

### System Flow

```
1. User creates RFP (natural language)
   ↓
2. AI generates structured RFP document
   ↓
3. User selects vendors
   ↓
4. System sends RFP emails (with reference number)
   ↓
5. Vendor receives email, responds
   ↓
6. IMAP poller fetches email (every 2 min)
   ↓
7. Match email to RFP using reference number
   ↓
8. AI extracts proposal data (items, prices, terms)
   ↓
9. Code matches vendor items to RFP items
   ↓
10. AI generates analysis (score, pros, cons)
    ↓
11. Manual rules apply penalties
    ↓
12. Final score calculated
    ↓
13. User views comparison table
```

### Data Models

**RFP Model:**
```typescript
{
  title: string
  description: string
  items: [{
    name: string
    quantity: number
    specs: Map<string, any>
  }]
  budgetTotal?: number
  deliveryDeadline?: Date
  paymentTerms?: string
  warrantyRequiredMonths?: number
  emailBody: string
  status: 'ready' | 'sent' | 'closed'
}
```

**Vendor Model:**
```typescript
{
  name: string
  email: string (unique)
  contactName?: string
  phone?: string
}
```

**Proposal Model:**
```typescript
{
  rfpId: ObjectId
  vendorId: ObjectId
  rawResponse: string
  items: [{
    rfpItemId: ObjectId
    name: string
    quantity: number
    unitPrice: number
    totalPrice: number
  }]
  totalPrice: number
  deliveryDays: number
  paymentTerms: string
  warrantyMonths: number
  aiScore: number (0-100)
  pros: string[]
  cons: string[]
  recommendation: string
  processingStatus: 'received' | 'processing' | 'analyzed'
}


### AI TOOL USAGE
- **Claude Code:** For debugging, generating boilerplate code (CRUD), generating comments and README files, docs etc.


