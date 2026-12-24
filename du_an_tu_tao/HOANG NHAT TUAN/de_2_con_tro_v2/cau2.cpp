#include <bits/stdc++.h>

using namespace std;
long long n ;
long long a[100005];
int main()
{
    cin >> n;
    for(int i=0;i<n;i++) cin>>a[i];

    int l =0 , r = n-1;
    long long tong1 =0, tong2=0;
    long long d1 = 0, d2 =0;
    while (l<=r)
    {
        if( tong1 <= tong2){
            tong1+=a[l];
            d1++;
            l++;
        }
        else{
            tong2+=a[r];
            d2++;
            r--;
        }
    }
    cout <<d1<<" "<<d2;
    return 0 ;
}