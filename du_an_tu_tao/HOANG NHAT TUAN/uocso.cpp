#include <bits/stdc++.h>

using namespace std;

const int MAX = 1000000;
long long a[MAX + 1];

bool timkiem(long long t){
    long long i = 1 , j = t;
    while( i <= j)
    {
        long long mid = (i+j)/2;
        if( a[mid]==t){
            return true;
        }
       if( a[mid]<t){
           i= mid+1;
        }
        else{
            j=mid - 1;
        }
    }
    return false ;
}
int main() {
    long long n ;
    cin >> n ;
    for ( int i = 1; i <= n; i++) {
        cin >>a[i];
        }
        sort(a,a+n);
    long long t;
    cin >> t;
    for( int i = 1 ; i <=t ;i++){
        long long T;
        cin >>T;
        if(timkiem(T)){
            cout <<"Y"<<"\n";
        }
        else{
            cout <<"N"<<"\n";
        }
    }
    return 0;
}