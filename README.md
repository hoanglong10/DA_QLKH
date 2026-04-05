# DA_QLKH - Hệ thống Quản lý Kho hàng

Dự án đồ án tốt nghiệp về hệ thống quản lý kho hàng với tích hợp AI.

## Cấu trúc dự án

### Backend (BE_QLKH)
- **Kiến trúc**: Microservices với Spring Boot
- **Services**:
  - `api-gateway`: API Gateway
  - `discovery-server`: Eureka Discovery Server
  - `auth-service`: Xác thực và phân quyền
  - `product-service`: Quản lý sản phẩm
  - `inventory-service`: Quản lý kho hàng
  - `order-service`: Quản lý đơn hàng
  - `promotion-service`: Quản lý khuyến mãi
  - `ai-service`: Tích hợp AI (Gemini, Groq)
  - `settings-cms-service`: Quản lý cài đặt và CMS

### Frontend (FE_QLKH)
- **Framework**: Next.js 14 với TypeScript
- **Styling**: Tailwind CSS
- **Features**:
  - Dashboard quản lý
  - Quản lý sản phẩm, kho hàng
  - Báo cáo và thống kê
  - Tích hợp AI Assistant

## Cài đặt và chạy dự án

### Backend
```bash
cd BE_QLKH
# Copy và cấu hình file .env
cp .env.example .env
# Chỉnh sửa .env với API keys của bạn

# Chạy từng service hoặc sử dụng Docker
docker-compose up -d
```

### Frontend
```bash
cd FE_QLKH
npm install
npm run dev
```

## Cấu hình

### Environment Variables
Tạo file `.env` trong thư mục `BE_QLKH` với nội dung:
```
GROQ_API_KEY=your_groq_api_key_here
# GEMINI_API_KEY=your_gemini_api_key_here
```

## Tính năng chính

- ✅ Quản lý sản phẩm và danh mục
- ✅ Quản lý kho hàng (nhập/xuất)
- ✅ Quản lý đơn hàng
- ✅ Báo cáo và thống kê
- ✅ Tích hợp AI cho dự đoán và phân tích
- ✅ Hệ thống phân quyền
- ✅ Dashboard trực quan

## Công nghệ sử dụng

### Backend
- Spring Boot 3.x
- Spring Cloud (Gateway, Eureka)
- Spring Security + JWT
- JPA/Hibernate
- MySQL/PostgreSQL
- Docker

### Frontend
- Next.js 14
- TypeScript
- Tailwind CSS
- Zustand (State Management)
- Axios

### AI Integration
- Google Gemini API
- Groq API
- OCR cho nhận diện hình ảnh
- Phân tích dữ liệu và dự đoán

## Tác giả

Hoàng Long - DA_QLKH Project