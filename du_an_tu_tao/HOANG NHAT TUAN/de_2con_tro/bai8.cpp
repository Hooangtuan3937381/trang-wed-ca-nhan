
#include <bits/stdc++.h>
using namespace std;

long long a[5005], b[5005], K, N, M;

long long dem(long long x) {
    int l = 0, r = N - 1;
    long long ans = 0;

    while (l < r) {
        if (a[l] + a[r] <= x) {
            ans += r - l;
            l++;
        }
        else {
            r--;
        }
    }

    return ans;
}

long long cach(long long k) {
    return dem(k + K) - dem(k - K - 1);
}

int main() {
    cin >> N >> M >> K;

    for (int i = 0; i < N; i++)
        cin >> a[i];

    for (int i = 0; i < M; i++)
        cin >> b[i];

    sort(a, a + N);

    for (int i = 0; i < M; i++) {
        cout << cach(b[i]) << "\n";
    }

    return 0;
}
