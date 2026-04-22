/**
 * ThemeSwitcher - 基于系统偏好感知的皮肤切换插件
 * 功能：
 * - 系统偏好感知 (prefers-color-scheme)
 * - 变量化全局色彩管理
 * - 平滑主题切换过渡效果
 * - 全屏无缝背景覆盖
 * - 本地存储保存用户偏好
 */

class ThemeSwitcher {
  constructor(options = {}) {
    // 默认配置
    this.config = {
      storageKey: 'theme-preference',
      defaultTheme: 'system',
      classPrefix: 'theme-',
      onChange: null,
      ...options
    };
    
    // 当前主题
    this.currentTheme = this.config.defaultTheme;
    
    // 初始化
    this.init();
  }
  
  /**
   * 初始化主题切换器
   */
  init() {
    // 从本地存储恢复主题
    const savedTheme = localStorage.getItem(this.config.storageKey);
    if (savedTheme) {
      this.currentTheme = savedTheme;
    }
    
    // 应用初始主题
    this.applyTheme(this.currentTheme);
    
    // 监听系统主题变化 (仅当使用system主题时)
    this.setupSystemThemeListener();
    
    // 绑定DOM元素事件
    this.bindEvents();
  }
  
  /**
   * 获取当前系统偏好的主题
   * @returns {string} 'light' 或 'dark'
   */
  getSystemTheme() {
    const darkModeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    return darkModeMediaQuery.matches ? 'dark' : 'light';
  }
  
  /**
   * 获取实际应用的主题 (考虑system主题)
   * @returns {string} 'light' 或 'dark'
   */
  getEffectiveTheme() {
    if (this.currentTheme === 'system') {
      return this.getSystemTheme();
    }
    return this.currentTheme;
  }
  
  /**
   * 应用指定主题
   * @param {string} theme - 'light', 'dark', 'system'
   */
  applyTheme(theme) {
    const root = document.documentElement;
    const { classPrefix } = this.config;
    
    // 移除所有主题类
    root.classList.remove(
      `${classPrefix}light`,
      `${classPrefix}dark`,
      `${classPrefix}system`
    );
    
    // 添加新主题类
    root.classList.add(`${classPrefix}${theme}`);
    
    // 更新当前主题
    this.currentTheme = theme;
    
    // 保存到本地存储
    localStorage.setItem(this.config.storageKey, theme);
    
    // 设置data-theme属性以便CSS选择器使用
    root.setAttribute('data-theme', this.getEffectiveTheme());
    
    // 触发回调
    if (typeof this.config.onChange === 'function') {
      this.config.onChange({
        theme: this.currentTheme,
        effectiveTheme: this.getEffectiveTheme()
      });
    }
    
    // 触发自定义事件
    const event = new CustomEvent('theme-change', {
      detail: {
        theme: this.currentTheme,
        effectiveTheme: this.getEffectiveTheme()
      }
    });
    window.dispatchEvent(event);
  }
  
  /**
   * 切换主题 (循环切换: light -> dark -> system -> light)
   */
  toggleTheme() {
    const themes = ['light', 'dark', 'system'];
    const currentIndex = themes.indexOf(this.currentTheme);
    const nextIndex = (currentIndex + 1) % themes.length;
    this.setTheme(themes[nextIndex]);
  }
  
  /**
   * 设置主题
   * @param {string} theme - 'light', 'dark', 'system'
   */
  setTheme(theme) {
    const validThemes = ['light', 'dark', 'system'];
    if (!validThemes.includes(theme)) {
      console.warn(`Invalid theme: ${theme}. Valid themes: ${validThemes.join(', ')}`);
      return;
    }
    this.applyTheme(theme);
  }
  
  /**
   * 设置系统主题变化监听器
   */
  setupSystemThemeListener() {
    const darkModeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    // 监听系统主题变化
    const handleSystemThemeChange = (e) => {
      if (this.currentTheme === 'system') {
        // 当使用system主题时，重新应用以更新effective theme
        this.applyTheme('system');
      }
    };
    
    // 支持现代浏览器和旧版浏览器
    if (darkModeMediaQuery.addEventListener) {
      darkModeMediaQuery.addEventListener('change', handleSystemThemeChange);
    } else if (darkModeMediaQuery.addListener) {
      darkModeMediaQuery.addListener(handleSystemThemeChange);
    }
  }
  
  /**
   * 绑定DOM元素事件
   */
  bindEvents() {
    // 查找所有带有 data-theme-toggle 属性的元素
    document.querySelectorAll('[data-theme-toggle]').forEach(element => {
      element.addEventListener('click', () => this.toggleTheme());
    });
    
    // 查找所有带有 data-theme-set 属性的元素
    document.querySelectorAll('[data-theme-set]').forEach(element => {
      const theme = element.getAttribute('data-theme-set');
      element.addEventListener('click', () => this.setTheme(theme));
    });
  }
  
  /**
   * 获取当前主题
   * @returns {string} 当前主题 ('light', 'dark', 'system')
   */
  getTheme() {
    return this.currentTheme;
  }
  
  /**
   * 销毁实例 (清理事件监听器等)
   */
  destroy() {
    // 移除data-theme属性
    document.documentElement.removeAttribute('data-theme');
    
    // 移除主题类
    const { classPrefix } = this.config;
    document.documentElement.classList.remove(
      `${classPrefix}light`,
      `${classPrefix}dark`,
      `${classPrefix}system`
    );
  }
}

// 全局导出
if (typeof window !== 'undefined') {
  window.ThemeSwitcher = ThemeSwitcher;
  
  // 自动初始化 (当页面加载完成后)
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      window.themeSwitcher = new ThemeSwitcher();
    });
  } else {
    window.themeSwitcher = new ThemeSwitcher();
  }
}

// 支持ES模块
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ThemeSwitcher;
}
