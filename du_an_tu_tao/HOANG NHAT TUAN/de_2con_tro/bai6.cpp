#include <bits/stdc++.h>

using namespace std;

int main ()
{
    long long n , m ;
    cin >> n;
    long long a[n+1];
    for ( int i = 1 ; i <= n ; i++) cin >> a[i];
    cin >> m ;
    long long b[m+1];
    for ( int i = 1 ; i <= m ; i++ ) cin >> b[i];
    sort( a +1 , a+n+1);
    sort( b +1 , b+m+1);
    int i = 1 , j = 1 , dem = 0;  
    while ( i <= n && j <= m )
    {
        if ( abs(a[i]-b[j]) <= 1)
        {
            i++;
            j++;
            dem++;
        }
        else if ( a[i] < b[j])
        {
            i++;
        }
        else{
            j++;

        }
    }
    cout << dem;
    return 0;
}