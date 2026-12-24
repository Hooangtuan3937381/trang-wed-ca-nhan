#include <bits/stdc++.h>

using namespace std;
long long n, x;
long long a[200005];
int main()
{
    cin >> n >> x;
    for( int i = 0 ;i<n;i++)cin>>a[i];
    sort(a,a+n);
    int l=0 ,r=n-1;
    while(l<r){
        if(a[r]+a[l]==x){
            cout <<"YES";return 0;
        }
        else if(a[r]+a[l] > x){
            r--;
        }
        else{
            l++;
        }
    }
    cout <<"NO";
    return 0;
}