# Budgeting System Architecture

## Overview
The budgeting system allows users to set spending limits for categories over different time periods (weekly, monthly, yearly) and track progress with visual indicators and alerts.

## Data Model
```mermaid
erDiagram
    Budget ||--|| Category : "belongs to"
    Budget {
        string id
        string categoryId
        number amount
        string period "weekly|monthly|yearly"
        string startDate "optional"
        string endDate "optional"
        boolean isActive
        string createdAt
        string userId
    }
    Category {
        string id
        string name
        string color
        string icon
        boolean isDefault
        string userId
    }
```

## Store Integration
```mermaid
graph TD
    A[Budgets State] --> B[addBudget]
    A --> C[updateBudget]
    A --> D[deleteBudget]
    A --> E[getCategorySpentInPeriod]
    A --> F[getBudgetProgress]
    A --> G[checkBudgetAlerts]

    H[Transactions] --> E
    I[Categories] --> F
    J[Budgets] --> F
    J --> G
```

## UI Architecture
```mermaid
graph TD
    A[App.tsx] --> B[BudgetsView]
    B --> C[BudgetCard]
    B --> D[BudgetModal]
    E[Dashboard] --> F[BudgetsCard]

    G[BottomNav] --> H[Budgets Tab]
    H --> B
```

## Budget Tracking Workflow
```mermaid
flowchart TD
    A[User sets budget] --> B[Store saves budget]
    B --> C[Transaction added]
    C --> D{Check category match}
    D -->|Yes| E[Calculate spent in period]
    E --> F[Update progress]
    F --> G{Over budget?}
    G -->|Yes| H[Generate alert]
    G -->|No| I[Update UI]
    H --> I
```

## Key Components
- **Budget Interface**: Defines budget structure with category, amount, period
- **Store Operations**: CRUD for budgets, tracking calculations
- **UI Components**: View for managing budgets, cards for display, modal for editing
- **Integration**: Alerts in insights, overview in dashboard
- **Tracking**: Real-time calculation of spent vs budgeted amounts