#include <bits/stdc++.h>

using namespace std;
long long a[100005];
int main()
{
    long long n , s;
    cin >> n >> s;
    for( int i = 0 ; i < n ; i++ ) cin >>a[i];

    int l = 0 ;
    long long tong = 0;
    int ans=-1;
    for( int r = 0 ; r< n ;r++){
        tong+=a[r];
        while( tong > s){
            tong-=a[l];
            l++;
        }
        ans=max(ans , r - l +1);
    }
    cout <<ans;
    return 0;
}