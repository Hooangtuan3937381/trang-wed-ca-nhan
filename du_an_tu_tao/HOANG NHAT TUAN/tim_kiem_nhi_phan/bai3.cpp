#include <bits/stdc++.h>

using namespace std ;
long long n , k ;
long long a[100005];
bool kiemtra(long long M) {
    long long tong = 0;
    int dem = 1;

    for (int i = 0; i < n; i++) {
        if (tong + a[i] <= M) {
            tong += a[i];
        } else {
            dem++;
            tong = a[i];
        }
    }

    return dem <= k;
}
int main()
{
    long long d =0 , c = 0;
    cin >> n >> k ;
    for ( int i = 0 ; i<n ; i++){
        cin >>a[i];
        if( a[i]>d) d =a[i];
        c+=a[i];
    }
    long long ans;
    while( d <= c){
        long long M = (d+c)/2;
        if(kiemtra(M)){
            c = M - 1;
            ans = M;
        }
        else{
            d = M + 1;
        }
    }
    cout << ans;
    return 0;
}