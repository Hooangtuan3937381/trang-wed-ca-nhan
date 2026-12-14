
import urllib.request

url = "https://example.com"

try:
    response = urllib.request.urlopen(url, timeout=10)

    print("Website:", url)
    print("HTTP Status:", response.status)
    print("Server:", response.headers.get("Server"))
    print("Content-Type:", response.headers.get("Content-Type"))

except Exception as loi:
    print("Lỗi:", loi)
