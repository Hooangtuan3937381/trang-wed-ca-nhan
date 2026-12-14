
#include <bits/stdc++.h>
using namespace std;

int main()
{
    long long n, k;
    cin >> n >> k;

    int a[n + 1];
    for (int i = 1; i <= n; i++) {
        cin >> a[i];
    }

    sort(a+ 1, a+ n + 1);

    int i = 1, j = n;
    long long dem = 0;

    while (i < j) {
        if (a[i] + a[j] <= k) {
            dem += j - i;
            i++;
        }
        else {
            j--;
        }
    }

    cout << dem;

    return 0;
}
