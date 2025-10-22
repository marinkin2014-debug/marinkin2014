-- init.sql
-- Этот файл выполнится автоматически при первом запуске PostgreSQL
-- Он создаст все необходимые таблицы в базе данных

-- ====================
-- ТАБЛИЦА: sections (Разделы сайта)
-- ====================
-- Хранит основные разделы меню сайта (например: "Каталог", "О нас", "Контакты")

CREATE TABLE sections (
    id SERIAL PRIMARY KEY,              -- Уникальный номер раздела (автоматически увеличивается)
    title VARCHAR(255) NOT NULL,        -- Название раздела (например: "Каталог товаров")
    slug VARCHAR(255) UNIQUE NOT NULL,  -- URL-адрес раздела (например: "catalog") - должен быть уникальным
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,  -- Дата создания записи
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP   -- Дата последнего изменения
);

-- Пример данных для разделов
INSERT INTO sections (title, slug) VALUES 
    ('Главная', 'home'),
    ('Каталог', 'catalog'),
    ('О компании', 'about'),
    ('Контакты', 'contacts');

-- ====================
-- ТАБЛИЦА: subsections (Подразделы)
-- ====================
-- Хранит подразделы, которые принадлежат разделам
-- Например, раздел "Каталог" может иметь подразделы: "Электроника", "Одежда"

CREATE TABLE subsections (
    id SERIAL PRIMARY KEY,                          -- Уникальный номер подраздела
    section_id INTEGER REFERENCES sections(id) ON DELETE CASCADE,  -- К какому разделу относится (связь)
    title VARCHAR(255) NOT NULL,                    -- Название подраздела
    slug VARCHAR(255) NOT NULL,                     -- URL подраздела
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Дата создания
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Дата изменения
    UNIQUE(section_id, slug)  -- Комбинация section_id + slug должна быть уникальной
);

-- Пример данных для подразделов
-- section_id = 2 это "Каталог" из таблицы sections
INSERT INTO subsections (section_id, title, slug) VALUES 
    (2, 'Электроника', 'electronics'),
    (2, 'Одежда', 'clothes'),
    (2, 'Книги', 'books');

-- ====================
-- ТАБЛИЦА: banners (Баннеры для главной страницы)
-- ====================
-- Хранит рекламные баннеры, которые показываются на главной странице

CREATE TABLE banners (
    id SERIAL PRIMARY KEY,                  -- Уникальный номер баннера
    title VARCHAR(255),                     -- Заголовок баннера (может быть пустым)
    image_url VARCHAR(500) NOT NULL,        -- Ссылка на изображение баннера (обязательно)
    link_url VARCHAR(500),                  -- Куда ведет баннер при клике (может быть пустым)
    position INTEGER DEFAULT 0,             -- Порядок отображения (0 = первый, 1 = второй и т.д.)
    is_active BOOLEAN DEFAULT true,         -- Активен ли баннер (true = показывается, false = скрыт)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP  -- Дата создания баннера
);

-- Пример данных для баннеров
INSERT INTO banners (title, image_url, link_url, position, is_active) VALUES 
    ('Летняя распродажа!', '/images/banner1.jpg', '/catalog/sale', 0, true),
    ('Новая коллекция', '/images/banner2.jpg', '/catalog/new', 1, true),
    ('Скидка 50%', '/images/banner3.jpg', '/catalog/discounts', 2, true);

-- ====================
-- ИНДЕКСЫ (Ускорители поиска)
-- ====================
-- Индексы делают поиск данных в таблицах быстрее
-- Работают как оглавление в книге

-- Индекс для быстрого поиска раздела по slug
CREATE INDEX idx_sections_slug ON sections(slug);

-- Индекс для быстрого поиска подразделов
CREATE INDEX idx_subsections_slug ON subsections(section_id, slug);

-- Индекс для быстрого получения активных баннеров в нужном порядке
CREATE INDEX idx_banners_active ON banners(is_active, position);

-- ====================
-- КОММЕНТАРИИ
-- ====================

-- Комментарии к таблицам (для документации)
COMMENT ON TABLE sections IS 'Основные разделы сайта';
COMMENT ON TABLE subsections IS 'Подразделы, привязанные к основным разделам';
COMMENT ON TABLE banners IS 'Рекламные баннеры для главной страницы';

-- Комментарии к полям
COMMENT ON COLUMN sections.slug IS 'URL-идентификатор раздела (используется в адресной строке)';
COMMENT ON COLUMN subsections.section_id IS 'ID родительского раздела (внешний ключ)';
COMMENT ON COLUMN banners.position IS 'Порядок отображения баннеров (меньше число = выше на странице)';