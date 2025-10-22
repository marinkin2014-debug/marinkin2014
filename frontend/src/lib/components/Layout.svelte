<!-- 
  Layout.svelte
  Единая структура для всех страниц сайта
  Включает: Header, Main Content, Footer
-->

<script>
    // ============================================
    // PROPS (Входящие данные от родителя)
    // ============================================
    
    // Список разделов для главного меню
    export let sections = [];
    
    // ============================================
    // РЕАКТИВНЫЕ ПЕРЕМЕННЫЕ
    // ============================================
    
    // Флаг для мобильного меню (открыто/закрыто)
    let mobileMenuOpen = false;
    
    // Функция переключения мобильного меню
    function toggleMobileMenu() {
      mobileMenuOpen = !mobileMenuOpen;
    }
  </script>
  
  <!-- ============================================ -->
  <!-- HTML РАЗМЕТКА -->
  <!-- ============================================ -->
  
  <div class="page-wrapper">
    
    <!-- ==================== HEADER ==================== -->
    <header class="header">
      <div class="container">
        
        <!-- Верхняя часть header -->
        <div class="header-top">
          
          <!-- Logo -->
          <div class="logo" itemscope itemtype="http://schema.org/Organization">
            <a href="/" itemprop="url">
              <img src="/logo.svg" alt="Logo" itemprop="logo" />
              <span itemprop="name" class="visually-hidden">Название компании</span>
            </a>
          </div>
          
          <!-- Top Center Menu (слот для контента) -->
          <nav class="top-center-menu" aria-label="Верхнее центральное меню">
            <slot name="top-center-menu">
              <!-- Если контент не передан, показываем дефолтное -->
              <a href="/about">О компании</a>
              <a href="/contacts">Контакты</a>
            </slot>
          </nav>
          
          <!-- Top Right Menu -->
          <nav class="top-right-menu" aria-label="Верхнее правое меню">
            <slot name="top-right-menu">
              <a href="/login">Войти</a>
              <a href="/cart">Корзина</a>
            </slot>
          </nav>
          
          <!-- Кнопка для мобильного меню -->
          <button 
            class="mobile-menu-toggle" 
            on:click={toggleMobileMenu}
            aria-label="Открыть меню"
          >
            ☰
          </button>
        </div>
        
        <!-- Главное меню -->
        <nav 
          class="main-menu" 
          class:mobile-open={mobileMenuOpen}
          itemscope 
          itemtype="http://schema.org/SiteNavigationElement"
        >
          {#each sections as section}
            <a 
              href="/{section.slug}" 
              itemprop="url"
              on:click={() => mobileMenuOpen = false}
            >
              <span itemprop="name">{section.title}</span>
            </a>
          {/each}
        </nav>
        
        <!-- Подменю (опционально) -->
        <nav class="sub-menu" aria-label="Подменю">
          <slot name="sub-menu" />
        </nav>
        
      </div>
    </header>
    
    <!-- ==================== MAIN CONTENT ==================== -->
    <main 
      class="main-content" 
      itemscope 
      itemtype="http://schema.org/WebPageElement"
    >
      <div class="container">
        
        <!-- Верхний контент (например, хлебные крошки) -->
        {#if $$slots['top-content']}
          <div class="top-content">
            <slot name="top-content" />
          </div>
        {/if}
        
        <!-- Основная обёртка с левой колонкой и контентом -->
        <div class="content-wrapper">
          
          <!-- Левая колонка (сайдбар) -->
          {#if $$slots['left-column']}
            <aside class="left-column" aria-label="Боковое меню">
              <slot name="left-column" />
            </aside>
          {/if}
          
          <!-- Основной контент -->
          <article class="main-column" itemprop="mainContentOfPage">
            <slot />
          </article>
          
        </div>
        
        <!-- Нижний контент -->
        {#if $$slots['bottom-content']}
          <div class="bottom-content">
            <slot name="bottom-content" />
          </div>
        {/if}
        
      </div>
    </main>
    
    <!-- ==================== FOOTER ==================== -->
    <footer class="footer" itemscope itemtype="http://schema.org/WPFooter">
      <div class="container">
        <slot name="footer">
          <!-- Дефолтный footer -->
          <div class="footer-content">
            <p>&copy; 2024 Название компании. Все права защищены.</p>
          </div>
        </slot>
      </div>
    </footer>
    
  </div>
  
  <!-- ============================================ -->
  <!-- СТИЛИ (CSS) -->
  <!-- ============================================ -->
  
  <style>
    /* ==================== ГЛОБАЛЬНЫЕ СТИЛИ ==================== */
    
    :global(*) {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    :global(body) {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 
                   Oxygen, Ubuntu, Cantarell, sans-serif;
      line-height: 1.6;
      color: #333;
    }
    
    :global(a) {
      text-decoration: none;
      color: inherit;
    }
    
    /* Скрытие элемента визуально, но доступно для скринридеров */
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      padding: 0;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      border: 0;
    }
    
    /* ==================== КОНТЕЙНЕР ==================== */
    
    .container {
      max-width: 1120px;        /* Ширина контейнера по ТЗ */
      margin: 0 auto;           /* Центрирование */
      padding: 0 20px;          /* Отступы по бокам */
    }
    
    /* ==================== PAGE WRAPPER ==================== */
    
    .page-wrapper {
      display: flex;
      flex-direction: column;
      min-height: 100vh;        /* Минимум на всю высоту экрана */
    }
    
    /* ==================== HEADER ==================== */
    
    .header {
      background: #ffffff;
      border-bottom: 1px solid #e0e0e0;
      position: sticky;         /* Закрепляем header */
      top: 0;
      z-index: 1000;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    
    .header-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 0;
      gap: 20px;
    }
    
    /* --- Logo --- */
    
    .logo img {
      height: 50px;
      width: auto;
    }
    
    .logo a {
      display: block;
    }
    
    /* --- Top Menus --- */
    
    .top-center-menu,
    .top-right-menu {
      display: flex;
      gap: 20px;
      align-items: center;
    }
    
    .top-center-menu :global(a),
    .top-right-menu :global(a) {
      font-size: 14px;
      color: #666;
      transition: color 0.3s;
    }
    
    .top-center-menu :global(a:hover),
    .top-right-menu :global(a:hover) {
      color: #0066cc;
    }
    
    /* --- Mobile Menu Toggle --- */
    
    .mobile-menu-toggle {
      display: none;            /* Скрыт на десктопе */
      background: none;
      border: none;
      font-size: 28px;
      cursor: pointer;
      padding: 5px 10px;
    }
    
    /* --- Main Menu --- */
    
    .main-menu {
      display: flex;
      gap: 30px;
      padding: 15px 0;
      border-top: 1px solid #e0e0e0;
    }
    
    .main-menu a {
      font-weight: 500;
      font-size: 16px;
      color: #333;
      transition: color 0.3s, transform 0.2s;
      position: relative;
    }
    
    /* Подчеркивание при наведении */
    .main-menu a::after {
      content: '';
      position: absolute;
      bottom: -5px;
      left: 0;
      width: 0;
      height: 2px;
      background: #0066cc;
      transition: width 0.3s;
    }
    
    .main-menu a:hover {
      color: #0066cc;
    }
    
    .main-menu a:hover::after {
      width: 100%;
    }
    
    /* --- Sub Menu --- */
    
    .sub-menu {
      padding: 10px 0;
      border-top: 1px solid #f0f0f0;
    }
    
    /* ==================== MAIN CONTENT ==================== */
    
    .main-content {
      flex: 1;                  /* Занимает всё доступное пространство */
      padding: 30px 0;
    }
    
    .top-content {
      margin-bottom: 20px;
    }
    
    .content-wrapper {
      display: flex;
      gap: 30px;
      margin: 30px 0;
    }
    
    /* --- Left Column (Sidebar) --- */
    
    .left-column {
      flex: 0 0 250px;          /* Фиксированная ширина 250px */
      background: #f9f9f9;
      padding: 20px;
      border-radius: 8px;
    }
    
    /* --- Main Column --- */
    
    .main-column {
      flex: 1;                  /* Занимает оставшееся место */
      background: #fff;
      padding: 30px;
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    
    .bottom-content {
      margin-top: 30px;
    }
    
    /* ==================== FOOTER ==================== */
    
    .footer {
      background: #333;
      color: #fff;
      padding: 40px 0;
      margin-top: 50px;
    }
    
    .footer-content {
      text-align: center;
    }
    
    /* ==================== АДАПТИВНОСТЬ ==================== */
    
    /* Планшеты (ширина меньше 1160px) */
    @media (max-width: 1160px) {
      .container {
        max-width: 100%;
        padding: 0 15px;
      }
    }
    
    /* Мобильные устройства (ширина меньше 768px) */
    @media (max-width: 768px) {
      
      /* Header */
      .header-top {
        flex-wrap: wrap;
      }
      
      .top-center-menu,
      .top-right-menu {
        display: none;          /* Скрываем на мобильных */
      }
      
      .mobile-menu-toggle {
        display: block;         /* Показываем кнопку меню */
      }
      
      /* Main Menu - превращаем в вертикальное выпадающее */
      .main-menu {
        display: none;
        flex-direction: column;
        gap: 0;
        padding: 0;
        background: #fff;
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
      }
      
      .main-menu.mobile-open {
        display: flex;
      }
      
      .main-menu a {
        padding: 15px 20px;
        border-bottom: 1px solid #e0e0e0;
      }
      
      /* Content */
      .content-wrapper {
        flex-direction: column;
      }
      
      .left-column {
        flex: 1;
        width: 100%;
      }
      
      .main-column {
        padding: 20px;
      }
    }
    
    /* Очень маленькие экраны (меньше 480px) */
    @media (max-width: 480px) {
      .logo img {
        height: 40px;
      }
      
      .main-column {
        padding: 15px;
      }
    }
  </style>