#include <bits/stdc++.h>

using namespace std;

long long n, k;
long long a[100005];

long long demhop(long long x)
{
    long long hop = 1, tong = 0;

    for(int i = 0; i < n; i++)
    {
        if(tong + a[i] <= x)
            tong += a[i];
        else
        {
            hop++;
            tong = a[i];
        }
    }

    return hop;
}

int main()
{
    cin >> n >> k;

    long long l = 0, r = 0;

    for(int i = 0; i < n; i++)
    {
        cin >> a[i];

        l = max(l, a[i]);
        r += a[i];
    }

    long long ans = r;

    while(l <= r)
    {
        long long mid = (l + r) / 2;

        if(demhop(mid) <= k)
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
