# KrishiMitra REST API Documentation 🔌

This document provides detailed documentation for the **KrishiMitra Backend API**. The API is built using **FastAPI** and adheres to RESTful design principles.

* **Base URL (Local)**: `http://localhost:8000/api/v1`
* **Base URL (Production)**: `https://api.krishimitra.in/api/v1`
* **Documentation Interface**: 
  - Swagger UI: `/docs`
  - ReDoc: `/redoc`

---

## 🔒 Authentication `/auth`

All secure endpoints require a Bearer token in the request header:
`Authorization: Bearer <access_token>`

### 1. Request OTP
Initiates login or registration by sending a 6-digit OTP code to the provided phone number.

* **URL**: `/auth/otp/request`
* **Method**: `POST`
* **Content-Type**: `application/json`
* **Request Body**:
  ```json
  {
    "phone": "+919876543210"
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "message": "OTP sent successfully to +919876543210",
    "expires_in_seconds": 300
  }
  ```
* **Error Response (400 Bad Request)**:
  ```json
  {
    "detail": "Invalid phone number format",
    "error_code": "INVALID_PHONE"
  }
  ```

### 2. Verify OTP
Verifies the OTP code and returns access and refresh tokens.

* **URL**: `/auth/otp/verify`
* **Method**: `POST`
* **Request Body**:
  ```json
  {
    "phone": "+919876543210",
    "code": "582910"
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.ref...",
    "token_type": "bearer",
    "user": {
      "id": "e30e77d2-430c-4091-a1e6-231a4df87271",
      "name": "Ramesh Kumar",
      "phone": "+919876543210",
      "is_verified": true
    }
  }
  ```
* **Error Response (401 Unauthorized)**:
  ```json
  {
    "detail": "Invalid or expired OTP code",
    "error_code": "AUTH_FAILED"
  }
  ```

---

## 👥 Users & Farm Profiles `/users`

### 1. Get Current User Profile
Fetch details of the authenticated farmer profile.

* **URL**: `/users/me`
* **Method**: `GET`
* **Headers**: `Authorization: Bearer <access_token>`
* **Response (200 OK)**:
  ```json
  {
    "id": "e30e77d2-430c-4091-a1e6-231a4df87271",
    "phone": "+919876543210",
    "email": "ramesh@krishimitra.in",
    "name": "Ramesh Kumar",
    "village": "Ajnala",
    "district": "Amritsar",
    "state": "Punjab",
    "pincode": "143102",
    "farm_size_acres": 5.5,
    "soil_type": "alluvial",
    "irrigation_method": "canal",
    "crops_grown": ["Wheat", "Rice"],
    "language": "pa",
    "profile_picture_url": "https://krishimitra-documents.s3.ap-south-1.amazonaws.com/profiles/ramesh.jpg",
    "bio": "Wheat and rice farmer from Amritsar.",
    "created_at": "2026-03-21T19:47:00Z"
  }
  ```

### 2. Update Profile
Update profile configuration and farm specifications.

* **URL**: `/users/me`
* **Method**: `PUT`
* **Headers**: `Authorization: Bearer <access_token>`
* **Request Body**:
  ```json
  {
    "name": "Ramesh Kumar Gill",
    "village": "Ajnala Kalan",
    "farm_size_acres": 6.2,
    "soil_type": "alluvial",
    "irrigation_method": "canal",
    "language": "pa"
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "status": "success",
    "message": "Profile updated successfully",
    "user": {
      "id": "e30e77d2-430c-4091-a1e6-231a4df87271",
      "name": "Ramesh Kumar Gill",
      "village": "Ajnala Kalan",
      "farm_size_acres": 6.2,
      "soil_type": "alluvial",
      "irrigation_method": "canal",
      "language": "pa",
      "updated_at": "2026-06-22T01:17:00Z"
    }
  }
  ```

---

## 📈 Mandi Prices `/mandi`

### 1. Get Mandi Prices
Fetch current or historical market rates for crops across specific locations.

* **URL**: `/mandi/prices`
* **Method**: `GET`
* **Query Parameters**:
  - `crop_name` (optional): Filter by specific crop (e.g. `Wheat`)
  - `state` (optional): Filter by state (e.g. `Punjab`)
  - `district` (optional): Filter by district
  - `mandi_name` (optional): Filter by specific market yard
  - `limit` (default: 20): Count limits
* **Response (200 OK)**:
  ```json
  [
    {
      "id": "4b6329c3-7182-421b-873b-eb8cf142ab11",
      "crop_name": "Wheat",
      "mandi_name": "Amritsar Mandi",
      "district": "Amritsar",
      "state": "Punjab",
      "min_price": 2240.0,
      "max_price": 2350.0,
      "modal_price": 2280.0,
      "date": "2026-06-21",
      "unit": "Quintal"
    },
    {
      "id": "efb829cc-2200-4b2a-89aa-cb20ea40bb19",
      "crop_name": "Wheat",
      "mandi_name": "Karnal Mandi",
      "district": "Karnal",
      "state": "Haryana",
      "min_price": 2250.0,
      "max_price": 2370.0,
      "modal_price": 2295.0,
      "date": "2026-06-21",
      "unit": "Quintal"
    }
  ]
  ```

### 2. Get Historical Mandi Trends
Get price movements over the past 30 days for price charting.

* **URL**: `/mandi/prices/trends`
* **Method**: `GET`
* **Query Parameters**:
  - `crop_name` (required): Target crop
  - `state` (required): Target state
* **Response (200 OK)**:
  ```json
  {
    "crop_name": "Wheat",
    "state": "Punjab",
    "data_points_count": 30,
    "trends": [
      { "date": "2026-06-21", "modal_price": 2280.0, "min_price": 2240.0, "max_price": 2350.0 },
      { "date": "2026-06-20", "modal_price": 2275.0, "min_price": 2230.0, "max_price": 2340.0 },
      { "date": "2026-06-19", "modal_price": 2285.0, "min_price": 2240.0, "max_price": 2355.0 }
    ]
  }
  ```

---

## 🏛️ Government Schemes `/schemes`

### 1. List Schemes
Get all available central and state welfare programs.

* **URL**: `/schemes`
* **Method**: `GET`
* **Query Parameters**:
  - `state` (optional): Filter state-specific programs (central always returned)
  - `category` (optional): Category (`subsidy`, `insurance`, `loan`, etc.)
* **Response (200 OK)**:
  ```json
  [
    {
      "id": "a90183bb-91ea-421b-871d-aa8cb214ea01",
      "name": "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
      "hindi_name": "प्रधानमंत्री किसान सम्मान निधि",
      "category": "subsidy",
      "benefit_amount": "₹6,000 per year",
      "state": null,
      "is_active": true
    },
    {
      "id": "e91028ba-22aa-4c28-98db-fa8cb212e302",
      "name": "YSR Rythu Bharosa",
      "hindi_name": "वाईएसआर रायथु भरोसा",
      "category": "subsidy",
      "benefit_amount": "₹13,500 per year",
      "state": "Andhra Pradesh",
      "is_active": true
    }
  ]
  ```

### 2. Get Scheme Details
Retrieve detailed rules, documentation requirements, and external urls.

* **URL**: `/schemes/{scheme_id}`
* **Method**: `GET`
* **Response (200 OK)**:
  ```json
  {
    "id": "a90183bb-91ea-421b-871d-aa8cb214ea01",
    "name": "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
    "hindi_name": "प्रधानमंत्री किसान सम्मान निधि",
    "description": "A central sector scheme that provides income support of ₹6,000 per year.",
    "benefits": "Direct benefit transfer of ₹6,000 annually, paid in three installments of ₹2,000.",
    "eligibility_criteria": {
      "landholding": "Required",
      "exclusion_criteria": "Institutional landowners, professional practitioners, taxpayers excluded."
    },
    "required_documents": [
      "Aadhaar Card",
      "Landholding Ownership Document (Khatauni)",
      "Bank Passbook Copy"
    ],
    "official_url": "https://pmkisan.gov.in",
    "ministry": "Ministry of Agriculture and Farmers Welfare",
    "state": null,
    "category": "subsidy",
    "benefit_amount": "₹6,000 per year",
    "deadline": null
  }
  ```

---

## 🤖 AI Assistant & Crop Vision `/ai-assistant`

### 1. Chat with Assistant
Submit queries to the LLM assistant, customized for regional agriculture.

* **URL**: `/ai-assistant/chat`
* **Method**: `POST`
* **Headers**: `Authorization: Bearer <access_token>`
* **Request Body**:
  ```json
  {
    "session_id": "session_wheat_pest_99",
    "content": "Why are the leaves of my wheat crop turning yellow?",
    "language": "hi"
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "response": "गेहूं की पत्तियों का पीला होना नाइट्रोजन की कमी, जंग रोग (Rust disease), या सिंचाई की अनियमितता के कारण हो सकता है। कृपया जांचें...",
    "session_id": "session_wheat_pest_99",
    "tokens_used": 156
  }
  ```

### 2. Detect Crop Disease (Vision)
Analyze uploaded leaves images to identify pests, viruses, and recommend remedies.

* **URL**: `/ai-assistant/disease-detection`
* **Method**: `POST`
* **Headers**: `Authorization: Bearer <access_token>`
* **Content-Type**: `multipart/form-data`
* **Request Body (Form Data)**:
  - `file`: (Binary image file)
  - `crop_name` (optional): `Wheat`
* **Response (200 OK)**:
  ```json
  {
    "detection_id": "7fb21cc1-92aa-448c-98cc-cbefea101b02",
    "crop_name": "Wheat",
    "disease_name": "Yellow Rust (Puccinia striiformis)",
    "confidence_score": 0.945,
    "severity": "moderate",
    "treatment": "1. जैविक उपचार: नीम के तेल का छिड़काव करें।\n2. रासायनिक उपचार: प्रोपिकोनाज़ोल 25% EC का 200 मिलीलीटर 200 लीटर पानी में मिलाकर प्रति एकड़ छिड़काव करें।",
    "prevention": "रोग प्रतिरोधी किस्मों का चयन करें और बुवाई समय पर करें।",
    "image_url": "https://krishimitra-documents.s3.ap-south-1.amazonaws.com/detections/9a2b1c.jpg"
  }
  ```

---

## 📖 Farm Diary & Financials `/farm-diary`

### 1. Create Diary Entry
Log farm activities or expense/income transactions.

* **URL**: `/farm-diary/entries`
* **Method**: `POST`
* **Headers**: `Authorization: Bearer <access_token>`
* **Request Body**:
  ```json
  {
    "date": "2026-06-21",
    "activity_type": "fertilizer",
    "description": "Applied Urea to field block A",
    "expense_amount": 1400.00,
    "expense_category": "fertilizer",
    "crop_name": "Rice",
    "field_area_acres": 2.0,
    "quantity": 100.0,
    "quantity_unit": "kg",
    "weather_condition": "Sunny"
  }
  ```
* **Response (201 Created)**:
  ```json
  {
    "id": "d01aa8bb-cc91-42ab-87ea-bb80c21a4fa1",
    "user_id": "e30e77d2-430c-4091-a1e6-231a4df87271",
    "date": "2026-06-21",
    "activity_type": "fertilizer",
    "expense_amount": 1400.0,
    "expense_category": "fertilizer",
    "crop_name": "Rice",
    "created_at": "2026-06-22T01:17:00Z"
  }
  ```

### 2. Get Financial Summary
Aggregate input costs, wages, and sales revenues over a given period.

* **URL**: `/farm-diary/summary`
* **Method**: `GET`
* **Headers**: `Authorization: Bearer <access_token>`
* **Query Parameters**:
  - `start_date`: `2026-01-01`
  - `end_date`: `2026-06-30`
* **Response (200 OK)**:
  ```json
  {
    "duration_days": 180,
    "total_expense": 24500.00,
    "total_income": 85000.00,
    "net_profit": 60500.00,
    "expenses_by_category": {
      "seeds": 4000.00,
      "fertilizer": 12500.00,
      "labor": 8000.00
    },
    "crop_breakdown": {
      "Wheat": {
        "expense": 24500.00,
        "income": 85000.00
      }
    }
  }
  ```

---

## 🛒 Marketplace `/marketplace`

### 1. List Products
List seed, pesticide, fertilizer, or agricultural machinery items available for purchase.

* **URL**: `/marketplace/products`
* **Method**: `GET`
* **Query Parameters**:
  - `category`: `seeds`
  - `state`: `Punjab`
  - `organic_only`: `false`
* **Response (200 OK)**:
  ```json
  [
    {
      "id": "78ab22bb-92cc-44aa-ba90-fa2bc0ea1b02",
      "name": "HD-3086 Wheat Seed (High Yield)",
      "category": "seeds",
      "price": 1200.0,
      "unit": "40 kg Bag",
      "quantity_available": 150.0,
      "brand": "Pusa Seeds",
      "is_organic": false,
      "rating_avg": 4.6,
      "images": ["https://krishimitra-documents.s3.ap-south-1.amazonaws.com/products/wheat_seed.jpg"]
    }
  ]
  ```

### 2. Create Order
Place a purchase request for an agricultural product.

* **URL**: `/marketplace/orders`
* **Method**: `POST`
* **Headers**: `Authorization: Bearer <access_token>`
* **Request Body**:
  ```json
  {
    "product_id": "78ab22bb-92cc-44aa-ba90-fa2bc0ea1b02",
    "quantity": 5.0,
    "delivery_address": {
      "street": "Ajnala High Road",
      "village": "Ajnala",
      "district": "Amritsar",
      "state": "Punjab",
      "pincode": "143102"
    },
    "payment_id": "pay_Kk92bAcJ01La"
  }
  ```
* **Response (201 Created)**:
  ```json
  {
    "order_id": "e0c92bb1-aa8b-49ab-a02b-fb80ea1a2211",
    "buyer_id": "e30e77d2-430c-4091-a1e6-231a4df87271",
    "product_id": "78ab22bb-92cc-44aa-ba90-fa2bc0ea1b02",
    "quantity": 5.0,
    "unit_price": 1200.0,
    "total_amount": 6000.0,
    "status": "confirmed",
    "created_at": "2026-06-22T01:17:00Z"
  }
  ```
