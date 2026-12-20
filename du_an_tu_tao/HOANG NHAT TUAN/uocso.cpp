#include <bits/stdc++.h>

using namespace std;
const int MAX = 1000005;
bool a[MAX];
void sang()
{
    fill(a , a+MAX , true);
    a[0]=a[1]=false ;
    for( int i = 2 ; i*i < MAX ; i++){
        if(a[i]){
            for( int j = i*i ; j< MAX ; j+=i){
                a[j]=false;
            }
        }
    }
}
int main()
{
    sang();
    int  c, b;
    cin >> c >>b;
    for( int i = c ; i<=b ;i++){
        if(a[i]){
            cout << i <<"\n";
        }
    }
    return 0;
}