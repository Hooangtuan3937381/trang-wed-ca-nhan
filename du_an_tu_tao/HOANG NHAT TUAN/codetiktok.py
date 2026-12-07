import sys
from time import sleep

def hide_cursor():
    sys.stdout.write("\033[?25l")
    sys.stdout.flush()

def show_cursor():
    sys.stdout.write("\033[?25h")
    sys.stdout.flush()

def printLyrics():
    lines = [
        ("Chờ anh chút thôi, khi mùa đông vừa sang", 0.075),
        ("Xếp lại hết ngổn ngang", 0.085),
        ("Chờ chút thôi, rồi anh sẽ tìm tới", 0.08),
        ("Chờ anh chút thôi, đã phiền em phải đợi", 0.075),
        ("Có anh ở đây rồi", 0.09),
        ("Vẫn gần em thôi, dù xa cách khung trời", 0.085),
    ]

    delays = [0.4, 0.7, 0.8, 0.4, 0.6, 3.0]

    hide_cursor()

    try:
        for i, (line, char_delay) in enumerate(lines):
            for char in line:
                if line == "Có anh ở đây rồi":
                    # Màu cam nhạt
                    print(f"\033[38;5;172m{char}\033[0m", end="", flush=True)
                else:
                    # Màu vàng đậm (in đậm)
                    print(f"\033[1;38;5;178m{char}\033[0m", end="", flush=True)
                sleep(char_delay)
            print()
            sleep(delays[i])
    finally:
        show_cursor()

printLyrics()