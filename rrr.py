import random
from collections import defaultdict


class MiniAI:

    def __init__(self):
        # Lưu các câu trả lời theo từ khóa
        self.knowledge = defaultdict(list)

    def train(self, pairs):
        """Học từ danh sách các cặp (câu hỏi/từ khóa, câu trả lời)"""
        for prompt, reply in pairs:
            words = prompt.lower().split()
            for word in words:
                self.knowledge[word].append(reply)

    def respond(self, user_input):
        words = user_input.lower().split()
        candidates = []

        # Tìm các câu trả lời khớp với từ khóa người dùng nhập
        for word in words:
            if word in self.knowledge:
                candidates.extend(self.knowledge[word])

        if candidates:
            return random.choice(candidates)
        return "Mình chưa học phần này. Bạn dạy mình bằng cách thêm vào dữ liệu mẫu nhé!"


# 1. Dữ liệu huấn luyện mẫu
training_data = [
    ("xin chao chao ban", "Chào bạn! Hôm nay bạn cần mình hỗ trợ gì?"),
    ("ten ban la gi", "Mình là MiniAI viết bằng Python thuần."),
    ("python la gi", "Python là ngôn ngữ lập trình dễ đọc, rất phổ biến cho dữ liệu và AI."),
    ("cam on", "Không có gì! Cần hỏi thêm cứ nhắn mình nhé."),
    ("tam biet bye", "Tạm biệt bạn, chúc bạn một ngày tốt lành!"),
    ("xinchao")
]

# 2. Khởi tạo và huấn luyện
bot = MiniAI()
bot.train(training_data)

# 3. Chạy thử trên terminal (gõ 'thoat' để dừng)
while True:
    msg = input("Bạn: ").strip()
    if msg.lower() == "thoat":
        print("MiniAI: Tạm biệt!")
        break
    print("MiniAI:", bot.respond(msg))
