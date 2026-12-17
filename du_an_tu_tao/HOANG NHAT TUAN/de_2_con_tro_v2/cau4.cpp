#include <bits/stdc++.h>

using namespace std;
long long n , x;
long long a[1000005];
int main()
{
    cin >>n>>x;
    for(int i = 0;i<n;i++) cin>>a[i];
    int l = 0 ;
   
    long long tong =0,  d=0;

    for(int r =0 ; r< n; r++){
        tong+=a[r];
        while(tong>x){
            tong-=a[l];
            l++;
        }
        if(tong==x){
            d++;
        }
    }
    cout <<d;
    return 0;
}