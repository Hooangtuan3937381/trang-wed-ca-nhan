#include <bits/stdc++.h>

using namespace std ;

const int maxn = 1e6+5;
long long  a[maxn];
long long dem[maxn];

int main()
{
    long long n  , m;
    cin >> n>>m;
    for ( long long i = 1 ; i <= n ;  i++){
        cin >> a[i];
    }
    sort( a +1 , a+n+1 );
    long long t=0 , k;
    for ( long long  i = 1 ; i <= n ; i++){
        k = m - a[i];
        t =t + dem[k];
        dem[a[i]]++;
    }
    cout << t;
    return 0  ;
}
