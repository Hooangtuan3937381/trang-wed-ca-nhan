#include <bits/stdc++.h>
using namespace std;
pair<long long, long long> a[100005];
int main()
{
    int n;
    cin >> n;

    for (int i = 1; i <= n; i++) {
        cin >> a[i].first >> a[i].second;
    }

    sort(a + 1, a + n + 1);

    long long d = a[1].first;
    long long c = a[1].second;

    long long kq1 = 0, kq2 = 0;

    for (int i = 1; i <= n; i++) {

        if (a[i].first <= c) {
            c = max(c, a[i].second);
        }
        else {
            kq1 = max(kq1, c - d);
            kq2 = max(kq2, a[i].first - c);

            d = a[i].first;
            c = a[i].second;
        }
    }

    kq1 = max(kq1, c - d);

    cout << kq1 << " " << kq2;

    return 0;
}
