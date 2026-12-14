#include <algorithm>
#include <cstdint>
#include <iostream>
#include <map>
#include <numeric>
#include <vector>

using namespace std;

static constexpr uint32_t MOD = 998244353;

uint64_t mod_pow(uint64_t base, uint64_t exp) {
    uint64_t res = 1;
    base %= MOD;
    while (exp > 0) {
        if (exp & 1) res = (res * base) % MOD;
        base = (base * base) % MOD;
        exp >>= 1;
    }
    return res;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N, M;
    if (!(cin >> N >> M)) return 0;

    vector<int> A(N);
    for (int i = 0; i < N; ++i) cin >> A[i];

    vector<pair<int, int>> edges(M);
    for (int i = 0; i < M; ++i) {
        int u, v;
        cin >> u >> v;
        --u;
        --v;
        edges[i] = {u, v};
    }

    // Phân tích thừa số nguyên tố cho từng trọng số cạnh w(e) = gcd(A_u, A_v)
    // để tính chính xác LCM mod 998244353 mà không bao giờ bị tràn số 64-bit
    vector<vector<pair<int, int>>> edgeFactors(M);
    vector<int> allPrimes;
    for (int i = 0; i < M; ++i) {
        int w = std::gcd(A[edges[i].first], A[edges[i].second]);
        int x = w;
        for (int p = 2; 1LL * p * p <= x; ++p) {
            if (x % p == 0) {
                int cnt = 0;
                while (x % p == 0) {
                    x /= p;
                    ++cnt;
                }
                edgeFactors[i].push_back({p, cnt});
                allPrimes.push_back(p);
            }
        }
        if (x > 1) {
            edgeFactors[i].push_back({x, 1});
            allPrimes.push_back(x);
        }
    }

    sort(allPrimes.begin(), allPrimes.end());
    allPrimes.erase(unique(allPrimes.begin(), allPrimes.end()), allPrimes.end());
    int P = static_cast<int>(allPrimes.size());

    // Ánh xạ sang chỉ số nguyên tố nhỏ gọn [0..P-1]
    vector<vector<pair<int, int>>> edgePrimeExp(M);
    for (int i = 0; i < M; ++i) {
        for (auto [p, cnt] : edgeFactors[i]) {
            int idx = static_cast<int>(lower_bound(allPrimes.begin(), allPrimes.end(), p) - allPrimes.begin());
            edgePrimeExp[i].push_back({idx, cnt});
        }
    }

    // Duyệt trâu toàn bộ 2^M tập con cạnh (dùng cho N <= 6, M <= 15)
    uint64_t ans = 0;
    uint32_t totalMasks = (1u << M);
    vector<int> maxExp(P, 0);
    vector<int> adj(N, 0);

    for (uint32_t mask = 0; mask < totalMasks; ++mask) {
        if (__builtin_popcount(mask) < N - 1) continue;

        fill(adj.begin(), adj.end(), 0);
        for (int i = 0; i < M; ++i) {
            if (mask & (1u << i)) {
                auto [u, v] = edges[i];
                adj[u] |= (1 << v);
                adj[v] |= (1 << u);
            }
        }

        // Kiểm tra liên thông bằng BFS bitmask
        int visited = 1;
        int frontier = 1;
        while (frontier) {
            int u = __builtin_ctz(frontier);
            frontier ^= (1 << u);
            int nxt = adj[u] & ~visited;
            visited |= nxt;
            frontier |= nxt;
        }
        if (visited != (1 << N) - 1) continue;

        // Tính độ ổn định = LCM các cạnh có trong E' theo số mũ cực đại của từng thừa số nguyên tố
        fill(maxExp.begin(), maxExp.end(), 0);
        for (int i = 0; i < M; ++i) {
            if (mask & (1u << i)) {
                for (auto [idx, cnt] : edgePrimeExp[i]) {
                    if (cnt > maxExp[idx]) maxExp[idx] = cnt;
                }
            }
        }

        uint64_t lcmMod = 1;
        for (int idx = 0; idx < P; ++idx) {
            if (maxExp[idx] > 0) {
                lcmMod = (lcmMod * mod_pow(allPrimes[idx], maxExp[idx])) % MOD;
            }
        }
        ans += lcmMod;
        if (ans >= MOD) ans -= MOD;
    }

    cout << ans << '\n';
    return 0;
}
