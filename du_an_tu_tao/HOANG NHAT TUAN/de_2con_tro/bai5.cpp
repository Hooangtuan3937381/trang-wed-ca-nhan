#include <bits/stdc++.h>

using namespace std;
int main ()
{

    long long n;
    cin >> n;
    long long a[100005];
    for ( int i=0 ; i< n ; i++){
        cin >>a[i];
    }
    int l= 0 , r = n-1;
    long long tongs =0;
    long long tongd= 0;
    long long luot = 0;
    while ( l <= r )
    {

        int x;
        if ( a[l] < a[r]){
            x = a[r];
            r--;
        }
        else{
            x=a[l];
            l++;
        }
        if( luot == 0){
            tongs+=x;
            luot ++;
        }
        else{
            tongd+=x;
            luot--;
        }
    }
    cout <<tongs<<" "<<tongd;
    return 0;
}
