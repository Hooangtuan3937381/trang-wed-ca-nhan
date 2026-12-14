#include <algorithm>
#include <array>
#include <cstdint>
#include <iostream>
#include <numeric>
#include <unordered_map>
#include <vector>

using namespace std;

static constexpr uint32_t MOD = 998244353;

#ifdef FORCE_CONV
static constexpr int SUBSET_CONV_THRESHOLD = 4;
#else
static constexpr int SUBSET_CONV_THRESHOLD = 12;
#endif

static inline uint32_t add_mod(uint32_t a, uint32_t b) {
    a += b;
    return a >= MOD ? a - MOD : a;
}

static inline uint32_t sub_mod(uint32_t a, uint32_t b) {
    return a >= b ? a - b : a + MOD - b;
}

static uint32_t mod_pow(uint64_t base, uint64_t exp) {
    uint64_t res = 1;
    base %= MOD;
    while (exp > 0) {
        if (exp & 1) res = (res * base) % MOD;
        base = (base * base) % MOD;
        exp >>= 1;
    }
    return static_cast<uint32_t>(res);
}

// Tập cạnh kích thước tối đa M <= 18*17/2 = 153 -> gói gọn trong 3 từ 64-bit (192 bit)
struct EdgeMask {
    uint64_t w[3] = {0, 0, 0};

    inline void set(int idx) { w[idx >> 6] |= (1ULL << (idx & 63)); }
    inline void clear(int idx) { w[idx >> 6] &= ~(1ULL << (idx & 63)); }
    inline bool test(int idx) const { return (w[idx >> 6] >> (idx & 63)) & 1ULL; }

    inline int popcount() const {
        return __builtin_popcountll(w[0]) + __builtin_popcountll(w[1]) + __builtin_popcountll(w[2]);
    }

    inline bool isSubsetOf(const EdgeMask& other) const {
        return (w[0] & other.w[0]) == w[0] &&
               (w[1] & other.w[1]) == w[1] &&
               (w[2] & other.w[2]) == w[2];
    }

    inline bool operator==(const EdgeMask& o) const {
        return w[0] == o.w[0] && w[1] == o.w[1] && w[2] == o.w[2];
    }
};

struct EdgeMaskHash {
    size_t operator()(const EdgeMask& m) const noexcept {
        uint64_t h = m.w[0] * 0x9e3779b97f4a7c15ULL;
        h ^= (m.w[1] + 0x9e3779b97f4a7c15ULL + (h << 6) + (h >> 2));
        h ^= (m.w[2] + 0xbf58476d1ce4e5b9ULL + (h << 6) + (h >> 2));
        return static_cast<size_t>(h);
    }
};

struct Edge {
    int u, v;
};

int N, M;
vector<Edge> edges;
vector<uint32_t> edgeMult; // U(e): tích các thừa số nguyên tố độc nhất đã tách ra khỏi LCM

// Kiểm tra đồ thị con ứng với EdgeMask có liên thông trên N đỉnh hay không
bool isConnected(const EdgeMask& mask) {
    uint32_t adj[18] = {};
    for (int i = 0; i < M; ++i) {
        if (mask.test(i)) {
            adj[edges[i].u] |= (1u << edges[i].v);
            adj[edges[i].v] |= (1u << edges[i].u);
        }
    }
    uint32_t vis = 1u;
    uint32_t q = 1u;
    while (q) {
        int u = __builtin_ctz(q);
        q ^= (1u << u);
        uint32_t nxt = adj[u] & ~vis;
        vis |= nxt;
        q |= nxt;
    }
    return vis == ((1u << N) - 1u);
}

// Tính tổng trọng số prod_{e in E'} U(e) trên mọi đồ thị con liên thông của 1 khối song liên thông k đỉnh
uint32_t solveBlock(int k, const vector<tuple<int, int, uint32_t>>& bEdges) {
    if (k <= 1) return 1;
    if (k == 2) {
        return get<2>(bEdges[0]);
    }
    if (k == 3) {
        uint64_t a = get<2>(bEdges[0]);
        uint64_t b = get<2>(bEdges[1]);
        uint64_t c = get<2>(bEdges[2]);
        uint64_t res = (a * b + b * c + c * a) % MOD;
        res = (res + (a * b % MOD) * c) % MOD;
        return static_cast<uint32_t>(res);
    }

    int fullSz = 1 << k;
    static uint32_t F[1 << 18];
    F[0] = 1;

    bool allUnit = true;
    for (auto [u, v, w] : bEdges) {
        if (w != 1) { allUnit = false; break; }
    }

    if (allUnit) {
        // Nhánh siêu tốc khi mọi U(e) = 1 trong khối: F[mask] = 2^{số cạnh trong mask}
        static uint32_t pow2[200];
        static bool pow2Init = false;
        if (!pow2Init) {
            pow2[0] = 1;
            for (int i = 1; i < 200; ++i) pow2[i] = add_mod(pow2[i - 1], pow2[i - 1]);
            pow2Init = true;
        }
        uint32_t adjMask[18] = {};
        for (auto [u, v, w] : bEdges) {
            adjMask[u] |= (1u << v);
            adjMask[v] |= (1u << u);
        }
        static uint8_t ecnt[1 << 18];
        ecnt[0] = 0;
        for (int mask = 1; mask < fullSz; ++mask) {
            int u = __builtin_ctz(mask);
            int prev = mask ^ (1 << u);
            uint8_t c = static_cast<uint8_t>(ecnt[prev] + __builtin_popcount(adjMask[u] & static_cast<uint32_t>(prev)));
            ecnt[mask] = c;
            F[mask] = pow2[c];
        }
    } else {
        // Nhánh tổng quát: tách bảng 9+9 bit tính F[mask] trong O(2^k)
        uint32_t factor[18][18];
        for (int i = 0; i < k; ++i)
            for (int j = 0; j < k; ++j)
                factor[i][j] = 1;
        for (auto [u, v, w] : bEdges) {
            uint32_t val = add_mod(1, w);
            factor[u][v] = val;
            factor[v][u] = val;
        }

        int loBits = min(k, 9);
        int hiBits = max(0, k - 9);
        int loSize = 1 << loBits;
        int hiSize = 1 << hiBits;

        static uint32_t prodLow[18][512];
        static uint32_t prodHigh[18][512];
        for (int u = 0; u < k; ++u) {
            prodLow[u][0] = 1;
            for (int mask = 1; mask < loSize; ++mask) {
                int b = __builtin_ctz(mask);
                prodLow[u][mask] = static_cast<uint32_t>(1ULL * prodLow[u][mask ^ (1 << b)] * factor[u][b] % MOD);
            }
            prodHigh[u][0] = 1;
            for (int mask = 1; mask < hiSize; ++mask) {
                int b = __builtin_ctz(mask);
                prodHigh[u][mask] = static_cast<uint32_t>(1ULL * prodHigh[u][mask ^ (1 << b)] * factor[u][9 + b] % MOD);
            }
        }

        for (int mask = 1; mask < fullSz; ++mask) {
            int u = __builtin_ctz(mask);
            int prev = mask ^ (1 << u);
            uint64_t mult = prodLow[u][prev & 511];
            if (hiBits > 0) mult = (mult * prodHigh[u][prev >> 9]) % MOD;
            F[mask] = static_cast<uint32_t>((F[prev] * mult) % MOD);
        }
    }

    int m = k - 1;
    int subSz = 1 << m;

    if (k < SUBSET_CONV_THRESHOLD) {
        // DP tập con O(3^(k-1)) cho khối nhỏ
        static uint32_t C[1 << 12];
        C[0] = F[1];
        for (int mask = 1; mask < subSz; ++mask) {
            uint64_t subSum = 0;
            for (int sub = (mask - 1) & mask; ; sub = (sub - 1) & mask) {
                subSum += 1ULL * C[sub] * F[(mask ^ sub) << 1];
                if (subSum >= 16ULL * MOD * MOD) subSum %= MOD;
                if (sub == 0) break;
            }
            uint32_t s = static_cast<uint32_t>(subSum % MOD);
            C[mask] = sub_mod(F[(mask << 1) | 1], s);
        }
        return C[subSz - 1];
    }

    // Pinned Subset Convolution O(k^2 * 2^(k-1)) với bộ đệm tĩnh & L1-cache tiling
    // Bỏ qua tầng r = 0 (luôn bằng 1) và tầng r = m (chỉ xuất hiện tại mask = subSz - 1)
    static uint32_t A[18][1 << 17];
    static uint32_t B[18][1 << 17];

    for (int r = 1; r < m; ++r) {
        fill(A[r], A[r] + subSz, 0u);
        fill(B[r], B[r] + subSz, 0u);
    }
    for (int mask = 1; mask < subSz - 1; ++mask) {
        int pc = __builtin_popcount(mask);
        A[pc][mask] = F[(mask << 1) | 1];
        B[pc][mask] = F[mask << 1];
    }

    // SOS (Zeta Transform) chỉ trên các tầng r = 1 .. m - 1
    for (int r = 1; r < m; ++r) {
        uint32_t* ar = A[r];
        uint32_t* br = B[r];
        for (int bit = 0; bit < m; ++bit) {
            int step = 1 << bit;
            for (int base = 0; base < subSz; base += (step << 1)) {
                for (int i = base; i < base + step; ++i) {
                    uint32_t x = ar[i + step] + ar[i];
                    if (x >= MOD) x -= MOD;
                    ar[i + step] = x;

                    uint32_t y = br[i + step] + br[i];
                    if (y >= MOD) y -= MOD;
                    br[i + step] = y;
                }
            }
        }
    }

    // Nghịch đảo đa thức có L1-cache tiling (64 mask / khối) giúp tăng tốc gấp ~4x
    uint32_t ans = sub_mod(F[(subSz << 1) - 1], F[(subSz - 1) << 1]); // Đóng góp trực tiếp từ A[m][full] - B[m][full]
    constexpr int TILE = 64;
    uint32_t ta[TILE][18];
    uint32_t tb[TILE][18];
    uint32_t c[18];

    for (int base = 0; base < subSz; base += TILE) {
        int len = min(TILE, subSz - base);
        for (int r = 1; r < m; ++r) {
            const uint32_t* ar = A[r] + base;
            const uint32_t* br = B[r] + base;
            for (int i = 0; i < len; ++i) {
                ta[i][r] = ar[i];
                tb[i][r] = br[i];
            }
        }
        for (int i = 0; i < len; ++i) {
            int mask = base + i;
            int pc = __builtin_popcount(mask);
            if (pc == 0) {
                // Mọi r >= 1 đều có a_r = b_r = 0 -> c[m] = 0
                continue;
            }
            const uint32_t* ai = ta[i];
            const uint32_t* bi = tb[i];
            c[0] = 1;
            int maxB = (pc < m) ? pc : (m - 1);
            for (int r = 1; r <= m; ++r) {
                int lim = (r < maxB) ? r : maxB;
                uint64_t sum = 0;
                for (int d = 1; d <= lim; ++d) {
                    sum += 1ULL * c[r - d] * bi[d];
                }
                uint32_t s = static_cast<uint32_t>(sum % MOD);
                uint32_t arVal = (r < m && r <= pc) ? ai[r] : 0;
                c[r] = sub_mod(arVal, s);
            }
            if ((m - pc) & 1) {
                ans = sub_mod(ans, c[m]);
            } else {
                ans = add_mod(ans, c[m]);
            }
        }
    }
    return ans;
}

unordered_map<EdgeMask, uint32_t, EdgeMaskHash> blockCache;

// Tính C_U(E_x) bằng cách phân rã đồ thị liên thông thành các khối song liên thông (Tarjan BCC)
uint32_t computeConnectedWeight(const EdgeMask& mask) {
    vector<vector<pair<int, int>>> adj(N);
    int edgeCount = 0;
    for (int i = 0; i < M; ++i) {
        if (mask.test(i)) {
            adj[edges[i].u].push_back({edges[i].v, i});
            adj[edges[i].v].push_back({edges[i].u, i});
            ++edgeCount;
        }
    }

    if (edgeCount == N - 1) {
        uint64_t prod = 1;
        for (int i = 0; i < M; ++i) {
            if (mask.test(i)) prod = (prod * edgeMult[i]) % MOD;
        }
        return static_cast<uint32_t>(prod);
    }

    vector<int> tin(N, 0), low(N, 0);
    int timer = 0;
    vector<int> edgeStack;
    edgeStack.reserve(edgeCount);
    uint64_t totalProd = 1;

    auto processBlock = [&](const vector<int>& blkEdges) {
        if (blkEdges.size() == 1) {
            totalProd = (totalProd * edgeMult[blkEdges[0]]) % MOD;
            return;
        }
        EdgeMask bMask;
        for (int ei : blkEdges) bMask.set(ei);
        auto it = blockCache.find(bMask);
        if (it != blockCache.end()) {
            totalProd = (totalProd * it->second) % MOD;
            return;
        }
        int vMap[18];
        for (int i = 0; i < N; ++i) vMap[i] = -1;
        int k = 0;
        vector<tuple<int, int, uint32_t>> bEdges;
        bEdges.reserve(blkEdges.size());
        for (int ei : blkEdges) {
            int u = edges[ei].u;
            int v = edges[ei].v;
            if (vMap[u] == -1) vMap[u] = k++;
            if (vMap[v] == -1) vMap[v] = k++;
            bEdges.emplace_back(vMap[u], vMap[v], edgeMult[ei]);
        }
        uint32_t val = solveBlock(k, bEdges);
        blockCache[bMask] = val;
        totalProd = (totalProd * val) % MOD;
    };

    auto dfs = [&](auto&& self, int u, int p) -> void {
        tin[u] = low[u] = ++timer;
        for (auto [v, ei] : adj[u]) {
            if (v == p) continue;
            if (tin[v] == 0) {
                edgeStack.push_back(ei);
                self(self, v, u);
                low[u] = min(low[u], low[v]);
                if (low[v] >= tin[u]) {
                    vector<int> blk;
                    while (true) {
                        int top = edgeStack.back();
                        edgeStack.pop_back();
                        blk.push_back(top);
                        if (top == ei) break;
                    }
                    processBlock(blk);
                }
            } else if (tin[v] < tin[u]) {
                edgeStack.push_back(ei);
                low[u] = min(low[u], tin[v]);
            }
        }
    };

    dfs(dfs, 0, -1);
    return static_cast<uint32_t>(totalProd);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    if (!(cin >> N >> M)) return 0;

    vector<int> A(N);
    for (int i = 0; i < N; ++i) cin >> A[i];

    edges.resize(M);
    EdgeMask fullMask;
    for (int i = 0; i < M; ++i) {
        int u, v;
        cin >> u >> v;
        --u;
        --v;
        edges[i] = {u, v};
        fullMask.set(i);
    }

    if (!isConnected(fullMask)) {
        cout << 0 << '\n';
        return 0;
    }

    // Bước 1: Sàng nguyên tố đến sqrt(10^9) và phân tích tất cả A_i
    const int LIMIT = 31623;
    vector<bool> isComp(LIMIT + 1, false);
    vector<int> sievePrimes;
    for (int i = 2; i <= LIMIT; ++i) {
        if (!isComp[i]) {
            sievePrimes.push_back(i);
            if (1LL * i * i <= LIMIT) {
                for (int j = i * i; j <= LIMIT; j += i) isComp[j] = true;
            }
        }
    }

    unordered_map<int, vector<pair<int, int>>> primeVertexExp;
    for (int u = 0; u < N; ++u) {
        int x = A[u];
        for (int p : sievePrimes) {
            if (1LL * p * p > x) break;
            if (x % p == 0) {
                int cnt = 0;
                while (x % p == 0) {
                    x /= p;
                    ++cnt;
                }
                primeVertexExp[p].push_back({u, cnt});
            }
        }
        if (x > 1) {
            primeVertexExp[x].push_back({u, 1});
        }
    }

    // Bước 2: Tiền xử lý từng số nguyên tố p xuất hiện trên trọng số cạnh w(e) = gcd(A_u, A_v)
    // (a) Rút gọn bậc bắt buộc (nếu xóa cạnh có v_p >= c làm mất liên thông -> chắc chắn v_p(LCM) >= c)
    // (b) Rút gọn bậc cực đại duy nhất (chuyển trực tiếp sang trọng số cạnh nhân tính U(e))
    uint64_t globalMult = 1;
    edgeMult.assign(M, 1);

    struct ActivePrime {
        int p;
        vector<int> expOnEdge; // size M
    };
    vector<ActivePrime> activePrimes;

    for (auto& [p, vList] : primeVertexExp) {
        if (vList.size() < 2) continue;

        int vExp[18] = {};
        for (auto [u, cnt] : vList) vExp[u] = cnt;

        vector<int> eExp(M, 0);
        int maxE = 0;
        for (int i = 0; i < M; ++i) {
            eExp[i] = min(vExp[edges[i].u], vExp[edges[i].v]);
            if (eExp[i] > maxE) maxE = eExp[i];
        }
        if (maxE == 0) continue;

        // (a) Tìm bậc bắt buộc c_mand lớn nhất sao cho xóa hết cạnh v_p >= c_mand làm mất liên thông
        vector<int> distinctExps;
        for (int i = 0; i < M; ++i) {
            if (eExp[i] > 0) distinctExps.push_back(eExp[i]);
        }
        sort(distinctExps.begin(), distinctExps.end());
        distinctExps.erase(unique(distinctExps.begin(), distinctExps.end()), distinctExps.end());

        int mandExp = 0;
        for (int idx = static_cast<int>(distinctExps.size()) - 1; idx >= 0; --idx) {
            int c = distinctExps[idx];
            EdgeMask testMask = fullMask;
            for (int i = 0; i < M; ++i) {
                if (eExp[i] >= c) testMask.clear(i);
            }
            if (!isConnected(testMask)) {
                mandExp = c;
                break;
            }
        }

        if (mandExp > 0) {
            globalMult = (globalMult * mod_pow(p, mandExp)) % MOD;
            for (int i = 0; i < M; ++i) {
                eExp[i] = max(0, eExp[i] - mandExp);
            }
        }

        // (b) Lặp rút gọn bậc cực đại duy nhất vào trọng số nhân tính edgeMult[e]
        while (true) {
            int mx = 0, mxCnt = 0, mxEdge = -1, secondMx = 0;
            for (int i = 0; i < M; ++i) {
                if (eExp[i] > mx) {
                    secondMx = mx;
                    mx = eExp[i];
                    mxCnt = 1;
                    mxEdge = i;
                } else if (eExp[i] == mx && mx > 0) {
                    ++mxCnt;
                } else if (eExp[i] > secondMx) {
                    secondMx = eExp[i];
                }
            }
            if (mx == 0) break;
            if (mxCnt == 1) {
                edgeMult[mxEdge] = static_cast<uint32_t>(1ULL * edgeMult[mxEdge] * mod_pow(p, mx - secondMx) % MOD);
                eExp[mxEdge] = secondMx;
            } else {
                break;
            }
        }

        int remMax = 0;
        for (int i = 0; i < M; ++i) remMax = max(remMax, eExp[i]);
        if (remMax > 0) {
            activePrimes.push_back({p, std::move(eExp)});
        }
    }

    int R = static_cast<int>(activePrimes.size());

    // Bước 3: Sinh toàn bộ dàn đóng liên thông L_conn bằng BFS từ đỉnh fullMask đi xuống
    struct ClosureNode {
        EdgeMask mask;
        int edgeCnt;
        uint32_t lcmValMod;
        uint32_t mobiusWeight;
    };

    unordered_map<EdgeMask, int, EdgeMaskHash> visited;
    vector<ClosureNode> nodes;
    auto calcLcmMod = [&](const EdgeMask& mask) -> uint32_t {
        uint64_t val = 1;
        for (int r = 0; r < R; ++r) {
            int mx = 0;
            const auto& ex = activePrimes[r].expOnEdge;
            for (int i = 0; i < M; ++i) {
                if (mask.test(i) && ex[i] > mx) mx = ex[i];
            }
            if (mx > 0) val = (val * mod_pow(activePrimes[r].p, mx)) % MOD;
        }
        return static_cast<uint32_t>(val);
    };

    visited[fullMask] = 0;
    nodes.push_back({fullMask, M, calcLcmMod(fullMask), 0});

    for (size_t head = 0; head < nodes.size(); ++head) {
        EdgeMask cur = nodes[head].mask;
        for (int r = 0; r < R; ++r) {
            const auto& ex = activePrimes[r].expOnEdge;
            int mx = 0;
            for (int i = 0; i < M; ++i) {
                if (cur.test(i) && ex[i] > mx) mx = ex[i];
            }
            if (mx == 0) continue;

            EdgeMask nxt = cur;
            for (int i = 0; i < M; ++i) {
                if (cur.test(i) && ex[i] == mx) nxt.clear(i);
            }

            if (visited.find(nxt) != visited.end()) continue;
            if (!isConnected(nxt)) continue;

            int newId = static_cast<int>(nodes.size());
            visited[nxt] = newId;
            nodes.push_back({nxt, nxt.popcount(), calcLcmMod(nxt), 0});
        }
    }

    // Sắp xếp giảm dần theo số cạnh để thực hiện Nghịch đảo Möbius trên dàn L_conn
    sort(nodes.begin(), nodes.end(), [](const ClosureNode& a, const ClosureNode& b) {
        return a.edgeCnt > b.edgeCnt;
    });

    int K = static_cast<int>(nodes.size());
    uint64_t totalAns = 0;

    for (int i = 0; i < K; ++i) {
        uint32_t mWeight = nodes[i].lcmValMod;
        for (int j = 0; j < i; ++j) {
            if (nodes[i].mask.isSubsetOf(nodes[j].mask)) {
                mWeight = sub_mod(mWeight, nodes[j].mobiusWeight);
            }
        }
        nodes[i].mobiusWeight = mWeight;

        if (mWeight != 0) {
            uint32_t connSum = computeConnectedWeight(nodes[i].mask);
            totalAns = (totalAns + 1ULL * mWeight * connSum) % MOD;
        }
    }

    totalAns = (totalAns * globalMult) % MOD;
    cout << totalAns << '\n';
    return 0;
}
