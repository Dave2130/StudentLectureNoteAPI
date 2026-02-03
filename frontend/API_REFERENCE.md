# Student Lecture Note API Verification & Reference

**Base URL**: `https://{host}/api`
**Auth Header**: `Authorization: Bearer <token>`

---

## 🏗️ TypeScript Interfaces

Copy these into your frontend project (e.g., `src/types/api.ts`).

### Auth & User
```typescript
// Roles are: "Admin" | "Student"
export type UserRole = "Admin" | "Student";

export interface RegisterRequest {
  email: string;
  password: string;
  role?: UserRole; // Default: Student
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  expiresAt: string; // ISO Date String
}

export interface UserDto {
  id: string; // GUID
  email: string;
  roles: string[];
}
```

### Student
```typescript
export interface StudentCreateDto {
  email: string;
  password: string;
  // Add other fields if extended in backend
}

export interface StudentDto {
  id: string;
  email: string;
  // ...
}
```

### Course
```typescript
export interface Course {
  id: number;
  title: string;
  description: string;
  createdAt: string; // ISO Date
}

export interface CreateCourseRequest {
  title: string;
  description: string;
}

export interface UpdateCourseRequest {
  title?: string;
  description?: string;
}
```

### Document (Lecture Notes)
```typescript
export interface DocumentDto {
  id: string; // GUID
  title: string;
  fileName: string;
  uploadedAt: string; // ISO Date
}

// For Upload: Use FormData
// formData.append("title", title);
// formData.append("file", fileObject);
```

---

## 📡 API Endpoints

### 1. Authentication
**Prefix**: `/api/auth`

| Action | Method | URL | Body | Response |
| :--- | :--- | :--- | :--- | :--- |
| **Login** | `POST` | `/login` | `LoginRequest` | `AuthResponse` |
| **Register** | `POST` | `/register` | `RegisterRequest` | `{ message: string }` |
| **Verify OTP** | `POST` | `/verify-otp?otp=123456` | - | `{ message: string }` |
| **Resend OTP** | `POST` | `/resend-otp` | `{ email: string }` | `{ message: string }` |
| **Forgot Password** | `POST` | `/forgot-password` | `{ email: string }` | `{ message: string }` |
| **Reset Password** | `POST` | `/reset-password` | `{ email, token, newPassword }` | `{ message: string }` |

### 2. Courses (Student View)
**Prefix**: `/api/student/Course`

> **Note**: These endpoints use the `student` controller but access same data.

| Action | Method | URL | Params | Response |
| :--- | :--- | :--- | :--- | :--- |
| **Browse** | `GET` | `/browse` | - | `Course[]` |
| **Search** | `GET` | `/search` | `?keyword=abc` (Required) | `Course[]` |
| **Filter** | `GET` | `/filter` | `?keyword=abc` (Optional) | `Course[]` |

### 3. Documents (Lecture Notes)
**Prefix**: `/api/student/Document`

| Action | Method | URL | Body | Response |
| :--- | :--- | :--- | :--- | :--- |
| **List All** | `GET` | `/` | - | `DocumentDto[]` |
| **Upload** | `POST` | `/upload` | `FormData` (title, file) | `DocumentDto` |
| **Download** | `GET` | `/download/{id}` | - | `Blob/File` |
| **Delete** | `DELETE` | `/{id}` | - | `204 No Content` |

### 4. Admin Management
**Prefix**: `/api/admin`

| Action | Method | URL | Body | Response |
| :--- | :--- | :--- | :--- | :--- |
| **Get Students** | `GET` | `/Student` | - | `StudentDto[]` |
| **Create Student** | `POST` | `/Student` | `StudentCreateDto` | `StudentDto` |
| **Create Course** | `POST` | `/student/Course/create` | `CreateCourseRequest` | `Course` |
| **Update Course** | `PUT` | `/student/Course/update/{id}` | `UpdateCourseRequest` | `200 OK` |
| **Delete Course** | `DELETE` | `/student/Course/delete/{id}` | - | `200 OK` |

---

## 🛠️ Implementation Tips

### Axios Client Example
```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://localhost:7077/api',
});

// Add Token Interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const login = async (creds: LoginRequest) => {
  const { data } = await api.post<AuthResponse>('/auth/login', creds);
  return data;
};

export const uploadDocument = async (title: string, file: File) => {
  const formData = new FormData();
  formData.append('title', title);
  formData.append('file', file);
  
  const { data } = await api.post<DocumentDto>('/student/Document/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};
```
