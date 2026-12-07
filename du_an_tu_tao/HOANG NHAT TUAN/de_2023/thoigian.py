import os
import sys
import time

os.system("")
sys.stdout.reconfigure(encoding='utf-8')

# Đã ghép 2 câu đầu thành 1 câu (tổng cộng 8 câu)
RAW_LYRICS = [
    "Một cuộc tình vừa qua kèm theo lời hứa phôi pha",
    "Tình yêu đã có lúc của đôi ta",
    "Cớ sao giờ đây chỉ có một người",
    "Ở chân trời xa có bóng một ai kia",
    "Em không quên ngày xưa đôi ta",
    "Bước chung đường hai hàng cây xanh lá",
    "Cánh hoa hồng anh cài lên tóc em thẹn thùng",
    "Rồi anh ôm em vòng tay ngất ngây",
]

def measure_timing():
    print("\033[1;38;5;220m=== CÔNG CỤ CĂN THỜI GIAN & ĐỘ TRỄ GIỮA CÁC CÂU ===\033[0m")
    print("Mỗi câu bạn bấm phím [ENTER] 2 lần:")
    print("  1. Bấm [ENTER] khi BẮT ĐẦU hát câu đó (tự động tính delay từ câu trước).")
    print("  2. Bấm [ENTER] khi KẾT THÚC câu đó (tự động tính tốc độ chạy chữ).\n")

    lines_result = []
    delays_result = []
    prev_end_time = None

    for i, line in enumerate(RAW_LYRICS):
        print(f"\033[1;38;5;87mCâu {i + 1}/{len(RAW_LYRICS)}:\033[0m \033[1;38;5;213m\"{line}\"\033[0m")

        input("  👉 Bấm [ENTER] khi BẮT ĐẦU câu...")
        start_time = time.perf_counter()

        # Tính thời gian nghỉ (delay) giữa câu trước và câu hiện tại
        if prev_end_time is not None:
            gap = max(0.05, round(start_time - prev_end_time, 2))
            delays_result.append(gap)
            print(f"     ⏱️ Thời gian nghỉ giữa 2 câu: {gap}s")

        input("  🛑 Bấm [ENTER] khi KẾT THÚC câu...")
        end_time = time.perf_counter()

        duration = max(0.1, end_time - start_time)
        char_delay = round(duration / max(1, len(line)), 3)
        lines_result.append((line, char_delay))

        prev_end_time = end_time
        print(f"  ✅ Tốc độ chữ: {char_delay}s/ký tự (Tổng câu: {round(duration, 2)}s)\n")

    delays_result.append(3.0)

    print("\033[1;38;5;120m" + "=" * 55)
    print("🎉 ĐÃ ĐO XONG! COPY ĐOẠN DƯỚI ĐÂY VÀO CODE CHÍNH:")
    print("=" * 55 + "\033[0m\n")

    print("    lines = [")
    for text, c_delay in lines_result:
        print(f'        ("{text}", {c_delay}),')
    print("    ]\n")
    print(f"    delays = {delays_result}\n")

if __name__ == "__main__":
    measure_timing()