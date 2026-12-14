#include <bits/stdc++.h>
using namespace std;

const int MAXY = 32000;
bool is_prime_small[MAXY];
int primes[MAXY];
int prime_cnt = 0;

void sieve() {
    fill(is_prime_small, is_prime_small + MAXY, true);
    is_prime_small[0] = is_prime_small[1] = false;
    for (int i = 2; i < MAXY; ++i) {
        if (is_prime_small[i]) {
            primes[prime_cnt++] = i;
            for (long long j = 1LL * i * i; j < MAXY; j += i) {
                is_prime_small[j] = false;
            }
        }
    }
}

bool isPrime(long long n) {
    if (n < 2) return false;
    if (n < MAXY) return is_prime_small[n];
    for (int i = 0; i < prime_cnt; ++i) {
        long long p = primes[i];
        if (p * p > n) break;
        if (n % p == 0) return false;
    }
    return true;
}

int main() {
    sieve();

    long long N;
    cin >> N;
    bool found = false;

    long long x = 2;
    for (int i = 0; i < prime_cnt; ++i) {
        long long y = primes[i];
        if (y <= x) continue;

        long long z = x * x + y * y; // z = 4 + y^2
        if (z > N) break;

        if (isPrime(z)) {
            cout << x << " " << y << " " << z << "\n";
            found = true;
        }
    }

    if (!found) {
        cout << -1 << "\n";
    }

    return 0;
}
