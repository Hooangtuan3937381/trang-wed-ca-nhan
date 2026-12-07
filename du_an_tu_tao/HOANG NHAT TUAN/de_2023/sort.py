n = int(input("Nhập số lượng phần tử: "))
a = []
def sangham(a):
    for i in range(n):
        x = int(input(f"Phần tử thứ {i + 1}: "))
        a.append(x)
    return a

a = sangham(a)
print("Danh sách đã nhập:", a)
