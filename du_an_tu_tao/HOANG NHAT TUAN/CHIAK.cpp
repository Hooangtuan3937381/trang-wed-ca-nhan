#include <bits/stdc++.h>
using namespace std;

int main() {
    string S;
    cin >> S;
    
    long long d = 0;
    for (char ch : S) {
        if ((ch - '0') % 2 != 0) {
            d++;
        }
    }
    
    cout << d;
    return 0;
}
