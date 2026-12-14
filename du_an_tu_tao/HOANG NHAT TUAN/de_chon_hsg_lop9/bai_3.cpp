#include <bits/stdc++.h>


using namespace std;
const long long maxn = 1e7 + 5;
bool c[maxn];
void sang () {
    fill ( c , c + maxn , true );
    c[0] = c[1] = false;
    for (long long i = 2; i * i < maxn; ++i) {
        if (c[i]) {
            for (long long j = i * i; j < maxn; j += i) {
                c[j] = false;
            }
        }
    }
}

bool doixung(long long n) {
    long long T = n;
    long long R = 0;
    while (T > 0) {
        R = R * 10 + T % 10;
        T /= 10;
    }
    return R == n;
}

int main() {

    sang();
    long long a, b;
    cin >> a >> b;
 
    int d = 0;

    for (long long i = 1; i <= maxn; ++i) {
        if (doixung(i)) {
            if (c[i]) {
                long long sq = i * i;
                if (sq >= a && sq <= b) {
                    d++;
                }
            }
        }
    }

    cout << d << "\n";

    return 0;
}