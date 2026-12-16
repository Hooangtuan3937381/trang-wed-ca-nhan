#include <bits/stdc++.h>

using namespace std;

long long n , s ;
long long a[100005];
bool kiemtra( long long k){
    long long tong = 0 ;
    for ( int i = 0 ; i < k;i++){
        tong+=a[i];
    }
    if( tong >= s) return true ;
    for ( int i = k ; i < n ; i++){
        tong = tong - a[i-k] + a[i];
        if( tong >= s) return true ;
    }
    return false ;
}
int main()
{
    cin >> n >> s;
    for ( int i = 0 ; i < n ; i ++) cin>>a[i];

    sort(a , a+n);
    int i = 1 , j = n ;
    long long nhonhat = -1;
    while( i < j ){
        long long mid = (i+j)/2;
        if ( kiemtra(mid)){
            j = mid - 1;
            nhonhat = mid;
        }
        else{
            i = mid +1;
        }

    }
    cout << nhonhat;
    return 0 ;
}