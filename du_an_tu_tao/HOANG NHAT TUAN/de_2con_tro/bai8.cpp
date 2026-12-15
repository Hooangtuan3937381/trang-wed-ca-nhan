#include <bits/stdc++.h>

using namespace std;
long long a[5005] , b[5005] , K , N , M;
long long cach( long long k){
    int l = 0 , r = N - 1;
    long long dem =0;
    while ( l < r){
        if( abs (a[l] + a[r] -k) <=  K ){
            l++;
            r++;
            dem++;
        }
        else if ( a[l]< a[r]){
            l++;
        }
        else{
            r--;
        }
    } 
    return dem ;
}
int main()
{
    cin >> N >> M >> K;
    for ( int i = 0 ; i < N ; i++) cin >> a[i];
    for ( int i = 0 ; i < M ; i++) cin >> b[i];
    sort( a , a+ N);
    for ( int i = 0 ; i < M ; i++){
        cout << cach(b[i])<<"\n";
    }
    return 0;

}