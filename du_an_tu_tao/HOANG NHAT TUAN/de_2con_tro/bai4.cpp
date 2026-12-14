#include <bits/stdc++.h>

using namespace std;

int main()
{
    long long n ;
    cin >> n;
    vector<long long> a(n);

    for ( int i = 0 ; i < n ; i++){
        cin >>a[i];
    }

    int l = 0 ; 
    int ans = 0 , dodai =0 , vt=0;

    for ( int r = 0 ; r < n ; r++){
        if( a[r] %2==0){
            l=r+1;
        }
        int dodai = r - l +1;
        if(dodai > ans){
            ans = dodai;
            vt = l;
        }
    }
    cout << ans << " " << endl;
    for( int i = vt ; i < vt + ans ; i++){
        cout << a[i] << " ";
    }
    return 0;
}