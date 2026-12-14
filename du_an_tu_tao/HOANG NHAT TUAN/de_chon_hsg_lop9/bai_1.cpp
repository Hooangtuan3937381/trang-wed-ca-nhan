#include <iostream>

using namespace std;

int main() {
    long long n;
    cin >> n;

    long long t = (n % 12 + 12) % 12;
    if (t == 0) {
        t = 12;
    }
    cout << t << "\n";

    return 0;
}
