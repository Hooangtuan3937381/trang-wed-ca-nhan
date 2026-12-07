import pygame
import cv2
import sys
import math
import random
import os

# Khởi tạo Pygame
pygame.init()
SCREEN_WIDTH, SCREEN_HEIGHT = 900, 675
MAP_WIDTH, MAP_HEIGHT = 5000, 3800 

screen = pygame.display.set_mode((SCREEN_WIDTH, SCREEN_HEIGHT))
pygame.display.set_caption("Hoang Thien De - Con Bang Phap")
clock = pygame.time.Clock()
font_ui = pygame.font.SysFont("Segoe UI", 16, bold=True)
font_title = pygame.font.SysFont("Segoe UI", 20, bold=True)
font_name = pygame.font.SysFont("Segoe UI", 12, bold=True)

def load_img_safely(paths, size, fallback_color):
    if isinstance(paths, str): paths = [paths]
    for path in paths:
        if os.path.exists(path):
            try: 
                img = pygame.image.load(path).convert_alpha()
                return pygame.transform.smoothscale(img, size)
            except: pass
    surf = pygame.Surface(size, pygame.SRCALPHA)
    pygame.draw.ellipse(surf, fallback_color, (0, 0, size[0], size[1]))
    return surf

# Load tài nguyên bên ngoài
galaxy_img = load_img_safely(["image_780750.jpg", "image_780750.png"], (SCREEN_WIDTH, SCREEN_HEIGHT), (5, 10, 25))
giant_hand_img = load_img_safely(["image_78072b.png", "image_78072b.jpg"], (700, 800), (50, 150, 255, 220))
pink_tree_img = load_img_safely(["image_1303808.png", "image_1303808.jpg"], (220, 260), (255, 182, 193, 200))

# ==================== ĐỒ HỌA DỰNG TỰ ĐỘNG SIÊU CHI TIẾT ====================
def create_golden_bird_surf(size=(180, 120)):
    surf = pygame.Surface(size, pygame.SRCALPHA)
    w, h = size
    points = [(w, h//2), (w*0.4, 0), (0, h*0.2), (w*0.2, h//2), (0, h*0.8), (w*0.4, h)]
    pygame.draw.polygon(surf, (255, 215, 0), points)
    pygame.draw.polygon(surf, (255, 140, 0), points, 4)
    pygame.draw.line(surf, (255, 255, 200), (w, h//2), (w*0.3, h//2), 5)
    return surf

def create_blue_beast_surf(size=(180, 120)):
    surf = pygame.Surface(size, pygame.SRCALPHA)
    w, h = size
    points = [(0, h//2), (w*0.6, h*0.1), (w, h*0.3), (w*0.8, h//2), (w, h*0.7), (w*0.6, h*0.9)]
    pygame.draw.polygon(surf, (0, 180, 255), points)
    pygame.draw.polygon(surf, (0, 80, 200), points, 4)
    pygame.draw.arc(surf, (150, 240, 255), (0, h*0.2, w*0.5, h*0.6), math.pi/4, math.pi, 6)
    return surf

def create_structured_yinyang(size=220):
    surf = pygame.Surface((size, size), pygame.SRCALPHA)
    r = size // 2
    pygame.draw.circle(surf, (255, 215, 0), (r, r), r, 6)
    pygame.draw.circle(surf, (0, 220, 255), (r, r), r - 12, 3)
    pygame.draw.arc(surf, (15, 25, 50), (12, 12, size-24, size-24), -math.pi/2, math.pi/2, r-12)
    pygame.draw.circle(surf, (15, 25, 50), (r, r//2), r//2)
    pygame.draw.circle(surf, (255, 215, 0), (r, r + r//2), r//2)
    pygame.draw.circle(surf, (255, 215, 0), (r, r//2), r//6)
    pygame.draw.circle(surf, (15, 25, 50), (r, r + r//2), r//6)
    return surf

def create_full_kunpeng_surf(size=(380, 260)):
    if os.path.exists("image_5d3d0a.png"):
        try: return pygame.transform.flip(pygame.transform.smoothscale(pygame.image.load("image_5d3d0a.png").convert_alpha(), size), True, False)
        except: pass
    surf = pygame.Surface(size, pygame.SRCALPHA)
    w, h = size
    pygame.draw.polygon(surf, (255, 200, 0), [(w, h//2), (w*0.5, 0), (0, h*0.3), (w*0.3, h//2)])
    pygame.draw.polygon(surf, (0, 190, 255), [(w, h//2), (w*0.5, h), (0, h*0.7), (w*0.3, h//2)])
    pygame.draw.polygon(surf, (255, 255, 255), [(w, h//2), (w*0.6, h*0.2), (w*0.2, h//2), (w*0.6, h*0.8)])
    return surf

golden_bird_img = create_golden_bird_surf()
blue_beast_img = create_blue_beast_surf()
yinyang_img = create_structured_yinyang()
black_kun_img = create_full_kunpeng_surf()

def create_magic_circle(radius, core_color, outer_color):
    surf = pygame.Surface((radius * 2, radius * 2), pygame.SRCALPHA)
    cx, cy = radius, radius
    pygame.draw.circle(surf, (*outer_color, 120), (cx, cy), radius, 3)
    pygame.draw.circle(surf, (*core_color, 180), (cx, cy), radius - 20, 6)
    points = [(cx + math.cos(i * math.pi / 3) * (radius-25), cy + math.sin(i * math.pi / 3) * (radius-25)) for i in range(6)]
    pygame.draw.polygon(surf, (*outer_color, 160), points, 3)
    pygame.draw.circle(surf, (*core_color, 80), (cx, cy), radius - 40)
    return surf

# --- HỆ THỐNG HIỆU ỨNG & HẠT ---
shake_timer, shake_intensity = 0, 0
particles, floating_texts, projectiles, shockwaves, falling_petals = [], [], [], [], []

def trigger_shake(duration, intensity):
    global shake_timer, shake_intensity
    shake_timer, shake_intensity = duration, intensity

class Petal:
    def __init__(self, x, y):
        self.x, self.y = x, y
        self.vx, self.vy = random.uniform(-1.5, -0.4), random.uniform(1.0, 2.5)
        self.size = random.uniform(5, 9)
        self.rotation, self.rot_speed = random.uniform(0, 360), random.uniform(-4, 4)
    def update(self):
        self.x += self.vx + math.sin(self.y * 0.02) * 0.6; self.y += self.vy
        self.rotation += self.rot_speed
        if self.y > MAP_HEIGHT or self.x < 0: self.y, self.x = random.randint(0, MAP_HEIGHT // 2), random.randint(0, MAP_WIDTH)
    def draw(self, surface, cam_x, cam_y):
        px, py = int(self.x - cam_x), int(self.y - cam_y)
        if -30 <= px <= SCREEN_WIDTH + 30 and -30 <= py <= SCREEN_HEIGHT + 30:
            p_surf = pygame.Surface((int(self.size * 2), int(self.size)), pygame.SRCALPHA)
            pygame.draw.ellipse(p_surf, (255, 182, 193, 220), (0, 0, int(self.size * 2), int(self.size)))
            surface.blit(pygame.transform.rotate(p_surf, self.rotation), (px, py))

class Shockwave:
    def __init__(self, x, y, max_r, color, width=14):
        self.x, self.y, self.r, self.max_r = x, y, 10, max_r
        self.color, self.width, self.alive = color, width, True
    def update(self):
        self.r += 32
        if self.r >= self.max_r: self.alive = False
    def draw(self, surface, cam_x, cam_y):
        if self.alive and self.r > 0:
            alpha = int(255 * (1 - self.r / self.max_r))
            s = pygame.Surface((self.r * 2 + 50, self.r * 2 + 50), pygame.SRCALPHA)
            pygame.draw.circle(s, (*self.color, alpha), (self.r + 25, self.r + 25), int(self.r), self.width)
            surface.blit(s, (self.x - cam_x - self.r - 25, self.y - cam_y - self.r - 25), special_flags=pygame.BLEND_RGB_ADD)

class FloatingText:
    def __init__(self, x, y, text, color, size=16):
        self.x, self.y, self.text, self.color, self.life = x, y, text, color, 55
        self.font = pygame.font.SysFont("Segoe UI", size, bold=True)
    def update(self):
        self.y -= 1.8; self.life -= 1
    def draw(self, surface, cam_x, cam_y):
        if self.life > 0:
            txt_surf = self.font.render(self.text, True, self.color)
            txt_surf.set_alpha(int((self.life / 55) * 255))
            surface.blit(txt_surf, (int(self.x - cam_x - txt_surf.get_width()/2), int(self.y - cam_y)))

class Particle:
    def __init__(self, x, y, vx, vy, color, size, life):
        self.x, self.y, self.vx, self.vy, self.color, self.size, self.life, self.max_life = x, y, vx, vy, color, size, life, life
    def update(self):
        self.x += self.vx; self.y += self.vy; self.life -= 1
        self.size = max(0, self.size - 0.1)
    def draw(self, surface, cam_x, cam_y):
        if self.life > 0 and self.size > 0:
            pygame.draw.circle(surface, self.color, (int(self.x - cam_x), int(self.y - cam_y)), int(self.size))

# --- HỆ THỐNG TU VI ---
CULTIVATION_STAGES = ["Ban Huyết Cảnh", "Động Thiên Cảnh", "Hóa Linh Cảnh", "Minh Văn Cảnh", "Trận Liệt Cảnh", "Tôn Giả Cảnh", "Thần Hỏa Cảnh"]
EXP_THRESHOLDS = [150, 450, 1500, 4500, 15000, 50000, 9999999]
def get_damage_multiplier(atk_level, def_level): return 1.5 ** (atk_level - def_level)

# ==================== ĐẠI TRÙNG TU MÔI TRƯỜNG THÁI CỔ ====================
background_map = load_img_safely("map.jpg", (MAP_WIDTH, MAP_HEIGHT), (10, 18, 25))

class EnvObject:
    def __init__(self, x, y):
        self.x, self.y = x, y
        self.image = pink_tree_img
        self.foot_y = y + 240

env_objects = [EnvObject(random.randint(100, MAP_WIDTH-200), random.randint(100, MAP_HEIGHT-200)) for i in range(60)]

# --- NHÂN VẬT & KĨ NĂNG ---
class Projectile:
    def __init__(self, x, y, angle, speed, color, dmg, owner, is_skill=False):
        self.x, self.y, self.angle, self.speed, self.color, self.damage, self.owner, self.life = x, y, angle, speed, color, dmg, owner, 80
        self.size = 14 if is_skill else 7
    def update(self):
        self.x += math.cos(self.angle) * self.speed; self.y += math.sin(self.angle) * self.speed; self.life -= 1
        for _ in range(2):
            particles.append(Particle(self.x, self.y, random.uniform(-1,1), random.uniform(-1,1), self.color, self.size*0.6, 12))
    def draw(self, surface, cam_x, cam_y):
        pygame.draw.circle(surface, self.color, (int(self.x - cam_x), int(self.y - cam_y)), self.size)
        pygame.draw.circle(surface, (255, 255, 255), (int(self.x - cam_x), int(self.y - cam_y)), int(self.size/2))

PLAYER_SPRITE_W, PLAYER_SPRITE_H = 48, 68
player_img = None
if os.path.exists("hoang_thien_de.png"):
    try: player_img = pygame.transform.smoothscale(pygame.image.load("hoang_thien_de.png").convert_alpha(), (PLAYER_SPRITE_W, PLAYER_SPRITE_H))
    except: pass

class Character:
    def __init__(self, x, y, name, color, faction, ai_type, custom_img=None, base_level=0):
        self.x, self.y, self.name, self.color, self.faction, self.ai_type = x, y, name, color, faction, ai_type
        self.custom_img = custom_img
        self.width, self.height = (PLAYER_SPRITE_W, PLAYER_SPRITE_H) if custom_img else (36, 55)
        
        if not self.custom_img:
            self.pixel_sprite = pygame.Surface((self.width, self.height), pygame.SRCALPHA)
            pygame.draw.ellipse(self.pixel_sprite, self.color, (0, 0, self.width, self.height))
            
        self.speed = random.uniform(3.0, 4.0) if faction == "enemy" else 4.6
        self.level, self.exp = base_level, 0
        self.base_hp = 400 if faction == "enemy" else 700
        self.max_hp = self.base_hp + (self.level * 500)
        self.hp = self.max_hp
        self.atk_timer, self.skill_cd, self.target = 0, random.randint(80, 250), None
        self.wander_target, self.wander_timer = (x, y), 0

    def tu_vi_name(self): return CULTIVATION_STAGES[min(self.level, len(CULTIVATION_STAGES)-1)]
    def gain_exp(self, amount):
        if self.level >= len(EXP_THRESHOLDS) - 1: return
        self.exp += amount
        if self.exp >= EXP_THRESHOLDS[self.level]:
            self.exp -= EXP_THRESHOLDS[self.level]; self.level += 1
            self.max_hp += 500; self.hp = self.max_hp
            floating_texts.append(FloatingText(self.x + self.width/2, self.y - 25, f"ĐỘT PHÁ: {self.tu_vi_name()}", (255, 215, 0), 22))
            trigger_shake(12, 6)
    def respawn(self):
        self.x, self.y = random.randint(500, MAP_WIDTH - 500), random.randint(500, MAP_HEIGHT - 500)
        self.hp = self.max_hp
        floating_texts.append(FloatingText(self.x, self.y, f"{self.name} TÁI SINH!", (100, 255, 100), 24))

    def update_ai(self, all_chars, domain=None):
        if self.hp <= 0: return
        speed_mod = 0.25 if (domain and domain.active and self != player) else 1.0
        min_dist, self.target = float('inf'), None
        for other in all_chars:
            if other != self and other.hp > 0:
                dist = math.hypot(other.x - self.x, other.y - self.y)
                if dist < min_dist:
                    if self.ai_type == "bot" and other.faction != "enemy": min_dist, self.target = dist, other
                    elif self.ai_type == "ai_hero": min_dist, self.target = dist, other

        rx, ry = 0, 0
        if self.x < 350: rx = (350 - self.x) * 0.05
        elif self.x > MAP_WIDTH - 350: rx = -((self.x - (MAP_WIDTH - 350)) * 0.05)
        if self.y < 350: ry = (350 - self.y) * 0.05
        elif self.y > MAP_HEIGHT - 350: ry = -((self.y - (MAP_HEIGHT - 350)) * 0.05)

        self.skill_cd -= 1
        if self.ai_type == "bot":
            if self.target and min_dist < 800:
                dx, dy = self.target.x - self.x, self.target.y - self.y
                if min_dist > 0: self.x += (dx/min_dist)*self.speed*speed_mod + rx; self.y += (dy/min_dist)*self.speed*speed_mod + ry
                if min_dist < 280 and self.skill_cd <= 0:
                    self.skill_cd = 200
                    angle = math.atan2(dy, dx)
                    projectiles.append(Projectile(self.x+self.width/2, self.y+self.height/2, angle, 9.0, (220, 30, 50), random.randint(200, 300), self, is_skill=True))
                    
        elif self.ai_type == "ai_hero":
            if self.target and min_dist < 850:
                dx, dy = self.target.x - self.x, self.target.y - self.y
                if min_dist > 220: self.x += (dx/min_dist)*self.speed*speed_mod + rx; self.y += (dy/min_dist)*self.speed*speed_mod + ry
                elif min_dist < 140: self.x -= (dx/min_dist)*self.speed*speed_mod - rx; self.y -= (dy/min_dist)*self.speed*speed_mod - ry
                
                angle = math.atan2(dy, dx)
                p_color = (255, 100, 30) if "Tiêu Viêm" in self.name else (0, 240, 255)
                self.atk_timer -= 1
                if self.atk_timer <= 0:
                    self.atk_timer = 40
                    projectiles.append(Projectile(self.x+self.width/2, self.y+self.height/2, angle, 14.0, p_color, random.randint(60, 90), self))
                if self.skill_cd <= 0:
                    self.skill_cd = 180
                    for i in [-0.25, 0, 0.25]:
                        projectiles.append(Projectile(self.x+self.width/2, self.y+self.height/2, angle + i, 15.0, p_color, random.randint(180, 260), self, is_skill=True))
            else:
                self.wander_timer -= 1
                if self.wander_timer <= 0: self.wander_target, self.wander_timer = (random.randint(500, MAP_WIDTH-500), random.randint(500, MAP_HEIGHT-500)), random.randint(120, 250)
                wx, wy = self.wander_target[0] - self.x, self.wander_target[1] - self.y
                if math.hypot(wx, wy) > 0: self.x += (wx/math.hypot(wx, wy))*(self.speed*0.6*speed_mod) + rx; self.y += (wy/math.hypot(wx, wy))*(self.speed*0.6*speed_mod) + ry
                
        self.x, self.y = max(20, min(self.x, MAP_WIDTH - self.width - 20)), max(20, min(self.y, MAP_HEIGHT - self.height - 20))

    def draw(self, surface, cam_x, cam_y):
        if self.hp <= 0: return
        px, py = int(self.x - cam_x), int(self.y - cam_y)
        pygame.draw.ellipse(surface, (8, 16, 12, 140), (px, py + self.height - 8, self.width, 12))
        
        if self.name == "Hoang Thiên Đế":
            pygame.draw.circle(surface, (255, 215, 0, 100), (px + self.width//2, py + self.height), 28, 3)

        if self.custom_img: surface.blit(self.custom_img, (px, py))
        else: surface.blit(self.pixel_sprite, (px, py))

        bar_x, bar_y, bar_w = px + (self.width - 50)/2, py - 16, 50
        pygame.draw.rect(surface, (20, 20, 25), (bar_x, bar_y, bar_w, 6))
        pygame.draw.rect(surface, (255, 60, 60) if self.faction == "enemy" else (40, 240, 100), (bar_x, bar_y, max(0, int((self.hp/self.max_hp)*bar_w)), 6))
        name_txt = font_name.render(f"{self.name} [{self.tu_vi_name()}]", True, (255, 160, 160) if self.faction == "enemy" else (140, 230, 255))
        surface.blit(name_txt, (px + (self.width - name_txt.get_width())/2, bar_y - 20))

# --- CÔN BẰNG PHÁP 3 GIAI ĐOẠN ---
class KunpengSkill:
    def __init__(self, owner):
        self.owner = owner
        self.center_x, self.center_y = owner.x + owner.width/2, owner.y - 120
        self.phase = "STAGE1_CLASH"
        self.timer = 0
        self.angle = -math.pi/2
        self.hit_targets = set()
        
        self.bird_x = self.center_x - 350
        self.beast_x = self.center_x + 350
        self.kun_x, self.kun_y = self.center_x, self.center_y
        
        trigger_shake(15, 8)
        floating_texts.append(FloatingText(owner.x, owner.y-50, "CÔN BẰNG PHÁP: THỦY TỔ THỨC TỈNH!", (0, 220, 255), 26))

    def update(self, all_targets):
        self.timer += 1
        if self.phase == "STAGE1_CLASH":
            self.bird_x += 12
            self.beast_x -= 12
            particles.append(Particle(self.bird_x, self.center_y, random.uniform(-3, 1), random.uniform(-2, 2), (255, 215, 0), 8, 20))
            particles.append(Particle(self.beast_x, self.center_y, random.uniform(-1, 3), random.uniform(-2, 2), (0, 200, 255), 8, 20))
            
            if self.bird_x >= self.beast_x - 30 or self.timer >= 30:
                self.phase, self.timer = "STAGE2_TAIJI", 0
                trigger_shake(25, 14)
                shockwaves.append(Shockwave(self.center_x, self.center_y, 350, (255, 215, 0), width=12))
                floating_texts.append(FloatingText(self.owner.x, self.owner.y-60, "ÂM DUƠNG THÁI CỰC LUÂN CHUYỂN!", (255, 215, 0), 28))

        elif self.phase == "STAGE2_TAIJI":
            for _ in range(6):
                ang = random.uniform(0, math.pi * 2)
                rad = random.uniform(20, 120)
                particles.append(Particle(self.center_x + math.cos(ang)*rad, self.center_y + math.sin(ang)*rad, 
                                          -math.sin(ang)*4, math.cos(ang)*4, (255, 215, 0) if random.random()>0.5 else (0, 220, 255), 7, 25))
            if self.timer >= 35:
                self.phase, self.timer = "STAGE3_TRANSFORM_SOAR", 0
                trigger_shake(35, 20)
                shockwaves.append(Shockwave(self.center_x, self.center_y, 550, (0, 220, 255), width=16))
                floating_texts.append(FloatingText(self.owner.x, self.owner.y-70, "CÔN BẰNG THÁI CỔ HOÀN CHỈNH THUẦN THỤC!", (255, 100, 255), 30))

        elif self.phase == "STAGE3_TRANSFORM_SOAR":
            tgt = min([b for b in all_targets if b != self.owner and b.hp > 0], key=lambda b: math.hypot(b.x-self.kun_x, b.y-self.kun_y), default=None)
            if tgt:
                self.angle += ((math.atan2(tgt.y - self.kun_y, tgt.x - self.kun_x) - self.angle + math.pi) % (math.pi * 2) - math.pi) * 0.1
            
            # GIẢM TỐC ĐỘ BAY XUỐNG ĐỂ DỄ NHÌN HÌNH ẢNH CÔN BẰNG HƠN
            self.kun_x += math.cos(self.angle) * 10.0
            self.kun_y += math.sin(self.angle) * 10.0
            
            for _ in range(6): 
                particles.append(Particle(self.kun_x, self.kun_y, random.uniform(-5, 5), random.uniform(-5, 5), (0, 220, 255) if random.random()>0.5 else (255, 215, 0), 9, 20))
            
            for t in all_targets:
                if t != self.owner and t not in self.hit_targets and t.hp > 0 and math.hypot((t.x+t.width/2)-self.kun_x, (t.y+t.height/2)-self.kun_y) < 150:
                    t.hp -= int(random.randint(350, 500) * get_damage_multiplier(self.owner.level, t.level))
                    self.hit_targets.add(t)
                    trigger_shake(20, 18)
                    shockwaves.append(Shockwave(self.kun_x, self.kun_y, 320, (255, 215, 0), width=8))
                    floating_texts.append(FloatingText(t.x, t.y, "-CÔN BẰNG TRẬN SÁT", (255, 50, 50), 24))

            # TĂNG THỜI GIAN TỒN TẠI LÊN 200 FRAME (~3-4 GIÂY) ĐỂ CÔN BẰNG LƯỢN LỜ THOẢI MÁI
            if self.timer >= 200 or (tgt and math.hypot(tgt.x - self.kun_x, tgt.y - self.kun_y) < 30):
                self.phase, self.timer = "EXPLODE", 0
                trigger_shake(45, 28)
                shockwaves.append(Shockwave(self.kun_x, self.kun_y, 800, (0, 180, 255), width=18))
                shockwaves.append(Shockwave(self.kun_x, self.kun_y, 600, (255, 220, 100), width=14))

        elif self.phase == "EXPLODE":
            if self.timer == 1:
                for _ in range(90):
                    sh_angle = random.uniform(0, math.pi * 2)
                    sh_speed = random.uniform(2, 16)
                    sh_color = random.choice([(255, 215, 0), (0, 220, 255), (255, 255, 255), (30, 60, 100)])
                    particles.append(Particle(self.kun_x, self.kun_y, math.cos(sh_angle) * sh_speed, math.sin(sh_angle) * sh_speed, sh_color, random.uniform(4, 11), random.randint(25, 45)))
            if self.timer >= 45: self.phase = "EXPIRED"

    def draw(self, surface, cam_x, cam_y):
        cx, cy = int(self.center_x - cam_x), int(self.center_y - cam_y)
        if self.phase == "STAGE1_CLASH":
            bx, by = int(self.bird_x - cam_x), cy
            ex, ey = int(self.beast_x - cam_x), cy
            surface.blit(golden_bird_img, golden_bird_img.get_rect(center=(bx, by)).topleft)
            surface.blit(blue_beast_img, blue_beast_img.get_rect(center=(ex, ey)).topleft)
        elif self.phase == "STAGE2_TAIJI":
            rot_yinyang = pygame.transform.rotate(yinyang_img, self.timer * 15)
            surface.blit(rot_yinyang, rot_yinyang.get_rect(center=(cx, cy)).topleft)
        elif self.phase in ["STAGE3_TRANSFORM_SOAR", "EXPLODE"]:
            if self.phase != "EXPLODE":
                kx, ky = int(self.kun_x - cam_x), int(self.kun_y - cam_y)
                rot = pygame.transform.rotate(black_kun_img, -math.degrees(self.angle))
                surface.blit(rot, rot.get_rect(center=(kx, ky)).topleft)

# --- HÀM PHÁT VIDEO CHUYỂN CẢNH KHI BẬT LÃNH ĐỊA ---
def play_domain_intro_video(video_path):
    if not os.path.exists(video_path):
        print(f"Không tìm thấy file video: {video_path}")
        return
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        print(f"Cảnh báo: Không thể mở file '{video_path}'. Bỏ qua video chuyển cảnh.")
        return

    fps = cap.get(cv2.CAP_PROP_FPS)
    delay = int(1000 / fps) if fps > 0 else 30

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break

        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                cap.release()
                pygame.quit()
                sys.exit()
            elif event.type == pygame.KEYDOWN:
                if event.key == pygame.K_ESCAPE: 
                    cap.release()
                    return

        frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        frame = cv2.resize(frame, (SCREEN_WIDTH, SCREEN_HEIGHT))
        frame_surface = pygame.surfarray.make_surface(frame.swapaxes(0, 1))
        
        screen.blit(frame_surface, (0, 0))
        pygame.display.update()
        pygame.time.delay(delay)

    cap.release()

# --- LÃNH ĐỊA VŨ TRỤ & BÀN TAY ---
class DomainExpansion:
    def __init__(self, owner):
        self.owner = owner
        self.active, self.alpha, self.timer = True, 0, 0
        self.phase = "FADE_IN"
        self.trapped_enemies, self.illusion_pos, self.hand_y = [], None, -1000
        trigger_shake(25, 12)
        floating_texts.append(FloatingText(owner.x, owner.y-60, "LÃNH ĐỊA VŨ TRỤ: TINH HÀ CHI TRƯỢNG!", (255, 215, 255), 28))

    def trigger_illusion(self, attacker):
        self.phase, self.timer, self.illusion_pos = "ILLUSION", 0, (self.owner.x, self.owner.y)
        self.owner.hp = self.owner.max_hp
        self.owner.x -= 350
        floating_texts.append(FloatingText(self.illusion_pos[0], self.illusion_pos[1], "ẢO ẢNH PHÂN THÂN TỐI THƯỢNG!", (100, 255, 255), 32))
        for _ in range(50): particles.append(Particle(self.illusion_pos[0], self.illusion_pos[1], random.uniform(-6,6), random.uniform(-6,6), (0, 255, 255), 9, 35))
        trigger_shake(20, 10)

    def update(self, all_chars):
        if not self.active: return
        self.timer += 1
        if self.phase == "FADE_IN":
            self.alpha = min(255, self.alpha + 8)
            if self.alpha >= 255:
                self.phase = "GALAXY"
                self.trapped_enemies = [c for c in all_chars if c != self.owner and math.hypot(c.x - self.owner.x, c.y - self.owner.y) < 1600]
        elif self.phase == "ILLUSION":
            if self.timer > 35: self.phase, self.timer, self.hand_y = "HAND_DROP", 0, -1000; trigger_shake(55, 6)
        elif self.phase == "HAND_DROP":
            self.hand_y += 42
            if self.hand_y >= self.illusion_pos[1] - 480:
                self.phase, self.timer = "CRUSH", 0
                trigger_shake(50, 35)
                shockwaves.append(Shockwave(self.illusion_pos[0], self.illusion_pos[1], 950, (60, 180, 255), width=16))
                shockwaves.append(Shockwave(self.illusion_pos[0], self.illusion_pos[1], 650, (255, 220, 80), width=12))
                for enemy in self.trapped_enemies:
                    enemy.hp -= 999999
                    floating_texts.append(FloatingText(enemy.x, enemy.y, "-999999 DIỆT THẾ HỦY DIỆT", (255, 0, 0), 35))
                    self.owner.gain_exp(60 + enemy.level * 25)
        elif self.phase == "CRUSH":
            if self.timer > 50: self.phase = "CHECK_DEAD"
        elif self.phase == "CHECK_DEAD":
            if all(e.hp <= 0 for e in self.trapped_enemies) or self.timer > 180: self.phase = "FADE_OUT"
        elif self.phase == "FADE_OUT":
            self.alpha = max(0, self.alpha - 8)
            if self.alpha <= 0: self.active = False

# --- KHỞI TẠO HỆ THỐNG ---
for _ in range(350): falling_petals.append(Petal(random.randint(0, MAP_WIDTH), random.randint(0, MAP_HEIGHT)))
player = Character(MAP_WIDTH/2, MAP_HEIGHT/2, "Hoang Thiên Đế", (0, 230, 170), "hero", "player", custom_img=player_img, base_level=5)
ai_heroes = [Character(MAP_WIDTH/2+300, MAP_HEIGHT/2, "Tiêu Viêm", (255, 90, 40), "hero", "ai_hero", base_level=5),
             Character(MAP_WIDTH/2-300, MAP_HEIGHT/2, "Hàn Lập", (40, 220, 160), "hero", "ai_hero", base_level=5)]
bots = [Character(random.randint(200, MAP_WIDTH-200), random.randint(200, MAP_HEIGHT-200), "Huyết Ma", (200, 40, 60), "enemy", "bot", base_level=random.randint(4,6)) for _ in range(45)]

active_skills = []
active_domain = None
skill_cd, domain_cd = 0, 0
camera_pos = [0.0, 0.0]

running = True
while running:
    clock.tick(60)
    for event in pygame.event.get():
        if event.type == pygame.QUIT: running = False

    keys = pygame.key.get_pressed()
    if keys[pygame.K_w] or keys[pygame.K_UP]: player.y -= player.speed
    if keys[pygame.K_s] or keys[pygame.K_DOWN]: player.y += player.speed
    if keys[pygame.K_a] or keys[pygame.K_LEFT]: player.x -= player.speed
    if keys[pygame.K_d] or keys[pygame.K_RIGHT]: player.x += player.speed
    
    if keys[pygame.K_SPACE] and skill_cd <= 0 and player.hp > 0: active_skills.append(KunpengSkill(player)); skill_cd = 140
    if skill_cd > 0: skill_cd -= 1

    if keys[pygame.K_e] and domain_cd <= 0 and player.hp > 0 and not active_domain:
        play_domain_intro_video('intro.mp4')
        active_domain = DomainExpansion(player)
        domain_cd = 900
    if domain_cd > 0: domain_cd -= 1

    if player.hp <= 0 and not (active_domain and active_domain.active and active_domain.phase == "GALAXY"): player.respawn()

    all_chars = [player] + ai_heroes + bots
    if active_domain:
        active_domain.update(all_chars)
        if not active_domain.active: active_domain = None

    for h in ai_heroes:
        if h.hp <= 0: h.respawn()
        h.update_ai(all_chars, active_domain)
    for b in bots[:]:
        b.update_ai(all_chars, active_domain)
        if b.hp <= 0:
            bots.remove(b)
            bots.append(Character(random.randint(200, MAP_WIDTH-200), random.randint(200, MAP_HEIGHT-200), "Huyết Ma", (200, 40, 60), "enemy", "bot", base_level=player.level + random.randint(-1, 1)))

    for proj in projectiles[:]:
        proj.update()
        if proj.life <= 0: projectiles.remove(proj); continue
        for target in all_chars:
            if target != proj.owner and target.hp > 0 and math.hypot(target.x - proj.x, target.y - proj.y) < (26 if proj.size > 8 else 18):
                final_dmg = int(proj.damage * get_damage_multiplier(proj.owner.level, target.level))
                target.hp -= final_dmg
                floating_texts.append(FloatingText(target.x, target.y, f"-{final_dmg}", proj.color))
                if target == player and player.hp <= 0 and active_domain and active_domain.active and active_domain.phase == "GALAXY": active_domain.trigger_illusion(proj.owner)
                elif target.hp <= 0: proj.owner.gain_exp(40 + target.level * 20)
                if proj in projectiles: projectiles.remove(proj)
                break

    for sk in active_skills[:]:
        sk.update(all_chars)
        if sk.phase == "EXPIRED": active_skills.remove(sk)
    
    if not (active_domain and active_domain.active and active_domain.alpha > 150):
        for pt in falling_petals: pt.update()

    for sw in shockwaves[:]:
        sw.update()
        if not sw.alive: shockwaves.remove(sw)

    ox, oy = 0, 0
    if shake_timer > 0:
        ox, oy = random.randint(-int(shake_intensity), int(shake_intensity)), random.randint(-int(shake_intensity), int(shake_intensity))
        shake_timer -= 1; shake_intensity *= 0.85

    camera_pos[0] += ((player.x + player.width/2 - SCREEN_WIDTH/2) - camera_pos[0]) * 0.1
    camera_pos[1] += ((player.y + player.height/2 - SCREEN_HEIGHT/2) - camera_pos[1]) * 0.1
    cam_x, cam_y = camera_pos[0] + ox, camera_pos[1] + oy

    # ==================== RENDER PHÂN LỚP ĐA TẦNG ====================
    screen.blit(background_map, (-cam_x, -cam_y))

    for obj in env_objects:
        screen.blit(obj.image, (obj.x - cam_x, obj.y - cam_y))

    if active_domain and active_domain.alpha > 0:
        temp = galaxy_img.copy()
        temp.set_alpha(active_domain.alpha)
        screen.blit(temp, (0, 0))

    if not (active_domain and active_domain.active and active_domain.alpha > 150):
        for pt in falling_petals: pt.draw(screen, cam_x, cam_y)

    render_chars = [c for c in all_chars if c.hp > 0]
    render_chars.sort(key=lambda c: c.y)
    for c in render_chars:
        c.draw(screen, cam_x, cam_y)

    for sw in shockwaves: sw.draw(screen, cam_x, cam_y)
    for sk in active_skills: sk.draw(screen, cam_x, cam_y)
    for p in projectiles: p.draw(screen, cam_x, cam_y)
    for p in particles[:]: 
        p.update(); p.draw(screen, cam_x, cam_y)
        if p.life <= 0 and p in particles: particles.remove(p)

    if active_domain and active_domain.phase in ["HAND_DROP", "CRUSH", "CHECK_DEAD"] and active_domain.illusion_pos:
        hx = int(active_domain.illusion_pos[0] - giant_hand_img.get_width()/2 - cam_x)
        hy = int(active_domain.hand_y - cam_y)
        glow_surf = pygame.transform.smoothscale(giant_hand_img, (giant_hand_img.get_width() + 60, giant_hand_img.get_height() + 60))
        glow_surf.fill((60, 180, 255, 160), special_flags=pygame.BLEND_RGBA_MULT)
        screen.blit(glow_surf, (hx - 30, hy - 30), special_flags=pygame.BLEND_RGB_ADD)
        screen.blit(giant_hand_img, (hx, hy))

    for ft in floating_texts[:]:
        ft.update(); ft.draw(screen, cam_x, cam_y)
        if ft.life <= 0: floating_texts.remove(ft)

    pygame.draw.rect(screen, (12, 18, 25), (15, 15, 420, 130), border_radius=10)
    pygame.draw.rect(screen, (255, 215, 0), (15, 15, 420, 130), 2, border_radius=10)
    screen.blit(font_title.render("HOANG THIÊN ĐẾ", True, (255, 215, 0)), (25, 20))
    screen.blit(font_ui.render(f"Tu Vi: {player.tu_vi_name()}", True, (255, 120, 255)), (25, 45))
    
    exp_pct = player.exp / EXP_THRESHOLDS[player.level] if player.level < len(EXP_THRESHOLDS)-1 else 1.0
    pygame.draw.rect(screen, (40, 40, 50), (25, 70, 380, 12))
    pygame.draw.rect(screen, (80, 220, 255), (25, 70, int(380 * exp_pct), 12))
    screen.blit(font_ui.render(f"[SPACE] Côn Bằng Pháp (3 Giai Đoạn)", True, (220, 220, 220)), (25, 90))
    screen.blit(font_ui.render(f"[E] Lãnh Địa Vũ Trụ + Video Intro (CD: {'Sẵn sàng' if domain_cd<=0 else domain_cd})", True, (220, 220, 220)), (25, 110))

    pygame.display.flip()

pygame.quit()
sys.exit()