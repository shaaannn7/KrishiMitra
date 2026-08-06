# KrishiMitra Database Schema Documentation 🗄️

This document describes the database design, tables, fields, relationships, indexes, and schema design decisions for the **KrishiMitra** PostgreSQL database.

---

## 🗺️ Entity-Relationship Diagram Overview

The database is built on top of **PostgreSQL 15** utilizing custom enumerations, JSON document storage, indexing optimized for geographic query workloads, and foreign keys with cascading deletions to maintain integrity.

```mermaid
erDiagram
    users ||--o{ crop_recommendations : "has"
    users ||--o{ crop_calendar_events : "schedules"
    users ||--o{ crop_disease_detections : "performs"
    users ||--o{ farm_diary_entries : "logs"
    users ||--o{ user_scheme_applications : "applies"
    users ||--o{ community_questions : "asks"
    users ||--o{ community_answers : "answers"
    users ||--o{ marketplace_products : "sells"
    users ||--o{ marketplace_orders : "buys/sells"
    users ||--o{ cart_items : "adds"
    users ||--o{ documents : "vaults"
    users ||--o{ notifications : "receives"
    users ||--o{ chat_messages : "converses"
    
    government_schemes ||--o{ user_scheme_applications : "has"
    community_questions ||--o{ community_answers : "has"
    community_questions }|..|{ community_tags : "tagged-with"
    
    marketplace_products ||--o{ marketplace_orders : "purchased-in"
    marketplace_products ||--o{ cart_items : "placed-in"
```

---

## 🗂️ Table Schema Specifications

### 1. `users`
Stores user profile information, geographic context, and preferences.

| Column Name | Data Type | Constraints / Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key, Default: `gen_random_uuid()` | Unique user identifier |
| `phone` | `VARCHAR(15)` | Unique, Indexed, NOT NULL | Mobile number (used for OTP authorization) |
| `email` | `VARCHAR(255)` | Unique, Nullable | Optional secondary contact email |
| `name` | `VARCHAR(100)` | Nullable | Farmer's full name |
| `village` | `VARCHAR(100)` | Nullable | Farming village name |
| `district` | `VARCHAR(100)` | Nullable | Local administrative district |
| `state` | `VARCHAR(100)` | Nullable | Indian State/Union Territory |
| `pincode` | `VARCHAR(10)` | Nullable | Postal delivery index code |
| `farm_size_acres` | `DOUBLE PRECISION` | Nullable | Size of landholding in acres |
| `soil_type` | `soiltypeenum` | Custom ENUM, Nullable | Soil variety (e.g., `black`, `red`, etc.) |
| `irrigation_method`| `irrigationmethodenum` | Custom ENUM, Nullable | Principal irrigation type |
| `crops_grown` | `JSON` | Default: `[]` | List of crops currently cultivated |
| `language` | `languageenum` | Default: `'hi'`, NOT NULL | Display language preference |
| `is_verified` | `BOOLEAN` | Default: `false`, NOT NULL | Flag indicating OTP verification completion |
| `is_active` | `BOOLEAN` | Default: `true`, NOT NULL | Administrative toggle for user access |
| `is_admin` | `BOOLEAN` | Default: `false`, NOT NULL | Admin privilege flag |
| `profile_picture_url`| `VARCHAR(500)`| Nullable | S3 bucket URL of the profile photo |
| `bio` | `TEXT` | Nullable | Custom bio description |
| `otp_code` | `VARCHAR(10)` | Nullable | Secret code currently active for login |
| `otp_expires_at` | `TIMESTAMP WITH TZ` | Nullable | Expiration time of active OTP |
| `otp_attempts` | `INTEGER` | Default: `0`, NOT NULL | Count of failed OTP inputs |
| `last_login` | `TIMESTAMP WITH TZ` | Nullable | Time of last session generation |
| `created_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Date account was created |
| `updated_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Date profile was last updated |

* **Indexes**:
  * `ix_users_phone`: Unique B-Tree index on `phone`.
  * `idx_users_state_district`: Composite B-Tree index on `(state, district)` to speed up regional queries.
  * `idx_users_created_at`: B-Tree index on `created_at` for registration analytics.

---

### 2. `crops`
Reference directory of agricultural crops containing cultivation metrics.

| Column Name | Data Type | Constraints / Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key, Default: `gen_random_uuid()` | Unique crop ID |
| `name` | `VARCHAR(100)` | Unique, Indexed, NOT NULL | Common English name of the crop |
| `hindi_name` | `VARCHAR(100)` | Nullable | Devnagari Hindi name translation |
| `local_names` | `JSON` | Nullable | Dictionary mapping local languages to name |
| `season` | `seasonenum` | Custom ENUM, NOT NULL | Primary cultivation season (e.g. `kharif`) |
| `soil_types` | `JSON` | Nullable | List of compatible soil enums |
| `min_rainfall_mm` | `DOUBLE PRECISION`| Nullable | Lower rainfall bound requirement |
| `max_rainfall_mm` | `DOUBLE PRECISION`| Nullable | Upper rainfall bound requirement |
| `min_temp_celsius` | `DOUBLE PRECISION`| Nullable | Cold tolerance bound |
| `max_temp_celsius` | `DOUBLE PRECISION`| Nullable | Heat tolerance bound |
| `growing_period_days`| `INTEGER` | Nullable | Sowing-to-harvest interval |
| `description` | `TEXT` | Nullable | Detailed cultivation guide overview |
| `image_url` | `VARCHAR(500)` | Nullable | Reference image resource path |
| `avg_yield_quintals_per_acre`| `DOUBLE PRECISION`| Nullable | Baseline average yield |
| `avg_market_price_per_quintal`| `DOUBLE PRECISION`| Nullable | Average MSP or market modal price |
| `avg_input_cost_per_acre`| `DOUBLE PRECISION`| Nullable | Cost estimation benchmark |
| `is_active` | `BOOLEAN` | Default: `true`, NOT NULL | Reference table visibility control |
| `created_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Registry creation date |

* **Indexes**:
  * `ix_crops_name`: Unique B-Tree index on `name`.

---

### 3. `crop_recommendations`
Logs of crop recommendations generated for farmers using AI model inputs.

| Column Name | Data Type | Constraints / Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Unique log entry ID |
| `user_id` | `UUID` | Foreign Key (users.id, CASCADE), NOT NULL | Linked user profile |
| `soil_type` | `VARCHAR(50)` | NOT NULL | Input soil classification |
| `region` | `VARCHAR(100)` | Nullable | Geographic subdivision |
| `state` | `VARCHAR(100)` | Nullable | State criteria |
| `season` | `VARCHAR(50)` | NOT NULL | Target crop season |
| `water_availability_mm_per_day`| `DOUBLE PRECISION`| Nullable | Water access indicator |
| `farm_size_acres` | `DOUBLE PRECISION`| Nullable | Farming land input |
| `recommended_crops`| `JSON` | NOT NULL | Weighted array of crop recommendation options |
| `ai_reasoning` | `TEXT` | Nullable | LLM rationale explanation details |
| `created_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Date generated |

---

### 4. `crop_calendar_events`
Chronological cultivation workflows scheduled for users.

| Column Name | Data Type | Constraints / Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Event ID |
| `user_id` | `UUID` | Foreign Key (users.id, CASCADE), NOT NULL | Owner identifier |
| `crop_name` | `VARCHAR(100)` | NOT NULL | Target crop |
| `event_type` | `calendareventtypeenum`| Custom ENUM, NOT NULL | Event category (e.g. `fertilizer`) |
| `scheduled_date` | `DATE` | NOT NULL | Target schedule execution date |
| `notes` | `TEXT` | Nullable | Execution instructions |
| `is_completed` | `BOOLEAN` | Default: `false`, NOT NULL | Status indicator |
| `sms_reminder` | `BOOLEAN` | Default: `false`, NOT NULL | Request flag for Twilio alerts |
| `reminder_sent` | `BOOLEAN` | Default: `false`, NOT NULL | Flag verifying notification dispatch |
| `field_area_acres` | `DOUBLE PRECISION`| Nullable | Target section area |
| `created_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Registration time |
| `updated_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Update timestamp |

---

### 5. `crop_disease_detections`
Saves historical plant virus/pest scans.

| Column Name | Data Type | Constraints / Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Entry ID |
| `user_id` | `UUID` | Foreign Key (users.id, SET NULL), Nullable | Scanning farmer reference |
| `image_url` | `VARCHAR(500)` | NOT NULL | Uploaded image path on S3 |
| `crop_name` | `VARCHAR(100)` | Nullable | Detected plant type |
| `disease_name` | `VARCHAR(200)` | Nullable | Diagnosed disease/pest |
| `confidence_score` | `DOUBLE PRECISION`| Nullable | Diagnostic confidence probability |
| `severity` | `VARCHAR(20)` | Nullable | Scale (e.g. `severe`) |
| `treatment` | `TEXT` | Nullable | Suggested biological/chemical curation steps |
| `prevention` | `TEXT` | Nullable | Prevention guidance detail |
| `ai_response` | `JSON` | Nullable | Complete payload from vision analysis |
| `created_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Detection logging date |

---

### 6. `mandi_prices`
Daily price records fetched from Agmarknet API.

| Column Name | Data Type | Constraints / Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Price point UUID |
| `crop_name` | `VARCHAR(100)` | Indexed, NOT NULL | Crop descriptor |
| `mandi_name` | `VARCHAR(200)` | NOT NULL | Local marketplace yard (Mandi) name |
| `district` | `VARCHAR(100)` | NOT NULL | District containing Mandi |
| `state` | `VARCHAR(100)` | Indexed, NOT NULL | State containing Mandi |
| `min_price` | `DOUBLE PRECISION`| NOT NULL | Minimum trading price of day (INR / Quintal) |
| `max_price` | `DOUBLE PRECISION`| NOT NULL | Maximum trading price of day (INR / Quintal) |
| `modal_price` | `DOUBLE PRECISION`| NOT NULL | Most common transaction rate (INR / Quintal) |
| `date` | `DATE` | Indexed, NOT NULL | Market date |
| `unit` | `VARCHAR(20)` | Default: `'Quintal'`, NOT NULL | Metric unit |
| `latitude` | `DOUBLE PRECISION`| Nullable | Mandi GPS latitude |
| `longitude` | `DOUBLE PRECISION`| Nullable | Mandi GPS longitude |
| `created_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Ingestion timestamp |

* **Indexes**:
  * `ix_mandi_prices_crop_name`: B-Tree index on `crop_name`.
  * `ix_mandi_prices_state`: B-Tree index on `state`.
  * `ix_mandi_prices_date`: B-Tree index on `date`.
  * `idx_mandi_crop_state_date`: Composite B-Tree index on `(crop_name, state, date)` for crop pricing trends.
  * `idx_mandi_state_date`: Composite B-Tree index on `(state, date)` for regional market analysis.

---

### 7. `farm_diary_entries`
Farmer logs tracking agricultural activities and finances.

| Column Name | Data Type | Constraints / Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Entry ID |
| `user_id` | `UUID` | Foreign Key (users.id, CASCADE), NOT NULL, Indexed | Linked user |
| `date` | `DATE` | Indexed, NOT NULL | Calendar date of occurrence |
| `activity_type` | `activitytypeenum`| Custom ENUM, NOT NULL | Activity category |
| `description` | `TEXT` | Nullable | Detail notes |
| `expense_amount` | `DOUBLE PRECISION`| Nullable | Debited capital amount in INR |
| `expense_category`| `expensecategoryenum` | Custom ENUM, Nullable | Expense category mapping |
| `income_amount` | `DOUBLE PRECISION`| Nullable | Credited capital amount in INR |
| `crop_name` | `VARCHAR(100)` | Nullable | Associated crop context |
| `field_area_acres` | `DOUBLE PRECISION`| Nullable | Field size |
| `quantity` | `DOUBLE PRECISION`| Nullable | Physical crop count/weight |
| `quantity_unit` | `VARCHAR(20)` | Nullable | Metric suffix (e.g. `kg`) |
| `weather_condition`| `VARCHAR(100)`| Nullable | Saved local weather condition |
| `notes` | `TEXT` | Nullable | Post-activity reflections |
| `images` | `JSON` | Nullable | Images linked to diary entry |
| `created_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Record creation date |
| `updated_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Record update date |

* **Indexes**:
  * `ix_farm_diary_entries_user_id`: B-Tree index on `user_id`.
  * `ix_farm_diary_entries_date`: B-Tree index on `date`.

---

### 8. `government_schemes`
Central and state welfare programs directory.

| Column Name | Data Type | Constraints / Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Scheme ID |
| `name` | `VARCHAR(300)` | Indexed, NOT NULL | Scheme Title |
| `hindi_name` | `VARCHAR(300)` | Nullable | Devnagari Hindi Title |
| `description` | `TEXT` | NOT NULL | General summary |
| `benefits` | `TEXT` | NOT NULL | Reward structure layout description |
| `application_process`| `TEXT` | Nullable | Step-by-step applying steps guide |
| `eligibility_criteria`| `JSON` | NOT NULL | Program qualifications rules (JSON object) |
| `required_documents`| `JSON` | Nullable | List of documents required for applying |
| `official_url` | `VARCHAR(500)` | Nullable | Official web portal |
| `ministry` | `VARCHAR(200)` | Nullable | Sponsoring department |
| `state` | `VARCHAR(100)` | Nullable | `NULL` for central, string name for state |
| `category` | `schemecategoryenum`| Custom ENUM, NOT NULL | Classification mapping |
| `benefit_amount` | `VARCHAR(200)` | Nullable | Financial scope info |
| `deadline` | `TIMESTAMP WITH TZ` | Nullable | Submitting cut-off date |
| `is_active` | `BOOLEAN` | Default: `true`, NOT NULL | Expiry status toggle |
| `created_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Registry creation date |
| `updated_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Registry modification date |

* **Indexes**:
  * `ix_government_schemes_name`: B-Tree index on `name` for full-text lookup optimization.

---

### 9. `user_scheme_applications`
Links users to their applied or bookmark-saved schemes.

| Column Name | Data Type | Constraints / Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Link entry UUID |
| `user_id` | `UUID` | Foreign Key (users.id, CASCADE), NOT NULL | Applying user |
| `scheme_id` | `UUID` | Foreign Key (government_schemes.id, CASCADE), NOT NULL | Sponsoring program |
| `status` | `VARCHAR(50)` | Default: `'interested'`, NOT NULL | Status (`interested`, `applied`, etc.) |
| `notes` | `TEXT` | Nullable | Farmer application tracker notes |
| `applied_at` | `TIMESTAMP WITH TZ` | Nullable | Date of formal request |
| `created_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Entry logging date |

---

### 10. `community_tags`
Metadata categories for community forums.

| Column Name | Data Type | Constraints / Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Tag identifier |
| `name` | `VARCHAR(50)` | Unique, Indexed, NOT NULL | Tag display name |
| `slug` | `VARCHAR(50)` | Unique, NOT NULL | URL slug representation |
| `count` | `INTEGER` | Default: `0`, NOT NULL | Number of associated questions |
| `created_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Tag creation timestamp |

* **Indexes**:
  * `ix_community_tags_name`: Unique B-Tree index on `name`.

---

### 11. `community_questions`
User-posted forum questions.

| Column Name | Data Type | Constraints / Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Question ID |
| `user_id` | `UUID` | Foreign Key (users.id, CASCADE), NOT NULL, Indexed | Author reference |
| `title` | `VARCHAR(500)` | NOT NULL | Headline question |
| `body` | `TEXT` | NOT NULL | Detailed body description |
| `language` | `VARCHAR(10)` | Default: `'hi'`, NOT NULL | Post dialect |
| `crop_context` | `VARCHAR(100)` | Nullable | Associated crop tags |
| `state_context` | `VARCHAR(100)` | Nullable | Regional tag context |
| `images` | `JSON` | Nullable | Attached photo URL lists |
| `views` | `INTEGER` | Default: `0`, NOT NULL | Counter views |
| `upvotes` | `INTEGER` | Default: `0`, NOT NULL | Total vote counts |
| `answers_count` | `INTEGER` | Default: `0`, NOT NULL | Active response counts |
| `is_answered` | `BOOLEAN` | Default: `false`, NOT NULL | Solved indicator |
| `is_pinned` | `BOOLEAN` | Default: `false`, NOT NULL | Sticky post indicator |
| `created_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Posting timestamp |
| `updated_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Update timestamp |

* **Indexes**:
  * `ix_community_questions_user_id`: B-Tree index on `user_id`.

---

### 12. `community_answers`
Responses to community questions.

| Column Name | Data Type | Constraints / Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Answer ID |
| `question_id` | `UUID` | Foreign Key (community_questions.id, CASCADE), NOT NULL, Indexed | Thread root |
| `user_id` | `UUID` | Foreign Key (users.id, CASCADE), NOT NULL | Author reference |
| `body` | `TEXT` | NOT NULL | Body content text |
| `upvotes` | `INTEGER` | Default: `0`, NOT NULL | Answer approval score |
| `is_accepted` | `BOOLEAN` | Default: `false`, NOT NULL | Marked as correct by author |
| `is_expert_answer`| `BOOLEAN` | Default: `false`, NOT NULL | Verified expert input indicator |
| `images` | `JSON` | Nullable | Attached image URLs |
| `created_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Answer date |
| `updated_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Last edit timestamp |

* **Indexes**:
  * `ix_community_answers_question_id`: B-Tree index on `question_id`.

---

### 13. `question_tags` (Junction Table)
Many-to-Many relationship table linking questions to tags.

| Column Name | Data Type | Constraints / Attributes | Description |
| :--- | :--- | :--- | :--- |
| `question_id` | `UUID` | Foreign Key (community_questions.id, CASCADE) | Question reference |
| `tag_id` | `UUID` | Foreign Key (community_tags.id, CASCADE) | Tag reference |

---

### 14. `marketplace_products`
Agricultural items offered for sale.

| Column Name | Data Type | Constraints / Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Product ID |
| `seller_id` | `UUID` | Foreign Key (users.id, CASCADE), NOT NULL | Seller reference |
| `name` | `VARCHAR(300)` | Indexed, NOT NULL | Listing title |
| `description` | `TEXT` | Nullable | Detailed specifications |
| `category` | `productcategoryenum`| Custom ENUM, Indexed, NOT NULL | Category classification |
| `price` | `DOUBLE PRECISION`| NOT NULL | Price in INR |
| `unit` | `VARCHAR(50)` | NOT NULL | Sales units (e.g. `kg`, `bag`) |
| `quantity_available`| `DOUBLE PRECISION`| NOT NULL | Current inventory stock level |
| `images` | `JSON` | Nullable | List of product photos on S3 |
| `state` | `VARCHAR(100)` | Nullable | Seller location state |
| `district` | `VARCHAR(100)` | Nullable | Seller location district |
| `is_active` | `BOOLEAN` | Default: `true`, NOT NULL | Toggle indicating active listing |
| `is_organic` | `BOOLEAN` | Default: `false`, NOT NULL | Organic certification flag |
| `brand` | `VARCHAR(100)` | Nullable | Brand/Manufacturer name |
| `rating_avg` | `DOUBLE PRECISION`| Default: `0.0`, NOT NULL | Averaged star rating |
| `rating_count` | `INTEGER` | Default: `0`, NOT NULL | Total reviews received |
| `created_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Date listed |
| `updated_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Date updated |

* **Indexes**:
  * `ix_marketplace_products_name`: B-Tree index on product `name`.
  * `ix_marketplace_products_category`: B-Tree index on `category`.

---

### 15. `marketplace_orders`
Orders placed in the agricultural marketplace.

| Column Name | Data Type | Constraints / Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Order transaction ID |
| `buyer_id` | `UUID` | Foreign Key (users.id, CASCADE), NOT NULL | Buyer |
| `seller_id` | `UUID` | Foreign Key (users.id, CASCADE), NOT NULL | Seller |
| `product_id` | `UUID` | Foreign Key (marketplace_products.id, CASCADE), NOT NULL | Purchased product |
| `quantity` | `DOUBLE PRECISION`| NOT NULL | Order quantity |
| `unit_price` | `DOUBLE PRECISION`| NOT NULL | Listing price at checkout |
| `total_amount` | `DOUBLE PRECISION`| NOT NULL | Checkout price |
| `status` | `orderstatusenum` | Custom ENUM, Default: `'pending'`, NOT NULL | Fulfillment status |
| `delivery_address` | `JSON` | Nullable | Shipping address snapshot |
| `payment_id` | `VARCHAR(200)` | Nullable | Razorpay/Stripe transaction hash |
| `notes` | `TEXT` | Nullable | Delivery notes |
| `created_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Transaction date |
| `updated_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Modification date |

---

### 16. `cart_items`
Shopping cart contents.

| Column Name | Data Type | Constraints / Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Cart entry ID |
| `user_id` | `UUID` | Foreign Key (users.id, CASCADE), NOT NULL | Buyer owning cart |
| `product_id` | `UUID` | Foreign Key (marketplace_products.id, CASCADE), NOT NULL | Targeted item |
| `quantity` | `DOUBLE PRECISION`| Default: `1.0`, NOT NULL | Desired purchase quantity |
| `created_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Addition date |

---

### 17. `documents`
User-uploaded agricultural documents stored in S3.

| Column Name | Data Type | Constraints / Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Document ID |
| `user_id` | `UUID` | Foreign Key (users.id, CASCADE), Indexed, NOT NULL | Owner |
| `document_type` | `documenttypeenum` | Custom ENUM, NOT NULL | Document category (e.g. `aadhaar`) |
| `file_url` | `VARCHAR(500)` | NOT NULL | Secure S3 object URL |
| `file_name` | `VARCHAR(300)` | NOT NULL | Document filename |
| `file_size_bytes` | `INTEGER` | Nullable | Physical file size |
| `mime_type` | `VARCHAR(100)` | Nullable | File MIME format descriptor |
| `notes` | `TEXT` | Nullable | Description notes |
| `is_encrypted` | `BOOLEAN` | Default: `true`, NOT NULL | Encryption flag status |
| `uploaded_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Upload timestamp |

* **Indexes**:
  * `ix_documents_user_id`: B-Tree index on `user_id`.

---

### 18. `notifications`
System alerts and push notifications.

| Column Name | Data Type | Constraints / Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Notification ID |
| `user_id` | `UUID` | Foreign Key (users.id, CASCADE), Indexed, Nullable | Recipient (`NULL` indicating broadcast) |
| `title` | `VARCHAR(300)` | NOT NULL | Notification headline |
| `body` | `TEXT` | NOT NULL | Detailed text body |
| `notification_type` | `notificationtypeenum`| Custom ENUM, Indexed, NOT NULL | Category mapping |
| `is_read` | `BOOLEAN` | Default: `false`, NOT NULL | Read status |
| `data` | `JSON` | Nullable | Deep link schema maps |
| `icon` | `VARCHAR(50)` | Nullable | Icon class name |
| `action_url` | `VARCHAR(500)` | Nullable | Redirection link |
| `created_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Dispatched time |

* **Indexes**:
  * `ix_notifications_user_id`: B-Tree index on `user_id`.
  * `ix_notifications_notification_type`: B-Tree index on `notification_type`.

---

### 19. `chat_messages`
Conversations with the AI farm assistant.

| Column Name | Data Type | Constraints / Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Message ID |
| `user_id` | `UUID` | Foreign Key (users.id, CASCADE), Indexed, NOT NULL | Chat participant |
| `session_id` | `VARCHAR(100)` | Indexed, NOT NULL | Conversation session ID |
| `role` | `VARCHAR(20)` | NOT NULL | Role (`user` or `assistant`) |
| `content` | `TEXT` | NOT NULL | Chat text body |
| `language` | `VARCHAR(10)` | Default: `'hi'`, NOT NULL | Dialect used in conversation |
| `tokens_used` | `INTEGER` | Nullable | LLM model processing cost metrics |
| `created_at` | `TIMESTAMP WITH TZ` | Server Default: `now()`, NOT NULL | Message creation timestamp |

* **Indexes**:
  * `ix_chat_messages_user_id`: B-Tree index on `user_id`.
  * `ix_chat_messages_session_id`: B-Tree index on `session_id`.

---

## 💡 Types and Rationale Decisions

1. **UUID Primary Keys**: Universal Unique Identifiers prevent enumeration attacks, simplify client-side ID generation, and support clean offline syncing for the mobile application.
2. **PostgreSQL Custom Enums**: We leverage native `ENUM` types to guarantee data integrity for strict category columns (e.g. soil types, irrigation methods, order status) rather than using text fields with check constraints.
3. **UTC Timestamps with Timezone (`TIMESTAMP WITH TZ`)**: Mandated across all tables to avoid date conflicts for users across different timezones, converting automatically at application boundaries.
4. **JSON Type Storage**: Selected for highly dynamic fields like local language maps (`local_names`), complex metadata (`eligibility_criteria`), and notification parameters (`data`). This removes the need for highly nested and low-performing normalization of unstructured payloads.
5. **Foreign Key Deletes**:
   - `CASCADE` is used for user data elements (like orders, calendar events, diary logs) to ensure complete data removal during user deletion (supporting privacy compliance).
   - `SET NULL` is used for `crop_disease_detections` to preserve historical crop health datasets for AI training, even if the user deletes their account.
