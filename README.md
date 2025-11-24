# Phenikaa University Management System

A comprehensive university management system built with Next.js, TypeScript, Prisma, and MySQL. This system manages the hierarchical structure of University → School → Faculty → Major with full CRUD operations.

## 🏗️ System Architecture

The system follows a hierarchical structure:
```
University
├── Schools
    ├── Faculties
        └── Majors
```

## ✨ Features

- **Complete CRUD Operations**: Create, Read, Update, Delete for all entities
- **Hierarchical Management**: Maintains relationships between University → School → Faculty → Major
- **Modern UI**: Built with Tailwind CSS and responsive design
- **Database Integration**: MySQL with Prisma ORM
- **Type Safety**: Full TypeScript support
- **MySQL Workbench Compatible**: Easy database management

## 🚀 Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS 4
- **Database**: MySQL with Prisma ORM
- **Icons**: Lucide React
- **Development**: ESLint, Turbopack

## 📋 Prerequisites

- Node.js 18+ and npm
- MySQL Server
- MySQL Workbench (recommended)

## 🛠️ Installation & Setup

### 1. Clone and Install Dependencies

```bash
git clone <repository-url>
cd phenikaa-university-management
npm install
```

### 2. Database Setup

1. **Create MySQL Database**:
```sql
CREATE DATABASE phenikaa_university_management;
```

2. **Configure Environment**:
```bash
cp env.example .env
```

Update `.env` with your MySQL credentials:
```env
DATABASE_URL="mysql://username:password@localhost:3306/phenikaa_university_management"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

3. **Initialize Database**:
```bash
npm run db:generate
npm run db:push
```

### 3. Seed Sample Data (Optional)

```bash
npm run db:seed
```

### 4. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## 📚 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema to database
- `npm run db:studio` - Open Prisma Studio
- `npm run db:seed` - Seed database with sample data

## 🗂️ Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── universities/  # University CRUD API
│   │   ├── schools/       # School CRUD API
│   │   ├── faculties/     # Faculty CRUD API
│   │   └── majors/        # Major CRUD API
│   ├── universities/      # University management pages
│   ├── schools/           # School management pages
│   ├── faculties/         # Faculty management pages
│   ├── majors/            # Major management pages
│   └── page.tsx           # Dashboard
├── components/            # Reusable components
│   └── Navigation.tsx     # Main navigation
└── lib/
    └── prisma.ts          # Prisma client configuration

prisma/
└── schema.prisma          # Database schema

scripts/
└── seed.js                # Database seeding script
```

## 🎯 Key Features

### Dashboard
- Overview of all entities with statistics
- Quick access to add new entities
- Hierarchical view of the system structure

### University Management
- Add, edit, delete universities
- University details (name, description, contact info)
- View associated schools, faculties, and majors

### School Management
- Create schools within universities
- School information (dean, contact details)
- View faculty and major statistics

### Faculty Management
- Manage faculties within schools
- Faculty head and office information
- Track associated majors

### Major Management
- Create academic programs
- Major details (duration, credits, level)
- Hierarchical relationship display

## 🗄️ Database Schema

The system uses the following entities:

- **University**: Main institution entity
- **School**: Academic divisions within universities
- **Faculty**: Departments within schools
- **Major**: Academic programs within faculties

All relationships use cascade delete to maintain data integrity.

## 🎨 UI/UX Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Modern Interface**: Clean, professional design
- **Intuitive Navigation**: Easy-to-use sidebar navigation
- **Color-coded Sections**: Each entity type has distinct colors
- **Loading States**: Smooth user experience with loading indicators
- **Form Validation**: Client-side validation for all forms

## 🔧 Configuration

### Environment Variables

```env
DATABASE_URL="mysql://username:password@localhost:3306/database_name"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

### Database Configuration

The system uses Prisma ORM with MySQL. See `prisma/schema.prisma` for the complete database schema.

## 🚀 Deployment

### Production Build

```bash
npm run build
npm run start
```

### Environment Setup

Ensure production environment variables are properly configured for your deployment platform.

## 📖 Documentation

- [Database Setup Guide](./DATABASE_SETUP.md) - Detailed database configuration
- [API Documentation](./docs/api.md) - API endpoints reference (coming soon)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the [Database Setup Guide](./DATABASE_SETUP.md)
- Review the troubleshooting section in the setup guide
- Create an issue for bugs or feature requests

---

Built with ❤️ for Phenikaa University Management
