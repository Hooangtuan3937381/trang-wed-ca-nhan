
#define UNICODE
#define _UNICODE

#include <iostream>
#include <string>
#include <windows.h>
#include <winhttp.h>

#include "third_party/nlohmann/json.hpp"

using namespace std;
using json = nlohmann::json;

int main() {

    // 1. Khoi tao WinHTTP
    HINTERNET session = WinHttpOpen(
        L"SchoolManagement/1.0",
        WINHTTP_ACCESS_TYPE_DEFAULT_PROXY,
        WINHTTP_NO_PROXY_NAME,
        WINHTTP_NO_PROXY_BYPASS,
        0
    );

    if (!session) {
        cerr << "Loi WinHttpOpen: " << GetLastError() << '\n';
        return 1;
    }

    // 2. Ket noi den FastAPI
    HINTERNET connection = WinHttpConnect(
        session,
        L"127.0.0.1",
        8000,
        0
    );

    if (!connection) {
        cerr << "Loi WinHttpConnect: "
             << GetLastError() << '\n';

        WinHttpCloseHandle(session);
        return 1;
    }

    // 3. Tao yeu cau GET /health
    HINTERNET request = WinHttpOpenRequest(
        connection,
        L"GET",
        L"/health",
        NULL,
        WINHTTP_NO_REFERER,
        WINHTTP_DEFAULT_ACCEPT_TYPES,
        0
    );

    if (!request) {
        cerr << "Loi WinHttpOpenRequest: "
             << GetLastError() << '\n';

        WinHttpCloseHandle(connection);
        WinHttpCloseHandle(session);
        return 1;
    }

    // 4. Gui yeu cau HTTP
    BOOL sent = WinHttpSendRequest(
        request,
        WINHTTP_NO_ADDITIONAL_HEADERS,
        0,
        WINHTTP_NO_REQUEST_DATA,
        0,
        0,
        0
    );

    if (!sent) {
        cerr << "Loi gui request: "
             << GetLastError() << '\n';

        WinHttpCloseHandle(request);
        WinHttpCloseHandle(connection);
        WinHttpCloseHandle(session);
        return 1;
    }

    // 5. Nhan phan hoi
    if (!WinHttpReceiveResponse(request, NULL)) {
        cerr << "Loi nhan response: "
             << GetLastError() << '\n';

        WinHttpCloseHandle(request);
        WinHttpCloseHandle(connection);
        WinHttpCloseHandle(session);
        return 1;
    }

    // 6. Lay ma HTTP
    DWORD statusCode = 0;
    DWORD statusSize = sizeof(statusCode);

    if (!WinHttpQueryHeaders(
        request,
        WINHTTP_QUERY_STATUS_CODE | WINHTTP_QUERY_FLAG_NUMBER,
        WINHTTP_HEADER_NAME_BY_INDEX,
        &statusCode,
        &statusSize,
        WINHTTP_NO_HEADER_INDEX
    )) {
        cerr << "Loi doc HTTP status: "
             << GetLastError() << '\n';

        WinHttpCloseHandle(request);
        WinHttpCloseHandle(connection);
        WinHttpCloseHandle(session);
        return 1;
    }

    // 7. Doc noi dung JSON
    string responseBody;

    while (true) {
        DWORD available = 0;

        if (!WinHttpQueryDataAvailable(request, &available)) {
            cerr << "Loi kiem tra du lieu: "
                 << GetLastError() << '\n';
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
            cerr << "Loi doc du lieu: "
                 << GetLastError() << '\n';
            break;
        }

        responseBody.append(buffer.data(), downloaded);
    }

    // 8. In ket qua
    cout << "\n===== API RESPONSE =====\n";
    cout << "HTTP Status: " << statusCode << '\n';

    try {
        json duLieu = json::parse(responseBody);

        cout << "Status: "
             << duLieu.value("status", "unknown") << '\n';

        cout << "Service: "
             << duLieu.value("service", "unknown") << '\n';

        cout << "\nKet noi FastAPI thanh cong!\n";
    }
    catch (const json::exception& error) {
        cerr << "Loi JSON: " << error.what() << '\n';
        cout << "Response: " << responseBody << '\n';
    }

    // 9. Dong ket noi
    WinHttpCloseHandle(request);
    WinHttpCloseHandle(connection);
    WinHttpCloseHandle(session);

    return 0;
}
