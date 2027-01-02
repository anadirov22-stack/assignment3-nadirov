erDiagram
    EXPENSES ||--o{ PAYMENTS : has

    EXPENSES {
        UUID id PK
        VARCHAR description
        NUMERIC amount
        VARCHAR category
        DATE date
        TIMESTAMPTZ created_at
        TIMESTAMPTZ updated_at
    }

    PAYMENTS {
        UUID id PK
        UUID expense_id FK
        NUMERIC amount
        DATE paid_on
        TIMESTAMPTZ created_at
    }