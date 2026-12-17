-- Схема базы данных для FTCL-2 Transfermarkt
-- Выполните этот SQL в консоли Neon.tech

CREATE TABLE IF NOT EXISTS clubs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  logo TEXT,
  budget BIGINT DEFAULT 0,
  coach_name TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  position TEXT NOT NULL,
  price BIGINT DEFAULT 0,
  peak_price BIGINT DEFAULT 0,
  club_id UUID REFERENCES clubs(id) ON DELETE SET NULL,
  age INTEGER,
  price_history JSONB DEFAULT '[]',
  club_history JSONB DEFAULT '[]',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS transfers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_name TEXT NOT NULL,
  from_club TEXT NOT NULL,
  to_club TEXT NOT NULL,
  fee BIGINT DEFAULT 0,
  type TEXT DEFAULT 'transfer', -- transfer | loan | free
  seasons INTEGER, -- для аренды
  date TIMESTAMP DEFAULT NOW()
);

-- Индексы для быстрого поиска
CREATE INDEX IF NOT EXISTS idx_players_club ON players(club_id);
CREATE INDEX IF NOT EXISTS idx_players_name ON players(full_name);
CREATE INDEX IF NOT EXISTS idx_clubs_name ON clubs(name);
CREATE INDEX IF NOT EXISTS idx_transfers_date ON transfers(date DESC);

-- Пример данных (опционально, можно удалить)
INSERT INTO clubs (name, budget, coach_name) VALUES
  ('Фаворит FC', 50000000, 'Алексей Кочергин'),
  ('Спартак-2', 35000000, 'Игорь Леончук'),
  ('Динамо-М', 28000000, 'Валерий Карпин');

INSERT INTO players (full_name, position, price, peak_price, club_id, age)
SELECT 'Иван Петров', 'ST', 8000000, 12000000, id, 24 FROM clubs WHERE name = 'Фаворит FC'
UNION ALL
SELECT 'Алексей Смирнов', 'CM', 4500000, 6000000, id, 22 FROM clubs WHERE name = 'Спартак-2';
