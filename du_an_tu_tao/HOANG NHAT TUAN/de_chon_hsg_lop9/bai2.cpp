#include <bits/stdc++.h>
using namespace std;

bool kiemtra(char c) {
    return (c == 'A' || c == 'N' || c == 'H');
}

int main() {

    int T;
    cin >> T;
    while (T--) {
        string s;
        cin >> s;
        int lonnhat = -1;
        int dodai = 0;
        
        for ( int i = 0 ; i < s.length(); ++i) {
            char c = s[i];
            if (!kiemtra(c)) {
                dodai++;
                lonnhat = max(lonnhat, dodai);
            } else {
                dodai = 0;
            }
        }
        
        cout << lonnhat << "\n";
    }
    
    return 0;
}