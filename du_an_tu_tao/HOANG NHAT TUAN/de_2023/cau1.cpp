#include <bits/stdc++.h>

using namespace std;
int tong (long long n ){
    long long s =0;
    while ( n > 0){
        long long T = n%10;
        s+=T;
        n=n/10;
    }
    return s ;
}
long long dem_uoc ( long long n ){
    long long uoc = 0;
    for ( int i = 2 ; i*i<= n ; i++){
        if ( n % i==0){
            while ( n % i==0){
                uoc = uoc + tong(i);
                n=n/i;
            }
        }
    }
    if( n > 1) uoc = uoc + tong(n);
    return uoc;
}

int main()
{

    long long a ,b , d=0;
    cin>> a >> b;
    for ( int i = a ; i<= b; i++){
        if( tong (i) == dem_uoc(i)){
            d++;
        }
    }
    cout << d<<"\n";
    return 0 ;
}