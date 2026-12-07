#include <bits/stdc++.h>
#include <cmath>
using namespace std;
const int maxn = 10e5 + 5;
int a[maxn];
bool prime [1000005];
void sang(){
    fill( prime , prime+maxn , true);
    prime[0] = prime[1] = false;
    for ( int i = 2 ;i<= sqrt(maxn) ; i++){
        if (prime[i]){
            for ( int j = i*i ; j<=maxn ; j+=i){
                prime[j] = false;
            }
        }
    }
}
int main() {
    sang();
    long long n, k=0;
    cin >>n; 
    for ( int i = 0 ; i<n ; i++){
        cin >> a[i];
        if ( prime[a[i]]){
            k++;
        }
    }
    cout << k;
    return 0;
}