#include <bits/stdc++.h>

using namespace std;

int main ()
{
    long long n , k;
    cin >> n >> k;
    vector<long long> a(n);
    for (int i = 0 ; i < n ; i++) {
        cin >>a[i];
    }
    map<long long ,long long > b;
    long long d =0;
    for ( int i = 0 ; i < n ; i++){
        long long t = k - a[i];
        d +=b[t];
        b[a[i]]++;
    }
    cout << d;
}