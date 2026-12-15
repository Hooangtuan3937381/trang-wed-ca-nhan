#include <bits/stdc++.h>

using namespace std ;

long long n , S;
long long a[100005];
bool kiemtra( long long k ){
    long long tong =0;
    int l = 0;
    for ( int r = 0 ; r < n ;r++){
        tong += a[r];
        
        while (r - l+1 > k ){
            tong-=a[l];
            l++;
        }

        if( tong >= S){
            return true ;
        }
    }
    return false ;
}
int main()
{
    cin >> n >> S;
    for ( int i = 0 ; i < n ; i++ ) cin >> a[i];
    long long tong = 0;
    int i = 1 , j = n;
    int nhonhat =-1;
    while ( i <= j )
    {
        int giua = ( i + j) /2;
        if ( kiemtra(giua)){
            j = giua - 1;
            nhonhat  = giua;
        }
        else {
            i = giua + 1;
        }

    }
    cout << nhonhat;
    return 0;
    
}