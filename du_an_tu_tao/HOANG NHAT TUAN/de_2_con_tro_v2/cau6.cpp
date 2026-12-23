#include <bits/stdc++.h>
using namespace std;

int main()
{
    int n;
    long long x;
    cin >> n >> x;

    pair<long long, int> a[5005];

    for (int i = 0; i < n; i++)
    {
        cin >> a[i].first;
        a[i].second = i + 1;
    }

    sort(a, a + n);

    for (int i = 0; i < n - 2; i++)
    {
        int l = i + 1;
        int r = n - 1;

        while (l < r)
        {
            long long tong = a[i].first + a[l].first + a[r].first;

            if (tong == x)
            {
                cout << a[i].second << " "
                     << a[l].second << " "
                     << a[r].second;
                return 0;
            }
            else if (tong < x)
            {
                l++;
            }
            else
            {
                r--;
            }
        }
    }

    cout << "IMPOSSIBLE";
    return 0;
}
