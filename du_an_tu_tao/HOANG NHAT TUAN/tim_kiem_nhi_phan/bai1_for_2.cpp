#include <bits/stdc++.h>

using namespace std;

long long n, s;
long long a[100005];

bool check(long long k)
{
    long long tong = 0;

    for (int i = 0; i < k; i++)
        tong += a[i];

    if (tong >= s)
        return true;

    for (int i = k; i < n; i++)
    {
        tong += a[i] - a[i - k];

        if (tong >= s)
            return true;
    }

    return false;
}

int main()
{
    cin >> n >> s;
    for (int i = 0; i < n; i++)
    {
        cin >> a[i];
    }
    long long l = 1, r = n;
    long long ans = n;
    while (l <= r)
    {
        long long mid = (l + r) / 2;
        if (check(mid))
        {
            ans = mid;
            r = mid - 1;
        }
        else
        {
            l = mid + 1;
        }
    }
    cout << ans;
    return 0;
}