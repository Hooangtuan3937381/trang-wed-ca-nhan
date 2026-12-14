#include <iostream>

using namespace std;

const int MAX = 1000000;
bool canh_cua[MAX + 1];

void boi_so( long long n) {
    long long i = 0;
    while ( i <= 100){
        canh_cua[i] = !canh_cua[i];
        i= i + n;
    }
}

int main() {
    fill( canh_cua, canh_cua + MAX + 1, false);
    int n;
    cin >> n;
    for ( int i = 1; i <= n; i++) {
        boi_so(i);
    }
    for ( int i = 1; i <= n; i++) {
        if ( canh_cua[i]) {
            cout << i << " ";
        }
    }
    return 0;
}