
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;

    int a[100005];

    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }

    long long dem = 0;

    for (int i = 0; i < n; i++) {
        int nho = a[i];
        int lon = a[i];
        for (int j = i; j < n; j++) {
            nho = min(nho, a[j]);
            lon = max(lon, a[j]);
            if (lon - nho == j - i) {
                dem++;
            }
        }
    }
    cout << dem;

    return 0;
}
