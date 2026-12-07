#include <bits/stdc++.h>

using namespace std;    
int main()
{
    string s ;
    cin >> s;
    long long dem = 0 ;
    for (char ch : s) {
        if ( ch >= '0' && ch <= '9') {
            int so = ch - '0';
            dem+=so;
        }
    }
    if ( dem% 2==0){
        cout << "Hard"<<dem;
    }
    else {
        cout << "Easy"<<dem;
    }
    return 0;
}