import sys
from time import sleep
import time


time.sleep(3)  # Tạm dừng 3 giây


# Đảm bảo hiển thị chuẩn tiếng Việt trên Windows
sys.stdout.reconfigure(encoding='utf-8')

def hide_cursor():
    sys.stdout.write("\033[?25l")
    sys.stdout.flush()

def show_cursor():
    sys.stdout.write("\033[?25h")
    sys.stdout.flush()

def printLyrics():
    lines = [
        ("Một cuộc tình vừa qua kèm theo lời hứa phôi pha", 0.101),
        ("Tình yêu đã có lúc của đôi ta", 0.118),
        ("Cớ sao giờ đây chỉ có một người", 0.114),
        ("Ở chân trời xa có bóng một ai kia", 0.117),
        ("Em không quên ngày xưa đôi ta", 0.109),
        ("Bước chung đường hai hàng cây xanh lá", 0.092),
        ("Cánh hoa hồng anh cài lên tóc em thẹn thùng", 0.114),
        ("Rồi anh ôm em vòng tay ngất ngây", 0.116),
    ]

    delays = [0.38, 1.06, 1.13, 1.64, 1.0, 1.02, 0.61, 3.0]

    # Bảng màu cho từng câu: Hồng, Xanh ngọc, Vàng, Tím, Cam đỏ, Xanh lá
    colors = [
        "\033[1;38;5;213m",  # Câu 1: Hồng pastel
        "\033[1;38;5;87m",   # Câu 2: Xanh ngọc (Cyan)
        "\033[1;38;5;220m",  # Câu 3: Vàng ánh kim
        "\033[1;38;5;183m",  # Câu 4: Tím Lavender
        "\033[1;38;5;209m",  # Câu 5: Cam san hô
        "\033[1;38;5;120m",  # Câu 6: Xanh lá mạ
    ]

    hide_cursor()

    try:
        for i, (line, char_delay) in enumerate(lines):
            color = colors[i % len(colors)]
            for char in line:
                print(f"{color}{char}\033[0m", end="", flush=True)
                sleep(char_delay)
            print()
            sleep(delays[i])
    finally:
        show_cursor()

printLyrics()