# Dream Destination - Database Design

## 1. Overview
Dream Destination uses MySQL to store travel destinations, states, attractions and travel packages.

## 2. Tables

Table - Purpose 
states - Stores state details 
destinations - Stores destination details 
destination_images - Stores destination images 
attractions - Stores tourist attractions 
packages - Stores travel package details 
package_destinations - Connects packages with destinations 

## 3. Relationships
- One state can have many destinations.
- One destination can have many images.
- One destination can have many attractions.
- One package can include many destinations.
- One destination can belong to many packages.

## 4. Database Setup
1. Create the database in MySQL.
2. Open MySQL Workbench.
3. Execute `database/schema/schema.sql`.
4. Execute `database/seeds/initial_data.sql`.

## 5. Important Notes
- Create the tables before inserting sample data.
- The database uses MySQL.
- Do not upload `.env` or database passwords to GitHub.
- Additional tables may be added for other backend features.