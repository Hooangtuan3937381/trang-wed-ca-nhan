#include <bits/stdc++.h>
using namespace std;
long long a[100005];
long long b[100005];
int main ()
{
    int n ;
    cin >> n;
    for ( int i =1 ; i <= n ; i++)
    {
        cin >> a[i];
    }
    for ( int i = 1 ; i <= n ; i++)
    {
        cin >> b[i];
    }
    int i = 1 , j = 1 , dem = 0;
    sort ( a + 1 , a + n + 1 );
    sort ( b + 1 , b + n + 1 );
    while ( i <= n && j <= n )
    {
        if ( a[i] <=  b[j] )
        {
            i++;
        }
        else{
            j++;
            dem++;
            i++;
        }
    }
    cout << dem;
    return 0;
}