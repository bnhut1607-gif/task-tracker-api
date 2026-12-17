# Task Tracker API

RESTful API quản lý công việc cá nhân: đăng ký, đăng nhập (JWT) và CRUD task.

**Công nghệ:** Node.js 24, Express 5, PostgreSQL 17, Sequelize 6, Zod, bcrypt, jsonwebtoken.

## 1. Cấu trúc thư mục

    task-tracker-api/
    ├── src/
    │   ├── config/db.js              # Kết nối PostgreSQL (Sequelize)
    │   ├── models/                   # User, Task và quan hệ giữa chúng
    │   ├── validators/               # Schema Zod kiểm tra dữ liệu đầu vào
    │   ├── middlewares/              # auth (JWT), validate, validateId
    │   ├── controllers/              # Logic nghiệp vụ
    │   ├── routes/                   # Định nghĩa endpoint
    │   ├── app.js                    # Cấu hình Express, xử lý lỗi chung
    │   └── server.js                 # Điểm khởi chạy
    ├── postman/                      # Postman Collection
    ├── Dockerfile
    ├── docker-compose.yml
    ├── .env.example
    └── README.md

Luồng một request: route -> validate -> controller -> model.

## 2. Thiết kế Database

**users**

| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | UUID | Khóa chính |
| email | STRING | Duy nhất, lưu chữ thường |
| password | STRING | Đã mã hóa bằng bcrypt |
| name | STRING | |
| createdAt, updatedAt | DATE | |

**tasks**

| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | UUID | Khóa chính |
| title | STRING | Bắt buộc |
| description | TEXT | |
| status | ENUM | TODO (mặc định), IN_PROGRESS, DONE |
| priority | ENUM | LOW, MEDIUM (mặc định), HIGH |
| dueDate | DATE | |
| userId | UUID | Khóa ngoại tới users.id, xóa user thì xóa task (CASCADE) |
| createdAt, updatedAt | DATE | |

**Quan hệ:** một User có nhiều Task (1-N), mỗi Task thuộc đúng một User.

**Phân quyền:** mọi truy vấn task đều kèm điều kiện `userId` lấy từ JWT, nên user A không thể xem, sửa, xóa task của user B. Trường hợp này trả 404 để không lộ việc task có tồn tại.

Bảng được tạo tự động khi server khởi động (`sequelize.sync()`).

## 3. Cài đặt và chạy

### Cách 1: Docker (một câu lệnh)

    docker compose up --build

API chạy tại http://localhost:3000 (kiểm tra: `GET /api/health`).

### Cách 2: Chạy local

Yêu cầu: Node.js 20 trở lên và một PostgreSQL đang chạy.

1. Cài thư viện:

       npm install

2. Tạo file môi trường và sửa lại nếu cần:

       cp .env.example .env

3. Tạo database `tasks` (ví dụ chạy PostgreSQL bằng Docker/Podman):

       docker run --name taskdb -e POSTGRES_PASSWORD=secret -e POSTGRES_DB=tasks -p 5432:5432 -d postgres:17

4. Chạy server:

       npm run dev

### Biến môi trường (`.env.example`)

| Biến | Ý nghĩa |
|---|---|
| PORT | Cổng chạy server |
| DATABASE_URL | Chuỗi kết nối PostgreSQL |
| JWT_SECRET | Khóa ký JWT. Giá trị `change-me` chỉ để chạy thử, hãy đổi thành chuỗi ngẫu nhiên dài khi triển khai thật |
| JWT_EXPIRES_IN | Thời hạn token, ví dụ 1d |

Tạo khóa ngẫu nhiên:

    node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
## 4. API

| Method | Endpoint | Mô tả | Auth |
|---|---|---|---|
| POST | /api/auth/register | Đăng ký (email, password, name) | Không |
| POST | /api/auth/login | Đăng nhập, trả về token | Không |
| POST | /api/tasks | Tạo task | Bearer |
| GET | /api/tasks | Danh sách task của tôi | Bearer |
| PUT | /api/tasks/:id | Cập nhật task | Bearer |
| DELETE | /api/tasks/:id | Xóa task | Bearer |

Header xác thực: `Authorization: Bearer <token>`

**Query cho GET /api/tasks:** `status`, `priority`, `search` (tìm gần đúng theo title, không phân biệt hoa thường), `page` (mặc định 1), `limit` (mặc định 10, tối đa 100).

Ví dụ phản hồi danh sách:

    {
      "data": [ ... ],
      "pagination": { "page": 1, "limit": 10, "total": 42, "totalPages": 5 }
    }

**Mã trạng thái:** 
200, 201 (thành công); 
400 (dữ liệu không hợp lệ, email trùng); 
401 (thiếu hoặc sai token, sai mật khẩu); 
404 (không tìm thấy hoặc không thuộc về bạn); 
500 (lỗi server). Mọi lỗi đều trả JSON dạng `{ "message": "..." }`, lỗi validate có thêm mảng `errors`.

## 5. Kiểm thử

Import `postman/task-tracker.postman_collection.json` vào Postman. Chạy Login trước, token sẽ được lưu tự động vào biến collection.

## 6. Chạy test

Unit test dùng bộ chạy test có sẵn của Node.js (`node:test`), không cần cài thêm thư viện và không cần database:

    npm test

Các test kiểm tra schema validate (đăng ký, đăng nhập, task, query lọc/phân trang) và các middleware (`auth`, `validate`, `validateId`).

Kiểm thử API đầy đủ (gồm cả phân quyền giữa hai user) chạy bằng Postman Collection: import `postman/task-tracker.postman_collection.json`, chọn Run collection. Mỗi request đều có assertion kiểm tra mã trạng thái.

## 7. Giới hạn và hướng cải thiện

- Bảng được tạo bằng `sequelize.sync()`. Khi triển khai thật nên dùng migration.
- Chưa có integration test chạy cùng database.
- Chưa có Swagger, tài liệu API nằm trong README và Postman Collection.
- Phần Docker (`Dockerfile`, `docker-compose.yml`) viết theo cấu hình chuẩn nhưng chưa được kiểm thử trên máy tác giả.
- Cần đổi `JWT_SECRET` khi triển khai thật.
