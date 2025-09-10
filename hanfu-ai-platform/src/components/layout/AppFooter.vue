<template>
  <t-footer class="app-footer">
    <div class="footer-content">
      <!-- 页脚主要内容 -->
      <div class="footer-main">
        <!-- 品牌信息 -->
        <div class="brand-section">
          <div class="footer-logo">
            <div class="logo-icon">🎎</div>
            <span class="logo-text">汉韵云裳</span>
          </div>
          <p class="brand-desc">
            传承千年汉服文化，AI技术让传统焕发新生
          </p>
          <div class="social-links">
            <t-button theme="default" variant="text" size="small">
              <icon-wechat size="20" />
            </t-button>
            <t-button theme="default" variant="text" size="small">
              <icon-weibo size="20" />
            </t-button>
            <t-button theme="default" variant="text" size="small">
              <icon-bilibili size="20" />
            </t-button>
          </div>
        </div>

        <!-- 功能链接 -->
        <div class="links-section">
          <h4 class="section-title">功能服务</h4>
          <ul class="footer-links">
            <li><router-link to="/ai-dressing">AI试衣间</router-link></li>
            <li><router-link to="/ai-restore">AI焕活馆</router-link></li>
            <li><router-link to="/ai-poster">AI海报坊</router-link></li>
            <li><router-link to="/ai-design">AI汉服设计</router-link></li>
            <li><router-link to="/ai-history">AI历史顾问</router-link></li>
          </ul>
        </div>

        <!-- 社区链接 -->
        <div class="links-section">
          <h4 class="section-title">社区互动</h4>
          <ul class="footer-links">
            <li><router-link to="/community">作品展示</router-link></li>
            <li><router-link to="/community/rank">热门排行</router-link></li>
            <li><router-link to="/community/tutorial">教程指南</router-link></li>
            <li><router-link to="/community/events">活动专区</router-link></li>
          </ul>
        </div>

        <!-- 支持帮助 -->
        <div class="links-section">
          <h4 class="section-title">支持帮助</h4>
          <ul class="footer-links">
            <li><router-link to="/help">使用指南</router-link></li>
            <li><router-link to="/faq">常见问题</router-link></li>
            <li><router-link to="/contact">联系我们</router-link></li>
            <li><router-link to="/feedback">意见反馈</router-link></li>
          </ul>
        </div>
      </div>

      <!-- 页脚底部 -->
      <div class="footer-bottom">
        <div class="copyright">
          © 2024 汉韵云裳 Hanfu AI Platform. 保留所有权利。
        </div>
        <div class="legal-links">
          <router-link to="/privacy">隐私政策</router-link>
          <span class="divider">|</span>
          <router-link to="/terms">服务条款</router-link>
          <span class="divider">|</span>
          <router-link to="/disclaimer">免责声明</router-link>
        </div>
      </div>
    </div>
  </t-footer>
</template>

<script setup lang="ts">
import IconWechat from 'tdesign-icons-vue-next/LogoWechatStrokeFilledIcon'
import IconWeibo from 'tdesign-icons-vue-next/LogoWeiboFilledIcon'
import IconBilibili from 'tdesign-icons-vue-next/LogoBilibiliFilledIcon'
</script>

<style scoped>
.app-footer {
  background: linear-gradient(135deg, var(--hanfu-bg-secondary) 0%, var(--hanfu-bg-primary) 100%);
  border-top: 2px solid var(--hanfu-border-light);
  margin-top: 80px;
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px 20px;
}

.footer-main {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: 40px;
  margin-bottom: 40px;
}

.brand-section {
  .footer-logo {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 16px;
    
    .logo-icon {
      font-size: 24px;
    }
    
    .logo-text {
      font-size: 18px;
      font-weight: bold;
      color: var(--hanfu-text-primary);
      font-family: 'STXingkai', 'KaiTi', serif;
    }
  }
  
  .brand-desc {
    color: var(--hanfu-text-secondary);
    line-height: 1.6;
    margin-bottom: 20px;
  }
  
  .social-links {
    display: flex;
    gap: 12px;
  }
}

.links-section {
  .section-title {
    font-size: 16px;
    font-weight: bold;
    color: var(--hanfu-text-primary);
    margin-bottom: 16px;
    font-family: 'STXingkai', 'KaiTi', serif;
  }
  
  .footer-links {
    list-style: none;
    padding: 0;
    
    li {
      margin-bottom: 12px;
      
      a {
        color: var(--hanfu-text-secondary);
        text-decoration: none;
        transition: color 0.3s ease;
        
        &:hover {
          color: var(--hanfu-accent);
        }
      }
    }
  }
}

.footer-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 20px;
  border-top: 1px solid var(--hanfu-border-light);
  
  .copyright {
    color: var(--hanfu-text-tertiary);
    font-size: 14px;
  }
  
  .legal-links {
    display: flex;
    align-items: center;
    gap: 12px;
    
    .divider {
      color: var(--hanfu-border-light);
    }
    
    a {
      color: var(--hanfu-text-tertiary);
      text-decoration: none;
      font-size: 14px;
      
      &:hover {
        color: var(--hanfu-accent);
      }
    }
  }
}

@media (max-width: 768px) {
  .footer-main {
    grid-template-columns: 1fr;
    gap: 30px;
  }
  
  .footer-bottom {
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }
}
</style>