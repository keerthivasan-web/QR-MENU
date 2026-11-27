# QR DINE — Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    RESTAURANTS ||--o{ RESTAURANT_BRANCHES : "has"
    RESTAURANTS ||--o{ MENU_CATEGORIES : "owns"
    RESTAURANTS ||--o{ MENU_ITEMS : "offers"
    RESTAURANTS ||--o{ DAILY_SPECIALS : "manages"
    RESTAURANTS ||--o{ FESTIVAL_CAMPAIGNS : "schedules"
    RESTAURANTS ||--o{ RESTAURANT_SETTINGS : "configures"
    RESTAURANTS ||--o{ RESTAURANT_STAFF : "employs"
    RESTAURANT_BRANCHES ||--o{ RESTAURANT_TABLES : "contains"
    RESTAURANT_TABLES ||--o{ QR_CODES : "generates"
    RESTAURANT_TABLES ||--o{ CUSTOMER_SESSIONS : "hosts"
    CUSTOMER_SESSIONS ||--o{ ORDERS : "places"
    MENU_CATEGORIES ||--o{ MENU_ITEMS : "groups"
    ORDERS ||--o{ PAYMENTS : "records"
    ORDERS ||--o{ CANCELLATION_REQUESTS : "tracks"

    RESTAURANTS {
        uuid id PK
        string name
        string slug UK
        jsonb tagline
        jsonb description
        string currency
        boolean is_active
        timestamp created_at
    }

    RESTAURANT_BRANCHES {
        uuid id PK
        uuid restaurant_id FK
        string name
        string code
        string address
        string city
        string phone
        boolean is_main_branch
    }

    RESTAURANT_TABLES {
        uuid id PK
        uuid restaurant_id FK
        uuid branch_id FK
        string table_number
        int seating_capacity
        string qr_token UK
        boolean is_active
    }

    QR_CODES {
        uuid id PK
        uuid table_id FK
        string token UK
        string target_url
        boolean is_revoked
        int scan_count
    }

    MENU_CATEGORIES {
        uuid id PK
        uuid restaurant_id FK
        jsonb name
        jsonb description
        string icon
        int sort_order
        boolean is_active
    }

    MENU_ITEMS {
        uuid id PK
        uuid restaurant_id FK
        uuid category_id FK
        jsonb name
        jsonb description
        numeric price
        numeric discounted_price
        string image_url
        string dietary_type
        int spicy_level
        int preparation_time_minutes
        boolean is_available
        boolean is_sold_out
    }

    DAILY_SPECIALS {
        uuid id PK
        uuid restaurant_id FK
        uuid menu_item_id FK
        numeric special_price
        int available_quantity
        int remaining_quantity
        time start_time
        time end_time
        jsonb banner_headline
        boolean is_active
    }

    FESTIVAL_CAMPAIGNS {
        uuid id PK
        uuid restaurant_id FK
        jsonb name
        string theme
        string banner_url
        numeric discount_percentage
        timestamp start_date
        timestamp end_date
        boolean is_active
    }

    CUSTOMER_SESSIONS {
        uuid id PK
        string session_token UK
        uuid table_id FK
        string table_number
        string preferred_language
        timestamp created_at
        timestamp last_activity_at
    }

    ORDERS {
        uuid id PK
        string order_number UK
        uuid table_id FK
        string table_number
        uuid customer_session_id FK
        jsonb items
        numeric subtotal
        numeric tax_amount
        numeric discount_amount
        numeric total_amount
        string status
        string payment_method
        string payment_status
        int cancellation_window_seconds
        timestamp cancellation_deadline
        boolean can_cancel
        text cooking_instructions
        jsonb status_history
    }

    PAYMENTS {
        uuid id PK
        uuid order_id FK
        numeric amount
        string currency
        string method
        string status
        string provider
        string provider_payment_id
        timestamp paid_at
    }

    CANCELLATION_REQUESTS {
        uuid id PK
        uuid order_id FK
        text reason
        timestamp requested_at
        string status
        text failure_reason
    }

    RESTAURANT_SETTINGS {
        uuid restaurant_id PK, FK
        numeric tax_percentage
        numeric service_charge_percentage
        int cancellation_window_seconds
        boolean allow_counter_payment
        boolean allow_online_payment
        boolean sound_notifications
        jsonb opening_hours
    }
```
