
#define UNICODE
#define _UNICODE

#include <iostream>
#include <string>
#include <windows.h>
#include <winhttp.h>
#include <conio.h>

#include "third_party/nlohmann/json.hpp"

using namespace std;
using json = nlohmann::json;

// Cau truc luu ket qua HTTP
struct HttpResponse {
    DWORD statusCode = 0;
    string body;
};

// Ham gui yeu cau HTTP den FastAPI
HttpResponse guiYeuCau(
    const wchar_t* method,
    const wchar_t* path,
    const string& body = "",
    const string& token = ""
) {
    HttpResponse result;

    HINTERNET session = WinHttpOpen(
        L"SchoolManagement/1.0",
        WINHTTP_ACCESS_TYPE_DEFAULT_PROXY,
        WINHTTP_NO_PROXY_NAME,
        WINHTTP_NO_PROXY_BYPASS,
        0
    );

    if (!session) {
        cerr << "Khong khoi tao duoc WinHTTP!\n";
        return result;
    }

    HINTERNET connection = WinHttpConnect(
        session,
        L"127.0.0.1",
        8000,
        0
    );

    if (!connection) {
        cerr << "Khong ket noi duoc FastAPI!\n";
        WinHttpCloseHandle(session);
        return result;
    }

    HINTERNET request = WinHttpOpenRequest(
        connection,
        method,
        path,
        NULL,
        WINHTTP_NO_REFERER,
        WINHTTP_DEFAULT_ACCEPT_TYPES,
        0
    );

    if (!request) {
        cerr << "Khong tao duoc HTTP request!\n";
        WinHttpCloseHandle(connection);
        WinHttpCloseHandle(session);
        return result;
    }

    wstring headers = L"Accept: application/json\r\n";

    if (!body.empty()) {
        headers += L"Content-Type: application/json\r\n";
    }

    if (!token.empty()) {
        string auth = "Authorization: Bearer " + token;
        headers += wstring(auth.begin(), auth.end()) + L"\r\n";
    }

    if (body.size() > MAXDWORD) {
        cerr << "Du lieu gui qua lon!\n";
        WinHttpCloseHandle(request);
        WinHttpCloseHandle(connection);
        WinHttpCloseHandle(session);
        return result;
    }

    BOOL sent = WinHttpSendRequest(
        request,
        headers.c_str(),
        static_cast<DWORD>(-1),
        body.empty()
            ? WINHTTP_NO_REQUEST_DATA
            : const_cast<char*>(body.data()),
        static_cast<DWORD>(body.size()),
        static_cast<DWORD>(body.size()),
        0
    );

    if (!sent || !WinHttpReceiveResponse(request, NULL)) {
        cerr << "Loi HTTP: " << GetLastError() << '\n';
    }
    else {
        DWORD size = sizeof(DWORD);

        WinHttpQueryHeaders(
            request,
            WINHTTP_QUERY_STATUS_CODE | WINHTTP_QUERY_FLAG_NUMBER,
            WINHTTP_HEADER_NAME_BY_INDEX,
            &result.statusCode,
            &size,
            WINHTTP_NO_HEADER_INDEX
        );

        // Doc noi dung phan hoi
        while (true) {
            DWORD available = 0;

            if (!WinHttpQueryDataAvailable(
                request, &available
            )) {
                cerr << "Loi doc du lieu!\n";
                break;
            }

            if (available == 0) {
                break;
            }

            string buffer(available, '\0');
            DWORD downloaded = 0;

            if (!WinHttpReadData(
                request,
                buffer.data(),
                available,
                &downloaded
            )) {
                cerr << "Loi nhan du lieu!\n";
                break;
            }

            result.body.append(buffer.data(), downloaded);
        }
    }

    WinHttpCloseHandle(request);
    WinHttpCloseHandle(connection);
    WinHttpCloseHandle(session);

    return result;
}

// Nhap mat khau, khong hien noi dung tren man hinh
string nhapMatKhau() {
    string password;

    cout << "Mat khau: ";

    while (true) {
        int ch = _getch();

        if (ch == 13) {
            break;
        }

        if (ch == 8) {
            if (!password.empty()) {
                password.pop_back();
                cout << "\b \b";
            }
        }
        else if (ch >= 32 && ch != 127) {
            password += static_cast<char>(ch);
            cout << '*';
        }
    }

    cout << '\n';

    return password;

}
// ============================================
// HAM THEM HOC SINH
// ============================================

void themHocSinh(const string& accessToken) {

    string ma, hoTen;

    cout << "\n===== THEM HOC SINH =====\n";

    cout << "Ma hoc sinh: ";
    getline(cin, ma);

    cout << "Ho ten: ";
    getline(cin, hoTen);

    if (ma.empty() || hoTen.empty()) {
        cout << "Thong tin khong duoc de trong!\n";
        return;
    }

    // Tao du lieu JSON
    json duLieu = {
        {"student_code", ma},
        {"full_name", hoTen}
    };

    cout << "\nDang gui du lieu len may chu...\n";

    // Goi API POST /students
    HttpResponse ketQua = guiYeuCau(
        L"POST",
        L"/students",
        duLieu.dump(),
        accessToken
    );

    cout << "HTTP Status: "
         << ketQua.statusCode << '\n';

    if (ketQua.statusCode == 201) {

        try {
            json phanHoi = json::parse(ketQua.body);

            cout << "\nThem hoc sinh thanh cong!\n";

            if (phanHoi.contains("student")
                && phanHoi["student"].is_object()) {

                json hs = phanHoi["student"];

                cout << "Ma: "
                     << hs.value("student_code", "")
                     << '\n';

                cout << "Ho ten: "
                     << hs.value("full_name", "")
                     << '\n';
            }
        }
        catch (const json::exception& error) {
            cerr << "Loi JSON: "
                 << error.what() << '\n';
        }
    }
    else {
        cout << "\nThem hoc sinh that bai!\n";
        cout << "Chi tiet: " << ketQua.body << '\n';
    }
}
int main() {
    string email;
    string password;

    cout << "================================\n";
    cout << "       SCHOOL MANAGEMENT\n";
    cout << "================================\n";

    cout << "Email: ";
    getline(cin, email);

    password = nhapMatKhau();

    // Tao du lieu dang nhap JSON
    json duLieu = {
        {"email", email},
        {"password", password}
    };

    // Xoa ban mat khau sau khi da tao request body
    fill(password.begin(), password.end(), '\0');
    password.clear();

    cout << "\nDang dang nhap...\n";

    // Gui POST /auth/login
    HttpResponse dangNhap = guiYeuCau(
        L"POST",
        L"/auth/login",
        duLieu.dump()
    );

    duLieu = nullptr;

    if (dangNhap.statusCode != 200) {
        cout << "\nDang nhap that bai!\n";
        cout << "HTTP: " << dangNhap.statusCode << '\n';

        try {
            json loi = json::parse(dangNhap.body);
            cout << "Thong bao: "
                 << loi.value("detail", json("Loi khong xac dinh"))
                 << '\n';
        }
        catch (...) {
            cout << dangNhap.body << '\n';
        }

        return 1;
    }

    // Phan tich JSON
    json ketQua;

    try {
        ketQua = json::parse(dangNhap.body);
    }
    catch (...) {
        cerr << "Phan hoi JSON khong hop le!\n";
        return 1;
    }

    // Lay Access Token
    string accessToken;

    if (!ketQua.contains("access_token")) {
        cerr << "Khong nhan duoc Access Token!\n";
        return 1;
    }

    accessToken = ketQua["access_token"].get<string>();

    cout << "\nDang nhap thanh cong!\n";
    cout << "Email: "
         << ketQua["user"].value("email", "") << '\n';

    cout << "Access Token: Da nhan (khong hien thi)\n";

    // Kiem tra token bang GET /auth/me
    cout << "\nDang xac minh tai khoan...\n";

    HttpResponse xacMinh = guiYeuCau(
        L"GET",
        L"/auth/me",
        "",
        accessToken
    );

    if (xacMinh.statusCode == 200) {
        json nguoiDung = json::parse(xacMinh.body);

        cout << "\n===== THONG TIN TAI KHOAN =====\n";
        cout << "ID: "
             << nguoiDung.value("id", "") << '\n';

        cout << "Email: "
             << nguoiDung.value("email", "") << '\n';

        cout << "Trang thai: Dang nhap hop le\n";

// ============================================
// LAY DANH SACH HOC SINH
// ============================================

cout << "\nDang tai danh sach hoc sinh...\n";

HttpResponse danhSach = guiYeuCau(
    L"GET",
    L"/students",
    "",
    accessToken
);

if (danhSach.statusCode == 200) {
    try {
        json duLieu = json::parse(danhSach.body);

        cout << "\n===== DANH SACH HOC SINH =====\n";

        int tongSo = duLieu.value("count", 0);

        cout << "Tong so hoc sinh: "
             << tongSo << "\n\n";

        if (duLieu.contains("students")
            && duLieu["students"].is_array()) {

            for (const auto& hs : duLieu["students"]) {

                cout << "Ma hoc sinh: "
                     << hs.value(
                         "student_code",
                         string("")
                     ) << '\n';

                cout << "Ho ten: "
                     << hs.value(
                         "full_name",
                         string("")
                     ) << '\n';

                string ngaySinh = "Chua cap nhat";

                if (hs.contains("date_of_birth")
                    && hs["date_of_birth"].is_string()) {

                    ngaySinh = hs["date_of_birth"].get<string>();
                }

                cout << "Ngay sinh: "
                     << ngaySinh << '\n';

                cout << "------------------------------\n";
            }
        }
    }
    catch (const json::exception& error) {
        cerr << "Loi phan tich JSON: "
             << error.what() << '\n';
    }
}
else {
    cout << "Khong tai duoc danh sach hoc sinh!\n";
    cout << "HTTP Status: "
         << danhSach.statusCode << '\n';
}

    }
    else {
        cout << "Khong xac minh duoc tai khoan!\n";
        cout << "HTTP: " << xacMinh.statusCode << '\n';
    }

    cout << "\nChuong trinh ket thuc.\n";
string luaChon;

cout << "\nBan co muon them hoc sinh? (y/n): ";
getline(cin, luaChon);

if (luaChon == "y" || luaChon == "Y") {
    themHocSinh(accessToken);
}
    return 0;
}
