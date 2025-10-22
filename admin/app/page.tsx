import Link from 'next/link';

export default function AdminHome() {
  return (
    <div className="page">
      {/* Header */}
      <header className="header">
        <div className="container">
          <h1>🎛️ Админ-панель</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="main">
        <div className="container">
          
          {/* Карточки навигации */}
          <div className="grid grid-cols-3">
            
            {/* Баннеры */}
            <Link href="/banners">
              <div className="card">
                <div className="card-header">
                  <div className="card-icon">🎨</div>
                  <div>
                    <h3 className="card-title">Баннеры</h3>
                    <p className="card-subtitle">Главная страница</p>
                  </div>
                </div>
                <p className="card-description">
                  Управление баннерами, которые отображаются на главной странице сайта
                </p>
              </div>
            </Link>

            {/* Разделы */}
            <Link href="/sections">
              <div className="card">
                <div className="card-header">
                  <div className="card-icon">📂</div>
                  <div>
                    <h3 className="card-title">Разделы</h3>
                    <p className="card-subtitle">Структура сайта</p>
                  </div>
                </div>
                <p className="card-description">
                  Управление основными разделами меню и их URL-адресами
                </p>
              </div>
            </Link>

            {/* Подразделы */}
            <Link href="/subsections">
              <div className="card">
                <div className="card-header">
                  <div className="card-icon">📄</div>
                  <div>
                    <h3 className="card-title">Подразделы</h3>
                    <p className="card-subtitle">Вложенные страницы</p>
                  </div>
                </div>
                <p className="card-description">
                  Управление подразделами с привязкой к основным разделам
                </p>
              </div>
            </Link>

          </div>

        </div>
      </main>
    </div>
  );
}