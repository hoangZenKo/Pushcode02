# Database Setup Instructions

This document provides step-by-step instructions for setting up the MySQL database for the Phenikaa University Management System.

## Prerequisites

- MySQL Server installed and running
- MySQL Workbench (recommended for database management)
- Node.js and npm installed

## Step 1: Create Database

1. Open MySQL Workbench or connect to your MySQL server
2. Create a new database:

```sql
CREATE DATABASE phenikaa_university_management;
USE phenikaa_university_management;
```

## Step 2: Environment Configuration

1. Copy the environment example file:
```bash
cp env.example .env
```

2. Update the `.env` file with your MySQL credentials:
```env
DATABASE_URL="mysql://username:password@localhost:3306/phenikaa_university_management"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

Replace:
- `username` with your MySQL username
- `password` with your MySQL password
- `localhost:3306` with your MySQL host and port if different

## Step 3: Install Dependencies

```bash
npm install
```

## Step 4: Generate Prisma Client and Run Migrations

```bash
# Generate Prisma client
npx prisma generate

# Push the schema to your database (creates tables)
npx prisma db push

# Optional: Open Prisma Studio to view your database
npx prisma studio
```

## Step 5: Verify Setup

1. Check that all tables were created:
```sql
SHOW TABLES;
```

You should see:
- `universities`
- `schools`
- `faculties`
- `majors`

2. Start the development server:
```bash
npm run dev
```

3. Open http://localhost:3000 in your browser

## Database Schema

The system uses the following hierarchical structure:

```
University
├── Schools
    ├── Faculties
        └── Majors
```

### Tables Overview

1. **universities**: Main university entities
2. **schools**: Academic schools within universities
3. **faculties**: Departments within schools
4. **majors**: Academic programs within faculties

### Relationships

- Each School belongs to one University
- Each Faculty belongs to one School
- Each Major belongs to one Faculty
- Cascade delete is enabled (deleting a university removes all its schools, faculties, and majors)

## Sample Data

You can add sample data using MySQL Workbench or the web interface:

### Example University
```sql
INSERT INTO universities (id, name, description, address, phone, email, website, established) 
VALUES (
  'uni_001', 
  'Phenikaa University', 
  'A leading university in Vietnam', 
  'Yen Nghia, Ha Dong, Hanoi', 
  '+84 24 7300 1866', 
  'info@phenikaa-uni.edu.vn', 
  'https://phenikaa-uni.edu.vn', 
  '2019-01-01'
);
```

## Troubleshooting

### Common Issues

1. **Connection Refused**: Ensure MySQL server is running
2. **Access Denied**: Check username/password in .env file
3. **Database Not Found**: Make sure you created the database first
4. **Port Issues**: Default MySQL port is 3306, adjust if different

### Reset Database

To reset the database and start fresh:
```bash
npx prisma db push --force-reset
```

This will drop all tables and recreate them.

## MySQL Workbench Integration

MySQL Workbench is recommended for:
- Visual database design
- Running SQL queries
- Managing database users and permissions
- Backup and restore operations

### Connecting to Database in Workbench

1. Open MySQL Workbench
2. Create new connection:
   - Connection Name: Phenikaa UMS
   - Hostname: localhost (or your MySQL host)
   - Port: 3306
   - Username: your MySQL username
   - Password: your MySQL password
3. Test connection and connect

## Security Notes

- Never commit the `.env` file to version control
- Use strong passwords for database access
- Consider using environment-specific database configurations for production
- Enable SSL connections for production databases

