// admin/src/app/banners/page.tsx
// Страница управления баннерами

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

// Интерфейс для типизации баннера
interface Banner {
  id: number;
  title: string;
  image_url: string;
  link_url: string;
  position: number;
  is_active: boolean;
}

const API_URL = 'http://localhost:3001';

export default function BannersPage() {
  // ============================================
  // СОСТОЯНИЕ КОМПОНЕНТА
  // ============================================
  
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  // Данные формы
  const [formData, setFormData] = useState({
    title: '',
    image_url: '',
    link_url: '',
    position: 0,
    is_active: true
  });

  // ============================================
  // ЗАГРУЗКА ДАННЫХ
  // ============================================
  
  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      const res = await fetch(`${API_URL}/api/banners`);
      if (!res.ok) throw new Error('Ошибка загрузки');
      const data = await res.json();
      setBanners(data);
      setLoading(false);
    } catch (err) {
      console.error('Ошибка:', err);
      alert('Не удалось загрузить баннеры');
      setLoading(false);
    }
  };

  // ============================================
  // СОЗДАНИЕ/РЕДАКТИРОВАНИЕ БАННЕРА
  // ============================================
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const url = editingId 
        ? `${API_URL}/api/admin/banners/${editingId}`
        : `${API_URL}/api/admin/banners`;
      
      const method = editingId ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (!res.ok) throw new Error('Ошибка сохранения');
      
      // Сбрасываем форму
      setShowForm(false);
      setEditingId(null);
      setFormData({
        title: '',
        image_url: '',
        link_url: '',
        position: 0,
        is_active: true
      });
      
      // Обновляем список
      fetchBanners();
      
      alert(editingId ? 'Баннер обновлён!' : 'Баннер создан!');
      
    } catch (err) {
      console.error('Ошибка:', err);
      alert('Не удалось сохранить баннер');
    }
  };

  // ============================================
  // РЕДАКТИРОВАНИЕ
  // ============================================
  
  const handleEdit = (banner: Banner) => {
    setFormData({
      title: banner.title,
      image_url: banner.image_url,
      link_url: banner.link_url,
      position: banner.position,
      is_active: banner.is_active
    });
    setEditingId(banner.id);
    setShowForm(true);
  };

  // ============================================
  // УДАЛЕНИЕ
  // ============================================
  
  const handleDelete = async (id: number) => {
    if (!confirm('Удалить этот баннер?')) return;
    
    try {
      const res = await fetch(`${API_URL}/api/admin/banners/${id}`, {
        method: 'DELETE'
      });
      
      if (!res.ok) throw new Error('Ошибка удаления');
      
      fetchBanners();
      alert('Баннер удалён');
      
    } catch (err) {
      console.error('Ошибка:', err);
      alert('Не удалось удалить баннер');
    }
  };

  // ============================================
  // ПЕРЕКЛЮЧЕНИЕ АКТИВНОСТИ
  // ============================================
  
  const toggleActive = async (banner: Banner) => {
    try {
      const res = await fetch(`${API_URL}/api/admin/banners/${banner.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...banner,
          is_active: !banner.is_active
        })
      });
      
      if (!res.ok) throw new Error('Ошибка обновления');
      
      fetchBanners();
      
    } catch (err) {
      console.error('Ошибка:', err);
      alert('Не удалось обновить статус');
    }
  };

  // ============================================
  // ОТМЕНА РЕДАКТИРОВАНИЯ
  // ============================================
  
  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({
      title: '',
      image_url: '',
      link_url: '',
      position: 0,
      is_active: true
    });
  };

  // ============================================
  // RENDER
  // ============================================
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <div>
            <Link href="/" className="text-blue-600 hover:text-blue-800 mb-2 inline-block">
              ← Назад
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">
              🎨 Управление баннерами
            </h1>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition"
          >
            {showForm ? 'Отмена' : '+ Добавить баннер'}
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        
        {/* ФОРМА СОЗДАНИЯ/РЕДАКТИРОВАНИЯ */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">
              {editingId ? 'Редактировать баннер' : 'Новый баннер'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Название */}
              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Название (опционально)
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Например: Летняя распродажа"
                />
              </div>

              {/* URL изображения */}
              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  URL изображения *
                </label>
                <input
                  type="text"
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="/images/banner1.jpg"
                  required
                />
              </div>

              {/* Ссылка */}
              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Ссылка (куда ведёт баннер)
                </label>
                <input
                  type="text"
                  value={formData.link_url}
                  onChange={(e) => setFormData({ ...formData, link_url: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="/catalog/sale"
                />
              </div>

              {/* Позиция */}
              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Позиция (порядок отображения)
                </label>
                <input
                  type="number"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: parseInt(e.target.value) })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                />
              </div>

              {/* Активность */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="w-4 h-4 text-blue-600"
                  id="is_active"
                />
                <label htmlFor="is_active" className="ml-2 text-gray-700">
                  Активен (отображается на сайте)
                </label>
              </div>

              {/* Кнопки */}
              <div className="flex gap-4">
                <button
                  type="submit"
                  className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition"
                >
                  {editingId ? 'Сохранить изменения' : 'Создать баннер'}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition"
                >
                  Отмена
                </button>
              </div>
            </form>
          </div>
        )}

        {/* СПИСОК БАННЕРОВ */}
        <div className="space-y-4">
          {banners.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-8 text-center text-gray-500">
              Баннеров пока нет. Создайте первый!
            </div>
          ) : (
            banners.map((banner) => (
              <div
                key={banner.id}
                className="bg-white rounded-lg shadow-md p-6 flex items-center justify-between"
              >
                {/* Информация о баннере */}
                <div className="flex items-center gap-4 flex-1">
                  {/* Превью изображения */}
                  <img
                    src={banner.image_url}
                    alt={banner.title}
                    className="w-32 h-20 object-cover rounded"
                  />
                  
                  <div>
                    <h3 className="font-semibold text-lg">
                      {banner.title || 'Без названия'}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Позиция: {banner.position}
                    </p>
                    <p className="text-sm text-gray-600">
                      Ссылка: {banner.link_url || 'нет'}
                    </p>
                    <span
                      className={`inline-block mt-1 px-2 py-1 text-xs rounded ${
                        banner.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {banner.is_active ? 'Активен' : 'Неактивен'}
                    </span>
                  </div>
                </div>

                {/* Кнопки действий */}
                <div className="flex gap-2">
                  <button
                    onClick={() => toggleActive(banner)}
                    className={`px-4 py-2 rounded transition ${
                      banner.is_active
                        ? 'bg-yellow-500 hover:bg-yellow-600 text-white'
                        : 'bg-green-500 hover:bg-green-600 text-white'
                    }`}
                  >
                    {banner.is_active ? '⏸ Скрыть' : '▶ Показать'}
                  </button>
                  
                  <button
                    onClick={() => handleEdit(banner)}
                    className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition"
                  >
                    ✏️ Изменить
                  </button>
                  
                  <button
                    onClick={() => handleDelete(banner.id)}
                    className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition"
                  >
                    🗑️ Удалить
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}