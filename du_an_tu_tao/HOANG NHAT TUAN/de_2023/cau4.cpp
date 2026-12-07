#include <bits/stdc++.h>

using namespace std;

const int maxn = 3e6+5;
int a[maxn] ;

int main()
{
    long long n;
    cin>>n;
    for ( long long i = 0 ; i < n ; i++){
        cin >> a[i];
    }
    while ( n--){
        long long x;
        cin >> x;
        long long dem = 0;
        for ( long long i = 0 ; i < n ; i++){
            if ( a[i] == x){
                dem++;
            }
        }
        cout << dem << endl;
    }
    return 0;
}
       