// backend/src/index.js
// Главный файл API сервера

// ============================================
// 1. ПОДКЛЮЧЕНИЕ БИБЛИОТЕК
// ============================================

// require() - функция для импорта модулей в Node.js
const express = require('express');      // Веб-фреймворк
const cors = require('cors');            // Middleware для CORS
const { Pool } = require('pg');          // Клиент PostgreSQL
require('dotenv').config();              // Загружает переменные из .env

// ============================================
// 2. СОЗДАНИЕ ПРИЛОЖЕНИЯ EXPRESS
// ============================================

const app = express();  // Создаем экземпляр приложения
const port = process.env.PORT || 3001;  // Берем порт из .env или используем 3001

// ============================================
// 3. ПОДКЛЮЧЕНИЕ К POSTGRESQL
// ============================================

// Pool - это пул соединений с БД (переиспользует соединения)
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',     // Адрес БД
  port: process.env.DB_PORT || 5432,            // Порт
  database: process.env.DB_NAME || 'myproject', // Имя БД
  user: process.env.DB_USER || 'admin',         // Пользователь
  password: process.env.DB_PASSWORD || 'password123'  // Пароль
});

// Проверка подключения к БД
pool.connect((err, client, release) => {
  if (err) {
    // Если ошибка - выводим в консоль
    return console.error('❌ Ошибка подключения к БД:', err.stack);
  }
  // Если успешно
  console.log('✅ Подключено к PostgreSQL');
  release();  // Освобождаем соединение обратно в пул
});

// ============================================
// 4. MIDDLEWARE (Промежуточные обработчики)
// ============================================

// Разрешаем кросс-доменные запросы (нужно для фронтенда)
app.use(cors());

// Парсим JSON в теле запросов
app.use(express.json());

// Логируем все входящие запросы
app.use((req, res, next) => {
  console.log(`📨 ${req.method} ${req.url}`);  // Например: GET /api/banners
  next();  // Передаем управление следующему обработчику
});

// ============================================
// 5. API ENDPOINTS (Маршруты)
// ============================================

// Тестовый endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: 'API Server работает!', 
    version: '1.0.0' 
  });
});

// -------------------------------------------
// БАННЕРЫ
// -------------------------------------------

/**
 * GET /api/banners
 * Получить все активные баннеры, отсортированные по позиции
 */
app.get('/api/banners', async (req, res) => {
  try {
    // Выполняем SQL-запрос
    const result = await pool.query(
      'SELECT * FROM banners WHERE is_active = true ORDER BY position'
    );
    
    // Возвращаем результат как JSON
    res.json(result.rows);
    
  } catch (err) {
    // Если ошибка - возвращаем статус 500 и сообщение об ошибке
    console.error('❌ Ошибка при получении баннеров:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/admin/banners
 * Создать новый баннер (для админки)
 */
app.post('/api/admin/banners', async (req, res) => {
  // Извлекаем данные из тела запроса
  const { title, image_url, link_url, position } = req.body;
  
  // Валидация: проверяем, что image_url передан
  if (!image_url) {
    return res.status(400).json({ error: 'image_url обязателен' });
  }
  
  try {
    // INSERT запрос с возвратом созданной записи (RETURNING *)
    const result = await pool.query(
      `INSERT INTO banners (title, image_url, link_url, position) 
       VALUES ($1, $2, $3, $4) 
       RETURNING *`,
      [title, image_url, link_url, position || 0]
    );
    
    // Возвращаем созданный баннер
    res.status(201).json(result.rows[0]);
    
  } catch (err) {
    console.error('❌ Ошибка при создании баннера:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * PUT /api/admin/banners/:id
 * Обновить баннер по ID
 */
app.put('/api/admin/banners/:id', async (req, res) => {
  const { id } = req.params;  // Получаем ID из URL
  const { title, image_url, link_url, position, is_active } = req.body;
  
  try {
    const result = await pool.query(
      `UPDATE banners 
       SET title = $1, image_url = $2, link_url = $3, 
           position = $4, is_active = $5
       WHERE id = $6 
       RETURNING *`,
      [title, image_url, link_url, position, is_active, id]
    );
    
    // Если баннер с таким ID не найден
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Баннер не найден' });
    }
    
    res.json(result.rows[0]);
    
  } catch (err) {
    console.error('❌ Ошибка при обновлении баннера:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * DELETE /api/admin/banners/:id
 * Удалить баннер по ID
 */
app.delete('/api/admin/banners/:id', async (req, res) => {
  const { id } = req.params;
  
  try {
    const result = await pool.query(
      'DELETE FROM banners WHERE id = $1 RETURNING id',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Баннер не найден' });
    }
    
    res.json({ success: true, message: 'Баннер удален' });
    
  } catch (err) {
    console.error('❌ Ошибка при удалении баннера:', err);
    res.status(500).json({ error: err.message });
  }
});

// -------------------------------------------
// РАЗДЕЛЫ
// -------------------------------------------

/**
 * GET /api/sections
 * Получить все разделы
 */
app.get('/api/sections', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM sections ORDER BY id'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('❌ Ошибка при получении разделов:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/sections/:slug
 * Получить раздел по slug (например: /api/sections/catalog)
 */
app.get('/api/sections/:slug', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM sections WHERE slug = $1',
      [req.params.slug]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Раздел не найден' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('❌ Ошибка при получении раздела:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/admin/sections
 * Создать новый раздел
 */
app.post('/api/admin/sections', async (req, res) => {
  const { title, slug } = req.body;
  
  // Валидация
  if (!title || !slug) {
    return res.status(400).json({ error: 'title и slug обязательны' });
  }
  
  try {
    const result = await pool.query(
      'INSERT INTO sections (title, slug) VALUES ($1, $2) RETURNING *',
      [title, slug]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    // Если slug уже существует (нарушение UNIQUE)
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Раздел с таким slug уже существует' });
    }
    console.error('❌ Ошибка при создании раздела:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * PUT /api/admin/sections/:id
 * Обновить раздел
 */
app.put('/api/admin/sections/:id', async (req, res) => {
  const { id } = req.params;
  const { title, slug } = req.body;
  
  try {
    const result = await pool.query(
      `UPDATE sections 
       SET title = $1, slug = $2, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $3 
       RETURNING *`,
      [title, slug, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Раздел не найден' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Раздел с таким slug уже существует' });
    }
    console.error('❌ Ошибка при обновлении раздела:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * DELETE /api/admin/sections/:id
 * Удалить раздел (и все его подразделы благодаря ON DELETE CASCADE)
 */
app.delete('/api/admin/sections/:id', async (req, res) => {
  const { id } = req.params;
  
  try {
    const result = await pool.query(
      'DELETE FROM sections WHERE id = $1 RETURNING id',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Раздел не найден' });
    }
    
    res.json({ success: true, message: 'Раздел удален' });
  } catch (err) {
    console.error('❌ Ошибка при удалении раздела:', err);
    res.status(500).json({ error: err.message });
  }
});

// -------------------------------------------
// ПОДРАЗДЕЛЫ
// -------------------------------------------

/**
 * GET /api/sections/:slug/subsections
 * Получить все подразделы конкретного раздела
 */
app.get('/api/sections/:slug/subsections', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT sub.* 
       FROM subsections sub
       JOIN sections sec ON sub.section_id = sec.id
       WHERE sec.slug = $1
       ORDER BY sub.id`,
      [req.params.slug]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('❌ Ошибка при получении подразделов:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/subsections
 * Получить все подразделы (для админки)
 */
app.get('/api/subsections', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT sub.*, sec.title as section_title 
       FROM subsections sub
       JOIN sections sec ON sub.section_id = sec.id
       ORDER BY sec.id, sub.id`
    );
    res.json(result.rows);
  } catch (err) {
    console.error('❌ Ошибка при получении подразделов:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/admin/subsections
 * Создать новый подраздел
 */
app.post('/api/admin/subsections', async (req, res) => {
  const { section_id, title, slug } = req.body;
  
  if (!section_id || !title || !slug) {
    return res.status(400).json({ 
      error: 'section_id, title и slug обязательны' 
    });
  }
  
  try {
    const result = await pool.query(
      `INSERT INTO subsections (section_id, title, slug) 
       VALUES ($1, $2, $3) 
       RETURNING *`,
      [section_id, title, slug]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ 
        error: 'Подраздел с таким slug уже существует в этом разделе' 
      });
    }
    if (err.code === '23503') {
      return res.status(404).json({ 
        error: 'Раздел с указанным section_id не найден' 
      });
    }
    console.error('❌ Ошибка при создании подраздела:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * PUT /api/admin/subsections/:id
 * Обновить подраздел
 */
app.put('/api/admin/subsections/:id', async (req, res) => {
  const { id } = req.params;
  const { section_id, title, slug } = req.body;
  
  try {
    const result = await pool.query(
      `UPDATE subsections 
       SET section_id = $1, title = $2, slug = $3, 
           updated_at = CURRENT_TIMESTAMP 
       WHERE id = $4 
       RETURNING *`,
      [section_id, title, slug, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Подраздел не найден' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ 
        error: 'Подраздел с таким slug уже существует в этом разделе' 
      });
    }
    console.error('❌ Ошибка при обновлении подраздела:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * DELETE /api/admin/subsections/:id
 * Удалить подраздел
 */
app.delete('/api/admin/subsections/:id', async (req, res) => {
  const { id } = req.params;
  
  try {
    const result = await pool.query(
      'DELETE FROM subsections WHERE id = $1 RETURNING id',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Подраздел не найден' });
    }
    
    res.json({ success: true, message: 'Подраздел удален' });
  } catch (err) {
    console.error('❌ Ошибка при удалении подраздела:', err);
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// 6. ОБРАБОТКА ОШИБОК 404
// ============================================

// Этот обработчик сработает, если ни один роут выше не подошел
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Endpoint не найден',
    path: req.url 
  });
});

// ============================================
// 7. ЗАПУСК СЕРВЕРА
// ============================================

app.listen(port, () => {
  console.log(`
╔════════════════════════════════════════╗
║   🚀 API Server запущен!               ║
║                                        ║
║   URL: http://localhost:${port}       ║
║   База данных: PostgreSQL              ║
║                                        ║
║   Доступные endpoints:                 ║
║   - GET  /api/banners                  ║
║   - GET  /api/sections                 ║
║   - GET  /api/sections/:slug           ║
║   - GET  /api/subsections              ║
╚════════════════════════════════════════╝
  `);
});