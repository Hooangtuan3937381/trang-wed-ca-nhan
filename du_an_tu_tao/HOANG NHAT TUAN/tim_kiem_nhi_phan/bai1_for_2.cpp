#include <bits/stdc++.h>

using namespace std ;

long long n , S;
long long a[100005];
bool kiemtra( long long k){
    int l = 0;
    long long tong = 0;

    for ( int r = 0 ; r < n ; r++){

        tong+=a[r];

        while ( r - l + 1 > k){
            tong-=a[l];
            l++;
        }

        if ( tong <= S && r - l + 1 == k) return true ;

    }
    return false ;
}

int main ()
{
    cin >> n >> S;
    for ( int i = 0 ; i < n ; i ++){
        cin >>a[i];
    }
    int i = 1 , j = n ;
    long long lonnhat = 0 ;
    while ( i <= j){

        long long giua = ( i + j )/2;
        if ( kiemtra(giua)){
            lonnhat = giua ;
            i = giua + 1;
        }
        else {
            j = giua - 1;
        }
    }
    cout << lonnhat ;
    return 0;
}