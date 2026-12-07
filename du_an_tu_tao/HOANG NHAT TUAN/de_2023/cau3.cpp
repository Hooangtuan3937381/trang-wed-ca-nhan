#include <bits/stdc++.h>

using namespace std;

const int maxn = 3e6+5;
bool prime[maxn];

void sang(){
    fill(prime, prime + maxn, true);
    prime[0] = prime[1] = false;
    for (int i = 2; i * i < maxn; i++) {
        if (prime[i]) {
            for (int j = i * i; j < maxn; j += i) {
                prime[j] = false;
            }
        }
    }
}
bool tongchuso( long long n){
    long long sum = 0;
    while ( n > 0){
        sum += n % 10;
        n /= 10;
    }
    return sum % 5 == 0;
}
void testcase(){
    long long a ,b , dem  = 0;
    cin >> a >> b;
    for ( long long i = a ; i <= b ; i++){
        if ( prime[i] && tongchuso(i)){
            dem++;
        }
    }
    cout << dem << endl;
}
int main ()
{
    sang();
    long long t ;
    while ( cin >> t){
        testcase();
    }
    return 0;
}
