#include <bits/stdc++.h>

using namespace std;
const int MAX = 10e6+5;
int a[MAX];
int dem[MAX];


int main()
{
    long long n, d= 0 ;
    cin >> n;
    for ( int i = 1 ; i <= n ; i++){
        if( n % i == 0){
            d++;
        }
    }
    if( d ==3 ) cout <<"YES";
    else {
        if ( n == 4 || d != 3) cout << "NO";
    }
    return 0;
}
