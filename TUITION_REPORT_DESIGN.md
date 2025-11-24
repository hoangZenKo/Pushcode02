# Thiết Kế Tính Năng Báo Cáo Học Phí

## Tổng Quan

Hệ thống cần hỗ trợ 2 chức năng báo cáo học phí:
1. **Báo cáo học phí tối thiểu theo năm học**: Hiển thị học phí tối thiểu của tất cả các ngành trong một năm học cụ thể
2. **Báo cáo học phí tối thiểu theo ngành**: Hiển thị học phí tối thiểu của một ngành trong 5 năm gần đây

## Phân Tích Cấu Trúc Dữ Liệu Hiện Tại

### Entities Liên Quan:
- **Major**: Ngành học
- **Curriculum**: Chương trình đào tạo (có `academicYear`, `totalCredits`, `majorId`)
- **TuitionUnit**: Đơn vị học phí (có `amount`, `unitType`, `effectiveDate`, `expirationDate`, `status`)

### Vấn Đề Hiện Tại:
1. **Không có liên kết trực tiếp** giữa TuitionUnit và Major/Curriculum
2. **Cách xác định học phí áp dụng** cho từng ngành/năm học chưa rõ ràng
3. **Cần logic tính toán** học phí dựa trên:
   - Tổng số tín chỉ của Curriculum
   - Giá mỗi tín chỉ từ TuitionUnit (unitType = "Per Credit")
   - Thời gian hiệu lực của TuitionUnit (effectiveDate, expirationDate)

## Giải Pháp Đề Xuất

### Logic Tính Học Phí

#### Công Thức:
```
Học phí = Tổng số tín chỉ (Curriculum.totalCredits) × Giá mỗi tín chỉ (TuitionUnit.amount)
```

#### Tiêu Chí Chọn TuitionUnit:
1. **unitType** = "Per Credit"
2. **status** = "Active"
3. **Thời gian hiệu lực** phù hợp với năm học:
   - TuitionUnit có `effectiveDate` <= đầu năm học
   - TuitionUnit có `expirationDate` >= cuối năm học HOẶC `expirationDate` = NULL (còn hiệu lực)
4. **Ưu tiên**: Nếu có nhiều TuitionUnit thỏa mãn, chọn giá **thấp nhất** (tối thiểu)

### Cách Xác Định Năm Học

Từ `Curriculum.academicYear` (format: "2024-2025"):
- **Năm bắt đầu**: Lấy phần đầu (2024)
- **Năm kết thúc**: Lấy phần sau (2025)
- **So sánh**: Sử dụng năm bắt đầu để match với TuitionUnit

## Chức Năng 1: Học Phí Tối Thiểu Theo Năm Học

### Mô Tả
Hiển thị bảng so sánh học phí tối thiểu của tất cả các ngành trong một năm học cụ thể.

### Luồng Xử Lý

```
1. Người dùng chọn năm học (dropdown)
2. Lấy tất cả các ngành (Major)
3. Với mỗi ngành:
   a. Lấy tất cả Curriculum có academicYear tương ứng
   b. Nếu không có Curriculum, bỏ qua ngành đó
   c. Tính học phí cho mỗi Curriculum:
      - Tìm TuitionUnit phù hợp (unitType="Per Credit", status="Active", thời gian hiệu lực)
      - Học phí = Curriculum.totalCredits × TuitionUnit.amount
   d. Chọn học phí TỐI THIỂU trong các Curriculum của ngành
4. Sắp xếp theo học phí tăng dần
5. Hiển thị bảng kết quả
```

### Dữ Liệu Hiển Thị

**Bảng kết quả gồm:**
- Mã ngành (Major.code)
- Tên ngành (Major.name)
- Khoa (Faculty.name)
- Trường (School.name)
- Số tín chỉ (Curriculum.totalCredits)
- Giá mỗi tín chỉ (VND)
- Tổng học phí (VND)
- Mã CTĐT (Curriculum.code) - CTĐT có học phí tối thiểu
- Năm học (Curriculum.academicYear)

### UI/UX
- **Dropdown chọn năm học**: Danh sách các năm học có trong hệ thống
- **Bảng responsive**: Sortable columns
- **Export**: Có thể export ra Excel/PDF
- **Visualization**: Biểu đồ cột so sánh học phí các ngành

---

## Chức Năng 2: Học Phí Tối Thiểu Theo Ngành (5 Năm)

### Mô Tả
Hiển thị xu hướng học phí tối thiểu của một ngành qua 5 năm gần đây.

### Luồng Xử Lý

```
1. Người dùng chọn ngành (dropdown)
2. Xác định 5 năm gần đây (từ năm hiện tại trở về)
3. Với mỗi năm:
   a. Tìm Curriculum của ngành có academicYear chứa năm đó
   b. Tính học phí cho mỗi Curriculum (giống chức năng 1)
   c. Chọn học phí TỐI THIỂU
4. Hiển thị kết quả dạng bảng và biểu đồ
```

### Dữ Liệu Hiển Thị

**Bảng kết quả:**
- Năm học (Academic Year)
- Số tín chỉ (Total Credits)
- Giá mỗi tín chỉ (VND)
- Tổng học phí (VND)
- Mã CTĐT (Curriculum Code)
- Tỷ lệ thay đổi so với năm trước (%)

**Biểu đồ:**
- Line chart: Xu hướng học phí qua các năm
- Bar chart: So sánh học phí từng năm

### UI/UX
- **Dropdown chọn ngành**: Searchable dropdown
- **Biểu đồ tương tác**: Có thể zoom, hover để xem chi tiết
- **Export**: Export báo cáo PDF
- **Thông tin ngành**: Hiển thị thông tin cơ bản của ngành được chọn

---

## API Endpoints Cần Thiết

### 1. GET /api/tuition-reports/by-academic-year

**Query Parameters:**
- `academicYear` (required): Năm học (VD: "2024-2025")

**Response:**
```json
{
  "academicYear": "2024-2025",
  "data": [
    {
      "majorId": "...",
      "majorCode": "IT",
      "majorName": "Công nghệ thông tin",
      "facultyName": "Khoa CNTT",
      "schoolName": "Trường CNTT",
      "curriculumId": "...",
      "curriculumCode": "IT2024",
      "totalCredits": 140,
      "creditPrice": 500000,
      "totalTuition": 70000000,
      "academicYear": "2024-2025"
    },
    ...
  ]
}
```

### 2. GET /api/tuition-reports/by-major

**Query Parameters:**
- `majorId` (required): ID của ngành
- `years` (optional): Số năm (mặc định: 5)

**Response:**
```json
{
  "major": {
    "id": "...",
    "code": "IT",
    "name": "Công nghệ thông tin",
    "faculty": {...},
    "school": {...}
  },
  "data": [
    {
      "academicYear": "2024-2025",
      "curriculumId": "...",
      "curriculumCode": "IT2024",
      "totalCredits": 140,
      "creditPrice": 500000,
      "totalTuition": 70000000,
      "yearChange": 5.2
    },
    ...
  ]
}
```

### 3. GET /api/tuition-reports/active-tuition-unit

**Query Parameters:**
- `academicYear` (required): Năm học
- `unitType` (optional): Loại đơn vị (mặc định: "Per Credit")

**Response:**
```json
{
  "tuitionUnit": {
    "id": "...",
    "code": "CREDIT_2024",
    "amount": 500000,
    "currency": "VND",
    "effectiveDate": "2024-01-01",
    "expirationDate": "2024-12-31"
  }
}
```

## Cấu Trúc Component

### 1. TuitionReportByYear.tsx
- Component chính cho báo cáo theo năm học
- Chứa: YearSelector, TuitionTable, TuitionChart

### 2. TuitionReportByMajor.tsx
- Component chính cho báo cáo theo ngành
- Chứa: MajorSelector, TuitionTrendChart, TuitionTable

### 3. TuitionTable.tsx
- Bảng hiển thị dữ liệu học phí
- Sortable, exportable

### 4. TuitionTrendChart.tsx
- Biểu đồ xu hướng học phí
- Sử dụng Recharts

## Logic Tính Toán (Pseudo Code)

```javascript
function calculateMinTuitionForMajor(majorId, academicYear) {
  // 1. Lấy tất cả Curriculum của ngành trong năm học
  const curricula = await getCurriculaByMajorAndYear(majorId, academicYear);
  
  if (curricula.length === 0) return null;
  
  // 2. Xác định năm bắt đầu
  const yearStart = parseInt(academicYear.split('-')[0]);
  
  // 3. Tìm TuitionUnit phù hợp
  const tuitionUnit = await getActiveTuitionUnit(yearStart, 'Per Credit');
  
  if (!tuitionUnit) return null;
  
  // 4. Tính học phí cho mỗi Curriculum
  const tuitions = curricula.map(curriculum => ({
    curriculum,
    tuition: curriculum.totalCredits * tuitionUnit.amount,
    creditPrice: tuitionUnit.amount
  }));
  
  // 5. Chọn học phí tối thiểu
  return tuitions.reduce((min, current) => 
    current.tuition < min.tuition ? current : min
  );
}
```

## Xử Lý Trường Hợp Đặc Biệt

1. **Không có TuitionUnit**: Hiển thị cảnh báo, không tính được học phí
2. **Nhiều TuitionUnit thỏa mãn**: Chọn giá thấp nhất
3. **Ngành không có Curriculum**: Bỏ qua trong báo cáo
4. **Năm học không có dữ liệu**: Hiển thị "N/A" hoặc bỏ qua

## Cải Tiến Tương Lai

1. **Lưu trữ học phí đã tính**: Tạo bảng `TuitionHistory` để lưu kết quả tính toán
2. **Học phí theo Course**: Tính học phí cho từng khóa học cụ thể
3. **So sánh nhiều năm**: So sánh học phí của tất cả ngành qua nhiều năm
4. **Dự báo học phí**: Dựa trên xu hướng để dự báo học phí năm tiếp theo
5. **Phân quyền**: Chỉ admin mới xem được báo cáo chi tiết




