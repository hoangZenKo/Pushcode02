# Tài Liệu Tóm Tắt Cài Đặt

## Công Nghệ Sử Dụng

### Frontend Framework
- **Next.js 15.5.4**: Framework React với App Router, hỗ trợ Server Components và API Routes
- **React 19.1.0**: Thư viện UI hiện đại với React Server Components
- **TypeScript 5**: Ngôn ngữ lập trình với type safety

### Styling & UI
- **Tailwind CSS 4**: Framework CSS utility-first cho thiết kế responsive
- **Headless UI 2.2.9**: Component UI không có style, có thể tùy chỉnh hoàn toàn
- **Lucide React 0.544.0**: Thư viện icon hiện đại và nhẹ
- **Geist Font**: Font chữ từ Google Fonts (Geist Sans & Geist Mono)

### Database & ORM
- **Prisma 6.17.1**: ORM hiện đại cho TypeScript/Node.js
- **MySQL2 3.15.2**: Driver MySQL cho Node.js
- **MySQL**: Hệ quản trị cơ sở dữ liệu quan hệ

### Form Handling & Validation
- **React Hook Form 7.64.0**: Quản lý form hiệu quả với validation
- **Zod 4.1.12**: Schema validation TypeScript-first

### Utilities & Libraries
- **clsx 2.1.1**: Utility để điều kiện hóa className
- **tailwind-merge 3.3.1**: Merge Tailwind CSS classes một cách thông minh
- **Recharts 3.2.1**: Thư viện biểu đồ cho React
- **html2canvas 1.4.1**: Chuyển đổi HTML thành canvas
- **jspdf 3.0.3**: Tạo file PDF từ JavaScript

### Development Tools
- **ESLint 9**: Linter cho JavaScript/TypeScript
- **Turbopack**: Bundler nhanh của Next.js (thay thế Webpack)
- **Prisma Studio**: GUI để quản lý database

### Build & Runtime
- **Node.js 18+**: Runtime environment
- **npm**: Package manager

## Cấu Trúc Mã Nguồn

```
phenikaa-university-management/
│
├── src/                          # Thư mục mã nguồn chính
│   ├── app/                      # Next.js App Router
│   │   ├── api/                  # API Routes (Backend)
│   │   │   ├── courses/         # API quản lý khóa học
│   │   │   │   ├── [id]/        # API cho khóa học cụ thể
│   │   │   │   └── route.ts     # GET, POST, PUT, DELETE
│   │   │   ├── curricula/       # API quản lý chương trình đào tạo
│   │   │   │   ├── [id]/
│   │   │   │   │   ├── available-subjects/  # Lấy danh sách môn học có sẵn
│   │   │   │   │   ├── copy/                # Sao chép chương trình đào tạo
│   │   │   │   │   └── subjects/            # Quản lý môn học trong CTĐT
│   │   │   │   └── route.ts
│   │   │   ├── faculties/       # API quản lý khoa
│   │   │   ├── knowledge-blocks/# API quản lý khối kiến thức
│   │   │   ├── lecturers/       # API quản lý giảng viên
│   │   │   ├── majors/          # API quản lý ngành học
│   │   │   ├── schools/         # API quản lý trường
│   │   │   ├── subjects/        # API quản lý môn học
│   │   │   ├── tuition-units/   # API quản lý đơn vị học phí
│   │   │   └── universities/    # API quản lý trường đại học
│   │   │
│   │   ├── courses/             # Trang quản lý khóa học
│   │   │   ├── [id]/           # Chi tiết khóa học
│   │   │   │   ├── delete/     # Trang xóa khóa học
│   │   │   │   ├── edit/       # Trang chỉnh sửa khóa học
│   │   │   │   └── page.tsx    # Trang hiển thị chi tiết
│   │   │   ├── new/            # Trang tạo khóa học mới
│   │   │   └── page.tsx        # Danh sách khóa học
│   │   │
│   │   ├── curricula/          # Trang quản lý chương trình đào tạo
│   │   │   ├── [id]/
│   │   │   │   ├── delete/    # Trang xóa CTĐT
│   │   │   │   ├── display/   # Trang hiển thị CTĐT
│   │   │   │   ├── edit/      # Trang chỉnh sửa CTĐT
│   │   │   │   └── page.tsx   # Chi tiết CTĐT
│   │   │   ├── new/            # Trang tạo CTĐT mới
│   │   │   └── page.tsx       # Danh sách CTĐT
│   │   │
│   │   ├── faculties/          # Trang quản lý khoa
│   │   ├── knowledge-blocks/   # Trang quản lý khối kiến thức
│   │   ├── lecturers/          # Trang quản lý giảng viên
│   │   ├── majors/            # Trang quản lý ngành học
│   │   ├── schools/           # Trang quản lý trường
│   │   ├── subjects/          # Trang quản lý môn học
│   │   ├── tuition-units/     # Trang quản lý đơn vị học phí
│   │   ├── universities/      # Trang quản lý trường đại học
│   │   │
│   │   ├── layout.tsx         # Layout chính của ứng dụng
│   │   ├── page.tsx           # Trang chủ/Dashboard
│   │   └── globals.css        # CSS toàn cục
│   │
│   ├── components/             # Components tái sử dụng
│   │   ├── CopyCurriculumButton.tsx    # Nút sao chép CTĐT
│   │   ├── CurriculumBuilder.tsx       # Component xây dựng CTĐT
│   │   ├── CurriculumDisplay.tsx       # Component hiển thị CTĐT
│   │   ├── CurriculumEditForm.tsx      # Form chỉnh sửa CTĐT
│   │   ├── DashboardClient.tsx         # Client component cho Dashboard
│   │   ├── DashboardStats.tsx           # Thống kê trên Dashboard
│   │   ├── DeleteCurriculumForm.tsx    # Form xóa CTĐT
│   │   ├── HierarchyTree.tsx           # Component hiển thị cây phân cấp
│   │   ├── KnowledgeBlocksClient.tsx   # Client component cho khối kiến thức
│   │   ├── Navigation.tsx              # Component điều hướng
│   │   └── QuickStats.tsx              # Thống kê nhanh
│   │
│   └── lib/                    # Thư viện và utilities
│       └── prisma.ts          # Cấu hình Prisma Client
│
├── prisma/                     # Prisma ORM
│   ├── schema.prisma          # Schema định nghĩa database
│   └── migrations/            # Các migration files
│       ├── 20251003204152_init/
│       ├── 20251004200913_add_lecturers/
│       ├── 20251006213101_add_courses/
│       └── ...                # Các migration khác
│
├── scripts/                    # Scripts tiện ích
│   ├── add-courses.js         # Script thêm khóa học
│   ├── reset-and-seed-all.js  # Script reset và seed database
│   ├── seed-all-data.js       # Script seed tất cả dữ liệu
│   ├── seed-complete-data.js  # Script seed dữ liệu đầy đủ
│   ├── seed-courses.js        # Script seed khóa học
│   ├── seed-curricula.js      # Script seed chương trình đào tạo
│   ├── seed-knowledge-blocks-fixed.js  # Script seed khối kiến thức
│   ├── seed-schools.js        # Script seed trường
│   └── setup.sh               # Script setup ban đầu
│
├── public/                     # Tài nguyên tĩnh
│   ├── file.svg
│   ├── globe.svg
│   ├── next.svg
│   ├── vercel.svg
│   └── window.svg
│
├── package.json               # Dependencies và scripts
├── package-lock.json          # Lock file cho dependencies
├── tsconfig.json             # Cấu hình TypeScript
├── next.config.ts            # Cấu hình Next.js
├── eslint.config.mjs         # Cấu hình ESLint
├── postcss.config.mjs        # Cấu hình PostCSS
├── next-env.d.ts            # Type definitions cho Next.js
│
└── README.md                 # Tài liệu chính
```

### Mô Tả Cấu Trúc Chi Tiết

#### 1. **src/app/** - Next.js App Router
- Sử dụng App Router của Next.js 15 với Server Components
- Mỗi thư mục tương ứng với một route
- `page.tsx`: Component trang chính của route
- `layout.tsx`: Layout wrapper cho các trang
- `api/`: API Routes xử lý các request HTTP (GET, POST, PUT, DELETE)

#### 2. **src/components/** - React Components
- Các component tái sử dụng được
- Hỗn hợp Server Components và Client Components
- Sử dụng TypeScript cho type safety

#### 3. **src/lib/** - Utilities & Libraries
- `prisma.ts`: Singleton instance của Prisma Client
- Đảm bảo chỉ có một kết nối database trong development

#### 4. **prisma/** - Database Schema & Migrations
- `schema.prisma`: Định nghĩa toàn bộ database schema
- `migrations/`: Lịch sử các thay đổi database
- Sử dụng Prisma Migrate để quản lý schema

#### 5. **scripts/** - Automation Scripts
- Các script Node.js để seed dữ liệu
- Scripts setup và reset database
- Hỗ trợ phát triển và testing

### Kiến Trúc Database

Hệ thống quản lý các thực thể sau với quan hệ phân cấp:

```
University (Trường Đại học)
  └── School (Trường)
      └── Faculty (Khoa)
          ├── Major (Ngành học)
          │   ├── Subject (Môn học)
          │   ├── Course (Khóa học)
          │   └── Curriculum (Chương trình đào tạo)
          │       └── CurriculumSubject (Môn học trong CTĐT)
          │           └── CurriculumKnowledgeBlock (Khối kiến thức)
          └── Lecturer (Giảng viên)
              └── LecturerSubject (Giảng viên dạy môn học)
```

### Các Model Chính

1. **University**: Thông tin trường đại học
2. **School**: Trường thành viên trong đại học
3. **Faculty**: Khoa trong trường
4. **Major**: Ngành học trong khoa
5. **Subject**: Môn học thuộc ngành
6. **Course**: Khóa học cụ thể
7. **Curriculum**: Chương trình đào tạo
8. **KnowledgeBlock**: Khối kiến thức (Đại cương, Cơ sở ngành, Chuyên ngành)
9. **Lecturer**: Giảng viên
10. **TuitionUnit**: Đơn vị học phí

### Patterns & Conventions

- **File Naming**: 
  - Components: PascalCase (VD: `CurriculumBuilder.tsx`)
  - Pages: `page.tsx`, `layout.tsx`
  - API Routes: `route.ts`

- **Routing**:
  - Dynamic routes: `[id]` folder
  - Nested routes: Subfolders
  - API routes: `app/api/` folder

- **Type Safety**:
  - TypeScript strict mode enabled
  - Prisma types tự động generate
  - Zod schemas cho validation

- **Styling**:
  - Tailwind CSS utility classes
  - Responsive design với breakpoints
  - Dark mode ready (có thể mở rộng)

## Quy Trình Cài Đặt

### 1. Yêu Cầu Hệ Thống
- Node.js 18+ 
- npm hoặc yarn
- MySQL Server 8.0+
- Git (để clone repository)

### 2. Cài Đặt Dependencies
```bash
npm install
```

### 3. Cấu Hình Database
- Tạo database MySQL
- Cấu hình `.env` với `DATABASE_URL`
- Chạy migrations: `npm run db:push`

### 4. Seed Dữ Liệu (Tùy chọn)
```bash
npm run db:seed
```

### 5. Chạy Development Server
```bash
npm run dev
```

Truy cập: http://localhost:3000

## Scripts Có Sẵn

- `npm run dev`: Chạy development server với Turbopack
- `npm run build`: Build production
- `npm run start`: Chạy production server
- `npm run lint`: Chạy ESLint
- `npm run db:generate`: Generate Prisma Client
- `npm run db:push`: Push schema lên database
- `npm run db:studio`: Mở Prisma Studio
- `npm run db:seed`: Seed dữ liệu mẫu

## Lưu Ý Quan Trọng

1. **Environment Variables**: Luôn cấu hình `.env` trước khi chạy
2. **Database Migrations**: Sử dụng Prisma Migrate để quản lý schema
3. **Type Safety**: Luôn chạy `npm run db:generate` sau khi thay đổi schema
4. **Development**: Sử dụng Turbopack cho tốc độ build nhanh hơn

