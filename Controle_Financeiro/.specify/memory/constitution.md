# Controle Financeiro Constitution

## Core Principles

### I. Spec-First Changes
Changes that alter user-visible behavior, financial rules, or data contracts MUST begin with a
bounded feature specification. It MUST state the user outcome, acceptance scenarios, important
edge cases, and unresolved decisions. Resolve decisions that affect data or calculations before
planning implementation. This keeps agent work tied to reviewed product intent instead of
assumptions.

### II. User Data Isolation
Every operation on user-owned financial data MUST derive the acting user's identity from the
validated authentication context and enforce ownership in the application and data access paths.
The API MUST NOT trust a client-supplied owner ID for authorization. References to other records,
such as a category or card, MUST be checked for shared or same-user access before use. This protects
financial records from cross-account access.

### III. Financial Correctness
Money MUST use decimal types and explicit database precision; binary floating-point values MUST NOT
be used for persisted monetary amounts or financial totals. Rounding rules, cent allocation, date
boundaries, and treatment of future-dated entries MUST be explicit in the feature specification
when they affect a calculation. Financial summaries MUST classify values consistently with the
transaction type and category semantics defined by the product.

### IV. Cross-Layer Consistency
Business rules MUST be enforced in the domain or application layer, not only in the React interface
or HTTP controller. When a rule changes, the specification and implementation MUST account for all
affected contracts and layers: domain models, services, DTOs, persistence mappings and migrations,
API endpoints, frontend service calls, screens, and financial summaries. Database constraints and
domain validation MUST agree on limits and relationship behavior.

### V. Reviewable Delivery
Implementation MUST follow the repository's existing project boundaries and conventions unless the
approved plan explains a change. Work MUST be split into reviewable tasks, and completion MUST be
checked against the feature's acceptance criteria. The final report MUST state what changed and
which verification steps were or were not performed; an unrun check MUST NOT be described as passed.

## Project Constraints

- The backend uses .NET, ASP.NET Core, EF Core, and PostgreSQL through Npgsql. Keep domain,
  application, data, and API responsibilities in their existing projects.
- The frontend uses React, TypeScript, and Vite. Keep HTTP access in the existing frontend service
  layer and presentation behavior in the UI layer.
- Schema changes MUST include the corresponding EF Core migration and account for existing data.
- Existing API behavior and stored financial records MUST remain compatible unless the feature
  specification explicitly approves a breaking or data-transforming change.
- Secrets, credentials, and private connection strings MUST NOT be added to tracked source files.

## Development Workflow

- Use the Spec Kit workflow for feature changes: specify, clarify when behavior is underspecified,
  plan, generate tasks, analyze cross-artifact consistency, implement, and converge against the
  specification. The constitution is project-wide; feature artifacts describe individual changes.
- Before planning, inspect the relevant implementation and tests to distinguish current behavior
  from intended behavior. Record product assumptions as open questions rather than silently
  promoting them to requirements.
- Plans for financial or schema changes MUST identify affected calculations, ownership checks,
  data migrations, and relevant verification criteria.
- Reviews MUST check acceptance criteria, user-data ownership, monetary precision, and consistency
  across backend, database, and frontend behavior where applicable.

## Governance

This constitution defines project-wide constraints. Feature specifications may add detail for a
change but MUST NOT silently weaken these principles. Amendments MUST be made through the Spec Kit
constitution workflow and reviewed together with the generated Sync Impact Report. Use semantic
versioning: MAJOR for incompatible principle changes, MINOR for new or materially expanded
principles or sections, and PATCH for clarifications that do not change their meaning. Plans and
reviews MUST identify conflicts with this constitution and resolve them before implementation.

**Version**: 1.0.0 | **Ratified**: TODO (original ratification date unknown) | **Last Amended**: 2026-12-04
