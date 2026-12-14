#include <bits/stdc++.h>

using namespace std;
const long long maxn = 1e7 + 5;
long long P[maxn];
int main() {

    int n;
    long long k;
    cin >> n >> k;
    for (int i = 1; i <= n; i++) {
        long long x;
        cin >> x;
        P[i] = P[i - 1] + x;
    }

    int lonnhat = 0;

    for (int i = 1; i <= n; i++) {
        long long target = k + P[i - 1];
        
        int j = upper_bound(P + i, P + n + 1, target) - P - 1;
        
        if (j >= i) {
            lonnhat = max(lonnhat, j - i + 1);
        }
    }

    cout << lonnhat << "\n";
    return 0;
}