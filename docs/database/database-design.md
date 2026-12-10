
# Dream Destination - Database Design

## 1. Overview
Dream Destination uses MySQL to store user accounts, travel destinations, packages, attractions and related travel information.

## 2. Tables

| Table | Purpose |
|---|---|
| users | Stores user account and profile details |
| user_addresses | Stores users' address information |
| states | Stores state and region details |
| destinations | Stores destination information |
| destination_images | Stores multiple images for destinations |
| attractions | Stores attractions available at each destination |
| packages | Stores travel package details |
| package_destinations | Connects travel packages with destinations |

## 3. Relationships
- One state can have many destinations.
- One destination can have many images.
- One destination can have many attractions.
- One user can have many addresses.
- One package can include many destinations.
- One destination can belong to many packages.

## 4. Database Setup

1. Create the database configured in the backend `.env` file.
2. Open the database in MySQL Workbench.
3. Select the project database.
4. Execute the SQL files in this order:

   - `database/schema/schema.sql`
   - `database/schema/relationships.sql`
   - `database/seeds/initial_data.sql`

## 5. Important Notes
- Run the schema before the relationship and seed scripts.
- Run the relationship script only once on a fresh database.
- The seed script inserts sample states and destinations.
- Do not commit `.env` or database passwords to GitHub.
- This document covers the database tables added so far. Other backend features may require additional tables.
