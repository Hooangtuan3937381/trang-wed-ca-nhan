
import os
import httpx
from fastapi.middleware.cors import CORSMiddleware
from datetime import date
from uuid import UUID
from dotenv import load_dotenv
from fastapi import (
    FastAPI,
    HTTPException,
    Depends
)
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field

# Doc cau hinh
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL", "").rstrip("/")
SUPABASE_KEY = os.getenv("SUPABASE_PUBLISHABLE_KEY", "")

app = FastAPI(
    title="School Management API",
    description="Backend quan ly truong hoc",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"]
)
bearer_scheme = HTTPBearer()
class StudentCreate(BaseModel):
    student_code: str = Field(min_length=1, max_length=30)
    full_name: str = Field(min_length=1, max_length=150)
    date_of_birth: str | None = None
# Du lieu cap nhat hoc sinh
class StudentUpdate(BaseModel):
    full_name: str | None = Field(
        default=None,
        min_length=1,
        max_length=150
    )

    date_of_birth: date | None = None

class StudentStatusUpdate(BaseModel):
    is_active: bool

# Du lieu dang nhap
class LoginRequest(BaseModel):
    email: str
    password: str


@app.get("/")
def trang_chu():
    return {
        "message": "School Management API is running"
    }


@app.get("/health")
def kiem_tra():
    return {
        "status": "ok",
        "service": "school-management-api"
    }


# Kiem tra ket noi Supabase Auth
@app.get("/health/supabase")
async def kiem_tra_supabase():

    if not SUPABASE_URL or not SUPABASE_KEY:
        raise HTTPException(
            status_code=500,
            detail="Thieu cau hinh Supabase"
        )

    try:
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.get(
                f"{SUPABASE_URL}/auth/v1/health",
                headers={
                    "apikey": SUPABASE_KEY
                }
            )

        response.raise_for_status()

        return {
            "status": "ok",
            "service": "supabase-auth"
        }

    except httpx.RequestError as error:
        raise HTTPException(
            status_code=502,
            detail="Khong the ket noi Supabase"
        ) from error

    except httpx.HTTPStatusError as error:
        raise HTTPException(
            status_code=502,
            detail="Supabase Auth khong phan hoi thanh cong"
        ) from error


# API DANG NHAP
@app.post("/auth/login")
async def dang_nhap(data: LoginRequest):

    if not SUPABASE_URL or not SUPABASE_KEY:
        raise HTTPException(
            status_code=500,
            detail="Thieu cau hinh Supabase"
        )

    try:
        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.post(
                f"{SUPABASE_URL}/auth/v1/token",
                params={"grant_type": "password"},
                headers={
                    "apikey": SUPABASE_KEY
                },
                json={
                    "email": data.email,
                    "password": data.password
                }
            )

        if response.status_code in (400, 401, 422):
            raise HTTPException(
                status_code=401,
                detail="Email hoac mat khau khong dung"
            )

        if response.status_code >= 400:
            raise HTTPException(
                status_code=502,
                detail="Loi tu dich vu xac thuc Supabase"
            )

        ket_qua = response.json()
        user = ket_qua["user"]

        return {
            "message": "Dang nhap thanh cong",
            "access_token": ket_qua["access_token"],
            "refresh_token": ket_qua.get("refresh_token"),
            "token_type": ket_qua.get("token_type", "bearer"),
            "expires_in": ket_qua.get("expires_in"),
            "user": {
                "id": user["id"],
                "email": user.get("email")
            }
        }

    except httpx.RequestError as error:
        raise HTTPException(
            status_code=502,
            detail="Khong the ket noi Supabase Auth"
        ) from error


# API KIEM TRA NGUOI DANG DANG NHAP
@app.get("/auth/me")
async def thong_tin_tai_khoan(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)
):
    token = credentials.credentials

    try:
        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.get(
                f"{SUPABASE_URL}/auth/v1/user",
                headers={
                    "apikey": SUPABASE_KEY,
                    "Authorization": f"Bearer {token}"
                }
            )

        if response.status_code == 401:
            raise HTTPException(
                status_code=401,
                detail="Phien dang nhap khong hop le"
            )

        response.raise_for_status()

        user = response.json()

        return {
            "id": user["id"],
            "email": user.get("email"),
            "authenticated": True
        }

    except httpx.RequestError as error:
        raise HTTPException(
            status_code=502,
            detail="Khong the xac minh tai khoan"
        ) from error



# ============================================
# API: DANH SACH HOC SINH
# ============================================

@app.get("/students")
async def danh_sach_hoc_sinh(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)
):
    if not SUPABASE_URL or not SUPABASE_KEY:
        raise HTTPException(
            status_code=500,
            detail="Thieu cau hinh Supabase"
        )

    # Lay Access Token cua nguoi dang nhap
    token = credentials.credentials

    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {token}"
    }

    params = {
        "select": "id,student_code,full_name,date_of_birth,is_active,created_at",
        "order": "created_at.desc"
    }

    try:
        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.get(
                f"{SUPABASE_URL}/rest/v1/students",
                headers=headers,
                params=params
            )

            if response.status_code >= 400:
                try:
                    chi_tiet = response.json()
                except ValueError:
                    chi_tiet = {
                        "message": response.text[:1000]
                    }

                print(
                    f"Supabase POST /students: "
                    f"HTTP {response.status_code} - {chi_tiet}"
                )

                raise HTTPException(
                        status_code=response.status_code,
                        detail=chi_tiet
                        )

        students = response.json()

        return {
            "success": True,
            "count": len(students),
            "students": students
        }

    except httpx.RequestError as error:
        raise HTTPException(
            status_code=502,
            detail="Khong the ket noi Supabase Database"
        ) from error



# ============================================
# API: THEM HOC SINH
# ============================================

@app.post("/students", status_code=201)
async def them_hoc_sinh(
    data: StudentCreate,
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)
):
    token = credentials.credentials

    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
        "Prefer": "return=representation"
    }

    du_lieu = data.model_dump(exclude_none=True)

    try:
        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.post(
                f"{SUPABASE_URL}/rest/v1/students",
                headers=headers,
                json=du_lieu
            )

        if response.status_code >= 400:
            try:
                chi_tiet = response.json()
            except ValueError:
                chi_tiet = {"message": response.text[:1000]}

            print(
                "SUPABASE INSERT ERROR:",
                response.status_code,
                chi_tiet
            )

            raise HTTPException(
                status_code=response.status_code,
                detail=chi_tiet
            )

        ket_qua = response.json()

        return {
            "success": True,
            "message": "Them hoc sinh thanh cong",
            "student": ket_qua[0] if ket_qua else None
        }

    except httpx.RequestError as error:
        print("CONNECTION ERROR:", str(error))
        raise HTTPException(
            status_code=502,
            detail="Khong the ket noi Supabase"
        ) from error

# ============================================
# API: CAP NHAT THONG TIN HOC SINH
# ============================================

@app.patch("/students/{student_id}")
async def cap_nhat_hoc_sinh(
    student_id: UUID,
    data: StudentUpdate,
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)
):
    token = credentials.credentials

    # Chuyen du lieu Pydantic thanh JSON
    du_lieu = data.model_dump(
        exclude_unset=True,
        mode="json"
    )

    if not du_lieu:
        raise HTTPException(
            status_code=400,
            detail="Khong co thong tin can cap nhat"
        )

    if "full_name" in du_lieu:
        ten = du_lieu["full_name"]

        if ten is None or not ten.strip():
            raise HTTPException(
                status_code=422,
                detail="Ho ten khong duoc de trong"
            )

        du_lieu["full_name"] = ten.strip()

    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
        "Prefer": "return=representation"
    }

    params = {
        "id": f"eq.{student_id}",
        "select": "id,student_code,full_name,date_of_birth,created_at"
    }

    try:
        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.patch(
                f"{SUPABASE_URL}/rest/v1/students",
                headers=headers,
                params=params,
                json=du_lieu
            )

        if response.status_code >= 400:
            try:
                chi_tiet = response.json()
            except ValueError:
                chi_tiet = {"message": response.text[:1000]}

            print(
                "SUPABASE UPDATE ERROR:",
                response.status_code,
                chi_tiet
            )

            raise HTTPException(
                status_code=response.status_code,
                detail=chi_tiet
            )

        ket_qua = response.json()

        if not ket_qua:
            raise HTTPException(
                status_code=404,
                detail="Khong tim thay hoc sinh hoac khong co quyen cap nhat"
            )

        return {
            "success": True,
            "message": "Cap nhat hoc sinh thanh cong",
            "student": ket_qua[0]
        }

    except httpx.RequestError as error:
        raise HTTPException(
            status_code=502,
            detail="Khong the ket noi Supabase"
        ) from error



# ============================================
# API: THAY DOI TRANG THAI HOC SINH
# ============================================

@app.patch("/students/{student_id}/status")
async def cap_nhat_trang_thai_hoc_sinh(
    student_id: UUID,
    data: StudentStatusUpdate,
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)
):
    token = credentials.credentials

    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
        "Prefer": "return=representation"
    }

    params = {
        "id": f"eq.{student_id}",
        "select": "id,student_code,full_name,is_active"
    }

    try:
        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.patch(
                f"{SUPABASE_URL}/rest/v1/students",
                headers=headers,
                params=params,
                json=data.model_dump()
            )

        if response.status_code >= 400:
            try:
                chi_tiet = response.json()
            except ValueError:
                chi_tiet = {"message": response.text[:1000]}

            print("SUPABASE STATUS ERROR:", chi_tiet)

            raise HTTPException(
                status_code=response.status_code,
                detail=chi_tiet
            )

        ket_qua = response.json()

        if not ket_qua:
            raise HTTPException(
                status_code=404,
                detail="Khong tim thay hoc sinh hoac khong co quyen"
            )

        return {
            "success": True,
            "message": (
                "Da khoi phuc hoc sinh"
                if data.is_active
                else "Da ngung hoat dong hoc sinh"
            ),
            "student": ket_qua[0]
        }

    except httpx.RequestError as error:
        raise HTTPException(
            status_code=502,
            detail="Khong the ket noi Supabase"
        ) from error
