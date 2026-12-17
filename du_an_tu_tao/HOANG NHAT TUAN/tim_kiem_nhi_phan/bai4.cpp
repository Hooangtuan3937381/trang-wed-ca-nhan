#include <bits/stdc++.h>

using namespace std; 
long long n , m;
long long a[1000005];
bool kiemtra( long long H){
    long long tong =0;
    for( int i = 0 ; i<n;i++){
        if( a[i]>H){
            tong+=a[i]-H;
        }
    }
    return tong >= m;
}
int main()
{
   
    long long r =0;
    cin >> n >> m;
    for(int i = 0; i<n;i++){
        cin >>a[i];
        r=max(r , a[i]);
    } 
    long long l= 0 , ans =0;
    while( l <= r){
        long long giua = (r +l)/2;
        if(kiemtra(giua)){
            ans = giua;
            l=giua+1;
        }
        else{
            r=giua-1;
        }
    }
    cout << ans;
    return 0;    
}