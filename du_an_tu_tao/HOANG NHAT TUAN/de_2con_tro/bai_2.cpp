#include <bits/stdc++.h>

using namespace std;

int main()
{
    long long  n,k;
    cin >> n>>k;
    vector<long long> a(n);
    for ( int i = 0 ; i<n ; i++){
        cin >>a[i];
    }

    int l =0 , tong = 0 , lonnhat =0;

    for ( int r = 0 ; r < n ; r++){
        tong += a[r];
        while ( tong > k){
            tong -= a[l];
            l++;
        }
        lonnhat= max(lonnhat , tong);
    }
    cout << lonnhat;
    return 0;
}
