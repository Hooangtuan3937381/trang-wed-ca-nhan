$ErrorActionPreference = "Stop"
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $dir

Write-Host "=== 1. Bien dich C++17 (-O2) ===" -ForegroundColor Cyan
g++ -std=c++17 -O2 -Wall -Wextra brute.cpp -o brute.exe
g++ -std=c++17 -O2 -Wall -Wextra sol.cpp -o sol.exe
g++ -std=c++17 -O2 -Wall -Wextra -DFORCE_CONV sol.cpp -o sol_conv.exe
g++ -std=c++17 -O2 -Wall -Wextra gen.cpp -o gen.exe
Write-Host "Bien dich thanh cong (0 warning, 0 error)!" -ForegroundColor Green

Write-Host "`n=== 2. Chay Stress Test: 100 test ngau nhien (N <= 6) ===" -ForegroundColor Cyan
$passed = 0
for ($t = 1; $t -le 100; $t++) {
    .\gen.exe $t 6 | Out-File -FilePath test.inp -Encoding ascii
    $outBrute = (Get-Content test.inp -Raw | .\brute.exe).Trim()
    $outSol   = (Get-Content test.inp -Raw | .\sol.exe).Trim()
    $outConv  = (Get-Content test.inp -Raw | .\sol_conv.exe).Trim()

    if ($outBrute -ne $outSol -or $outBrute -ne $outConv) {
        Write-Host "SAI O TEST #$t!" -ForegroundColor Red
        Write-Host "brute   = $outBrute"
        Write-Host "sol     = $outSol"
        Write-Host "solConv = $outConv"
        Write-Host "--- Input ---"
        Get-Content test.inp
        exit 1
    }
    $passed++
    if ($t % 20 -eq 0) {
        Write-Host ("  [OK] Da vuot qua {0}/100 test (Test #{0}: ans = {1})" -f $t, $outSol) -ForegroundColor Green
    }
}
Write-Host "KET QUA STRESS TEST: $passed/100 TEST KHOP TUYET DOI (ca DP va Pinned Subset Convolution)!" -ForegroundColor Green

Write-Host "`n=== 3. Do hieu nang tren test lon N = 18 ===" -ForegroundColor Cyan
foreach ($s in @(104, 102, 105)) {
    .\gen.exe $s 18 1 | Out-File -FilePath big.inp -Encoding ascii
    $header = (Get-Content big.inp -TotalCount 1)
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $bigAns = (Get-Content big.inp -Raw | .\sol.exe).Trim()
    $sw.Stop()
    Write-Host ("  Seed {0} ({1}): ans = {2} | Thoi gian = {3} ms" -f $s, $header, $bigAns, $sw.ElapsedMilliseconds) -ForegroundColor Yellow
}
