#include <bits/stdc++.h>

using namespace std;
long long n ,t;
long long a[100005];
int main()
{
    cin >> n >> t;
    for ( int i = 0 ; i<n; i++) cin >>a[i];

    int l = 0 ;
    long long tong = 0;
    int ans =0;
    for(int r = 0 ; r<n ; r++){
        tong+=a[r];
        while( tong > t){
            tong-=a[l];
            l++;
        }
        int dodai = r -l +1;
        if(tong <=t){
            ans = max(ans , dodai);
        }
    }
    cout << ans ;
}