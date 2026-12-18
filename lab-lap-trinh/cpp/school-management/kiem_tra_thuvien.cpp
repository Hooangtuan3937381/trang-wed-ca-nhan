
#define UNICODE
#define _UNICODE

#include <iostream>
#include <windows.h>
#include <winhttp.h>

#include "third_party/nlohmann/json.hpp"

using namespace std;
using json = nlohmann::json;

int main() {
    // Kiem tra thu vien JSON
    json duLieu = {
        {"project", "School Management"},
        {"language", "C++"},
        {"status", "OK"}
    };

    cout << "===== JSON TEST =====\n";
    cout << duLieu.dump(4) << "\n";

    // Kiem tra WinHTTP
    HINTERNET session = WinHttpOpen(
        L"SchoolManagement/1.0",
        WINHTTP_ACCESS_TYPE_DEFAULT_PROXY,
        WINHTTP_NO_PROXY_NAME,
        WINHTTP_NO_PROXY_BYPASS,
        0
    );

    if (session == NULL) {
        cerr << "WinHTTP error: " << GetLastError() << '\n';
        return 1;
    }

    cout << "\nWinHTTP initialized successfully!\n";

    WinHttpCloseHandle(session);

    cout << "All libraries are working!\n";

    return 0;
}
