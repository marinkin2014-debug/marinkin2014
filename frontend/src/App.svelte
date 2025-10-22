<script>
    import { onMount } from 'svelte';
    import Layout from './lib/components/Layout.svelte';
    
    let sections = [];
    let banners = [];
    let currentPage = 'home';
    let loading = true;
    let error = null;
    
    const API_URL = 'http://localhost:3001';
    
    onMount(async () => {
      try {
        const [sectionsRes, bannersRes] = await Promise.all([
          fetch(`${API_URL}/api/sections`),
          fetch(`${API_URL}/api/banners`)
        ]);
        
        if (!sectionsRes.ok || !bannersRes.ok) {
          throw new Error('Ошибка загрузки данных');
        }
        
        sections = await sectionsRes.json();
        banners = await bannersRes.json();
        loading = false;
        
      } catch (err) {
        console.error('❌ Ошибка:', err);
        error = err.message;
        loading = false;
      }
    });
    
    function updatePage() {
      const path = window.location.pathname;
      currentPage = path === '/' ? 'home' : path.slice(1);
    }
    
    onMount(updatePage);
    onMount(() => {
      window.addEventListener('popstate', updatePage);
      return () => window.removeEventListener('popstate', updatePage);
    });
  </script>
  
  {#if loading}
    <div class="loading-screen">
      <div class="spinner"></div>
      <p>Загрузка...</p>
    </div>
  {:else if error}
    <div class="error-screen">
      <h1>😞 Ошибка</h1>
      <p>{error}</p>
      <button on:click={() => window.location.reload()}>
        Попробовать снова
      </button>
    </div>
  {:else}
    <Layout {sections}>
      <h1>Главная страница работает!</h1>
      <p>Разделов загружено: {sections.length}</p>
      <p>Баннеров загружено: {banners.length}</p>
    </Layout>
  {/if}
  
  <style>
    .loading-screen, .error-screen {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
    }
    
    .spinner {
      width: 50px;
      height: 50px;
      border: 4px solid #f3f3f3;
      border-top: 4px solid #0066cc;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }
    
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  </style>