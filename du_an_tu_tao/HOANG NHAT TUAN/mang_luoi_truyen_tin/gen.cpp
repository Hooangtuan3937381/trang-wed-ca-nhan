#include <algorithm>
#include <cstdlib>
#include <iostream>
#include <numeric>
#include <random>
#include <set>
#include <vector>

using namespace std;

int main(int argc, char* argv[]) {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    uint64_t seed = 123456789ULL;
    if (argc >= 2) seed = strtoull(argv[1], nullptr, 10);
    int maxN = 6;
    if (argc >= 3) maxN = atoi(argv[2]);

    mt19937_64 rng(seed);
    auto randInt = [&](int l, int r) -> int {
        return uniform_int_distribution<int>(l, r)(rng);
    };

    int N = (argc >= 4 && atoi(argv[3]) == 1) ? maxN : randInt(2, maxN);
    int maxM = N * (N - 1) / 2;

    // Sinh đa dạng các kiểu test: ngẫu nhiên nhỏ, tích số nguyên tố chia sẻ cao, bậc lớn <= 10^9,
    // đồ thị cây, đồ thị đầy đủ, và cả trường hợp không liên thông với M >= N - 1
    int mode = static_cast<int>(seed % 6);

    int M;
    if (mode == 0) {
        M = N - 1; // Cây hoặc đồ thị thưa
    } else if (mode == 1) {
        M = maxM; // Đồ thị đầy đủ
    } else {
        M = randInt(N - 1, maxM);
    }

    vector<pair<int, int>> allPairs;
    for (int u = 1; u <= N; ++u) {
        for (int v = u + 1; v <= N; ++v) {
            allPairs.push_back({u, v});
        }
    }

    vector<pair<int, int>> edges;
    if (mode == 5 && N >= 4 && M < maxM) {
        // Thỉnh thoảng sinh đồ thị có thể không liên thông (nhưng vẫn M >= N - 1)
        shuffle(allPairs.begin(), allPairs.end(), rng);
        edges.assign(allPairs.begin(), allPairs.begin() + M);
    } else {
        // Đảm bảo liên thông trước bằng 1 cây khung ngẫu nhiên rồi thêm cạnh
        vector<int> perm(N);
        iota(perm.begin(), perm.end(), 1);
        shuffle(perm.begin(), perm.end(), rng);
        set<pair<int, int>> used;
        for (int i = 1; i < N; ++i) {
            int p = perm[randInt(0, i - 1)];
            int u = min(perm[i], p);
            int v = max(perm[i], p);
            used.insert({u, v});
            edges.push_back({u, v});
        }
        vector<pair<int, int>> rem;
        for (auto e : allPairs) {
            if (!used.count(e)) rem.push_back(e);
        }
        shuffle(rem.begin(), rem.end(), rng);
        for (int i = 0; i < M - (N - 1); ++i) {
            edges.push_back(rem[i]);
        }
        shuffle(edges.begin(), edges.end(), rng);
    }

    vector<int> A(N, 1);
    const vector<int> smallPrimes = {2, 3, 5, 7, 11, 13, 17, 19, 23};
    const vector<int> bigPrimes = {99999989, 100000007, 100000037, 999999937, 250007, 10007, 997, 97};

    if (mode == 0) {
        // Giá trị nhỏ 1..30 (rất nhiều gcd chia sẻ + lũy thừa bậc 2, 3, 4)
        for (int i = 0; i < N; ++i) A[i] = randInt(1, 30);
    } else if (mode == 1) {
        // Tích các số nguyên tố nhỏ có số mũ cao <= 10^9 (kiểm tra dàn đóng phức tạp)
        for (int i = 0; i < N; ++i) {
            long long val = 1;
            int cnt = randInt(1, 5);
            for (int c = 0; c < cnt; ++c) {
                int p = smallPrimes[randInt(0, 5)];
                if (val * p <= 1000000000LL) val *= p;
            }
            A[i] = static_cast<int>(val);
        }
    } else if (mode == 2) {
        // Pha trộn nguyên tố lớn ~10^8 - 10^9 (kiểm tra LCM vượt 64-bit!)
        int sharedBig = bigPrimes[randInt(0, static_cast<int>(bigPrimes.size()) - 1)];
        for (int i = 0; i < N; ++i) {
            long long val = (randInt(0, 1) == 0) ? sharedBig : bigPrimes[randInt(0, static_cast<int>(bigPrimes.size()) - 1)];
            int extra = smallPrimes[randInt(0, 4)];
            if (val * extra <= 1000000000LL && randInt(0, 1)) val *= extra;
            A[i] = static_cast<int>(val);
        }
    } else if (mode == 3) {
        // Tập trung vào lũy thừa của 2 và 3 (bậc rất cao tới 2^29)
        for (int i = 0; i < N; ++i) {
            long long val = 1;
            int e2 = randInt(0, 15);
            int e3 = randInt(0, 8);
            while (e2-- > 0 && val * 2 <= 1000000000LL) val *= 2;
            while (e3-- > 0 && val * 3 <= 1000000000LL) val *= 3;
            A[i] = static_cast<int>(val);
        }
    } else if (mode == 4) {
        // Toàn bộ A_i hoàn toàn ngẫu nhiên trong [1, 10^9] hoặc có các giá trị bằng nhau
        int base = randInt(1, 1000000000);
        for (int i = 0; i < N; ++i) {
            A[i] = (randInt(0, 2) == 0) ? base : randInt(1, 1000000000);
        }
    } else {
        // Hỗn hợp có cả A_i = 1 (cạnh trọng số 1) và bội chung lớn
        for (int i = 0; i < N; ++i) {
            if (randInt(0, 3) == 0) A[i] = 1;
            else A[i] = randInt(1, 120);
        }
    }

    cout << N << ' ' << M << '\n';
    for (int i = 0; i < N; ++i) {
        if (i) cout << ' ';
        cout << A[i];
    }
    cout << '\n';
    for (auto [u, v] : edges) {
        cout << u << ' ' << v << '\n';
    }
    return 0;
}
