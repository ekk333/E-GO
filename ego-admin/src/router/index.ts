import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import Layout from '@/layout/index.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录', hidden: true }
  },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '首页', icon: 'HomeFilled' }
      }
    ]
  },
  {
    path: '/merchant',
    component: Layout,
    redirect: '/merchant/apply',
    meta: { title: '商户管理', icon: 'OfficeBuilding' },
    children: [
      {
        path: 'apply',
        name: 'MerchantApply',
        component: () => import('@/views/merchant/apply/index.vue'),
        meta: { title: '入驻申请', icon: 'DocumentAdd' }
      },
      {
        path: 'add',
        name: 'MerchantAdd',
        component: () => import('@/views/merchant/add/index.vue'),
        meta: {
          title: '添加商户',
          icon: 'Plus'
        }
      },
      {
        path: 'account',
        name: 'MerchantAccount',
        component: () => import('@/views/merchant/account/index.vue'),
        meta: {
          title: '账户管理',
          icon: 'User'
        }
      },
      {
        path: 'config',
        name: 'MerchantConfig',
        component: () => import('@/views/merchant/config/index.vue'),
        meta: {
          title: '入驻配置',
          icon: 'Setting'
        }
      },
      {
        path: 'info',
        name: 'MerchantInfo',
        component: () => import('@/views/merchant/info/index.vue'),
        meta: { title: '商家信息', icon: 'Shop' }
      },
      {
        path: 'package',
        name: 'MerchantPackage',
        component: () => import('@/views/merchant/package/index.vue'),
        meta: { title: '套餐管理', icon: 'Menu' }
      },
      {
        path: 'data',
        name: 'MerchantData',
        component: () => import('@/views/merchant/data/index.vue'),
        meta: { title: '数据管理', icon: 'DataLine' }
      }
    ]
  },
  {
    path: '/product',
    component: Layout,
    redirect: '/product/list',
    meta: { title: '商品管理', icon: 'Goods' },
    children: [
      {
        path: 'list',
        name: 'ProductList',
        component: () => import('@/views/product/list/index.vue'),
        meta: { title: '商品列表', icon: 'List' }
      },
      {
        path: 'category',
        name: 'ProductCategory',
        component: () => import('@/views/product/category/index.vue'),
        meta: { title: '商品分类', icon: 'Files' }
      },
      {
        path: 'specs',
        name: 'ProductSpecs',
        component: () => import('@/views/product/specs/index.vue'),
        meta: { title: '规格管理', icon: 'DataAnalysis' }
      },
      {
        path: 'audit',
        name: 'ProductAudit',
        component: () => import('@/views/product/audit/index.vue'),
        meta: { title: '商品审核', icon: 'DocumentChecked' }
      },
      {
        path: 'control',
        component: () => import('@/views/product/control/index.vue'),
        meta: { title: '商品管控', icon: 'Lock' },
        children: [
          {
            path: 'contraband',
            name: 'ProductControlContraband',
            component: () => import('@/views/product/control/contraband/index.vue'),
            meta: { title: '违禁品清单', icon: 'Warning' }
          },
          {
            path: 'violation',
            name: 'ProductControlViolation',
            component: () => import('@/views/product/control/violation/index.vue'),
            meta: { title: '违规商品', icon: 'Delete' }
          },
          {
            path: 'merchant',
            name: 'ProductControlMerchant',
            component: () => import('@/views/product/control/merchant/index.vue'),
            meta: { title: '违规商家', icon: 'User' }
          }
        ]
      }
    ]
  },
  {
    path: '/order',
    component: Layout,
    redirect: '/order/index',
    meta: { title: '订单管理', icon: 'Document' },
    children: [
      {
        path: 'index',
        name: 'OrderIndex',
        component: () => import('@/views/order/index.vue'),
        meta: { title: '全平台订单', icon: 'Document' }
      },
      {
        path: 'transaction',
        name: 'OrderTransaction',
        component: () => import('@/views/order/transaction/index.vue'),
        meta: { title: '交易流水', icon: 'DataLine' }
      },
      {
        path: 'aftersales',
        name: 'OrderAftersales',
        component: () => import('@/views/order/aftersales/index.vue'),
        meta: { title: '售后仲裁', icon: 'Warning' }
      }
    ]
  },
  {
    path: '/user',
    component: Layout,
    redirect: '/user/list',
    meta: { title: '用户管理', icon: 'User' },
    children: [
      {
        path: 'list',
        name: 'UserList',
        component: () => import('@/views/promoter/user/list/index.vue'),
        meta: { title: '用户列表', icon: 'List' }
      },
      {
        path: 'behavior',
        name: 'UserBehavior',
        component: () => import('@/views/promoter/user/behavior/index.vue'),
        meta: { title: '用户行为监控', icon: 'VideoPlay' }
      },
      {
        path: 'promoter-overview',
        name: 'PromoterOverview',
        component: () => import('@/views/promoter/overview/index.vue'),
        meta: { title: '团长总览', icon: 'UserFilled' }
      },
      {
        path: 'promoter-access',
        name: 'PromoterAccess',
        component: () => import('@/views/promoter/access/index.vue'),
        meta: { title: '团长准入配置', icon: 'Setting' }
      },
      {
        path: 'promoter-commission',
        name: 'PromoterCommission',
        component: () => import('@/views/promoter/commission/index.vue'),
        meta: { title: '推广佣金规则', icon: 'Coin' }
      },
      {
        path: 'promoter-violation',
        name: 'PromoterViolation',
        component: () => import('@/views/promoter/violation/index.vue'),
        meta: { title: '团长违规处理', icon: 'Warning' }
      },
      {
        path: 'promoter-stat',
        name: 'PromoterStat',
        component: () => import('@/views/promoter/stat/index.vue'),
        meta: { title: '推广数据统计', icon: 'DataLine' }
      }
    ]
  },
  {
    path: '/finance',
    component: Layout,
    redirect: '/finance/revenue',
    meta: { title: '财务管理', icon: 'Wallet' },
    children: [
      {
        path: 'revenue',
        name: 'FinanceRevenue',
        component: () => import('@/views/finance/revenue/index.vue'),
        meta: { title: '营收报表', icon: 'TrendCharts' }
      },
      {
        path: 'settlement',
        name: 'FinanceSettlement',
        component: () => import('@/views/finance/settlement/index.vue'),
        meta: { title: '商家结算报表', icon: 'DocumentCopy' }
      },
      {
        path: 'withdrawal',
        name: 'FinanceWithdrawal',
        component: () => import('@/views/finance/withdrawal/index.vue'),
        meta: { title: '提现管理', icon: 'Money' }
      },
      {
        path: 'promoter-commission',
        name: 'FinancePromoterCommission',
        component: () => import('@/views/finance/promoter-commission/index.vue'),
        meta: { title: '团长佣金报表', icon: 'Coin' }
      },
      {
        path: 'reconciliation',
        name: 'FinanceReconciliation',
        component: () => import('@/views/finance/reconciliation/index.vue'),
        meta: { title: '对账管理', icon: 'DataLine' }
      },
      {
        path: 'invoice',
        name: 'FinanceInvoice',
        component: () => import('@/views/finance/invoice/index.vue'),
        meta: { title: '发票管理', icon: 'Document' }
      }
    ]
  },
  {
    path: '/config',
    component: Layout,
    redirect: '/config/info',
    meta: { title: '配置中心', icon: 'Setting' },
    children: [
      {
        path: 'info',
        name: 'ConfigInfo',
        component: () => import('@/views/config/info/index.vue'),
        meta: { title: '信息配置', icon: 'InfoFilled' }
      },
      {
        path: 'rules',
        name: 'ConfigRules',
        component: () => import('@/views/config/rules/index.vue'),
        meta: { title: '规则配置', icon: 'Document' }
      },
      {
        path: 'region',
        name: 'ConfigRegion',
        component: () => import('@/views/config/region/index.vue'),
        meta: { title: '地区管理', icon: 'Position' }
      }
    ]
  },
  {
    path: '/payment',
    component: Layout,
    redirect: '/payment/channel',
    meta: { title: '支付分账', icon: 'Wallet' },
    children: [
      {
        path: 'channel',
        name: 'PaymentChannel',
        component: () => import('@/views/payment/channel/index.vue'),
        meta: { title: '支付渠道接入', icon: 'Money' }
      },
      {
        path: 'commission',
        name: 'PaymentCommission',
        component: () => import('@/views/payment/commission/index.vue'),
        meta: { title: '分账规则配置', icon: 'Coin' }
      },
      {
        path: 'withdrawal',
        name: 'PaymentWithdrawal',
        component: () => import('@/views/payment/withdrawal/index.vue'),
        meta: { title: '提现配置', icon: 'BankCard' }
      },
      {
        path: 'risk',
        name: 'PaymentRisk',
        component: () => import('@/views/payment/risk/index.vue'),
        meta: { title: '资金风控', icon: 'Lock' }
      }
    ]
  },
  {
    path: '/notification',
    component: Layout,
    redirect: '/notification/sms',
    meta: { title: '消息通知', icon: 'Message' },
    children: [
      {
        path: 'sms',
        name: 'NotificationSms',
        component: () => import('@/views/notification/sms/index.vue'),
        meta: { title: '短信模板配置', icon: 'Phone' }
      },
      {
        path: 'wechat',
        name: 'NotificationWechat',
        component: () => import('@/views/notification/wechat/index.vue'),
        meta: { title: '小程序订阅消息', icon: 'ChatLineRound' }
      },
      {
        path: 'site',
        name: 'NotificationSite',
        component: () => import('@/views/notification/site/index.vue'),
        meta: { title: '站内消息', icon: 'Bell' }
      }
    ]
  },
  {
    path: '/data',
    component: Layout,
    redirect: '/data/core',
    meta: { title: '数据中心', icon: 'DataLine' },
    children: [
      {
        path: 'core',
        name: 'DataCore',
        component: () => import('@/views/data/core/index.vue'),
        meta: { title: '核心数据', icon: 'DataBoard' }
      },
      {
        path: 'trend',
        name: 'DataTrend',
        component: () => import('@/views/data/trend/index.vue'),
        meta: { title: '趋势分析', icon: 'TrendCharts' }
      },
      {
        path: 'operation',
        component: () => import('@/views/operation/index.vue'),
        meta: { title: '运营分析', icon: 'DataAnalysis' },
        children: [
          {
            path: 'merchant',
            component: () => import('@/views/operation/merchant/index.vue'),
            meta: { title: '商家经营分析', icon: 'Shop' },
            children: [
              {
                path: 'ranking',
                name: 'OperationMerchantRanking',
                component: () => import('@/views/operation/merchant/ranking/index.vue'),
                meta: { title: '商家排名', icon: 'Ranking' }
              },
              {
                path: 'region',
                name: 'OperationMerchantRegion',
                component: () => import('@/views/operation/merchant/region/index.vue'),
                meta: { title: '区域分析', icon: 'Position' }
              }
            ]
          },
          {
            path: 'product',
            component: () => import('@/views/operation/product/index.vue'),
            meta: { title: '商品销售分析', icon: 'Goods' },
            children: [
              {
                path: 'ranking',
                name: 'OperationProductRanking',
                component: () => import('@/views/operation/product/ranking/index.vue'),
                meta: { title: '商品销量排名', icon: 'Ranking' }
              },
              {
                path: 'category',
                name: 'OperationProductCategory',
                component: () => import('@/views/operation/product/category/index.vue'),
                meta: { title: '类目销售占比', icon: 'PieChart' }
              }
            ]
          },
          {
            path: 'promoter',
            component: () => import('@/views/operation/promoter/index.vue'),
            meta: { title: '全民团长数据分析', icon: 'UserFilled' },
            children: [
              {
                path: 'ranking',
                name: 'OperationPromoterRanking',
                component: () => import('@/views/operation/promoter/ranking/index.vue'),
                meta: { title: '团长业绩排名', icon: 'Ranking' }
              },
              {
                path: 'conversion',
                name: 'OperationPromoterConversion',
                component: () => import('@/views/operation/promoter/conversion/index.vue'),
                meta: { title: '推广转化分析', icon: 'LineChart' }
              },
              {
                path: 'custom',
                name: 'OperationPromoterCustom',
                component: () => import('@/views/operation/promoter/custom/index.vue'),
                meta: { title: '自定义报表', icon: 'Document' }
              }
            ]
          }
        ]
      }
    ]
  },
  {
    path: '/permission',
    component: Layout,
    redirect: '/permission/account',
    meta: { title: '系统权限', icon: 'Lock' },
    children: [
      {
        path: 'account',
        name: 'SystemAccount',
        component: () => import('@/views/system/permission/account/index.vue'),
        meta: { title: '账号管理', icon: 'User' }
      },
      {
        path: 'role-permission',
        name: 'SystemRolePermission',
        component: () => import('@/views/system/permission/role-permission/index.vue'),
        meta: { title: '角色权限配置', icon: 'UserFilled' }
      },
      {
        path: 'operation-log',
        name: 'SystemOperationLog',
        component: () => import('@/views/system/permission/operation-log/index.vue'),
        meta: { title: '操作日志', icon: 'Timer' }
      },
      {
        path: 'monitor',
        name: 'SystemMonitor',
        component: () => import('@/views/system/operation/monitor/index.vue'),
        meta: { title: '系统监控', icon: 'VideoPlay' }
      },
      {
        path: 'version',
        name: 'SystemVersion',
        component: () => import('@/views/system/operation/version/index.vue'),
        meta: { title: '版本管理', icon: 'Upgrade' }
      },
      {
        path: 'log',
        name: 'SystemLog',
        component: () => import('@/views/system/operation/log/index.vue'),
        meta: { title: '日志管理', icon: 'Timer' }
      },
      {
        path: 'backup',
        name: 'SystemBackup',
        component: () => import('@/views/system/operation/backup/index.vue'),
        meta: { title: '系统备份', icon: 'DocumentCopy' }
      }
    ]
  },
  {
    path: '/system-config',
    component: Layout,
    redirect: '/system-config/upload',
    meta: { title: '系统配置', icon: 'Tools' },
    children: [
      {
        path: 'upload',
        name: 'SystemConfigUpload',
        component: () => import('@/views/system-config/upload/index.vue'),
        meta: { title: '上传配置', icon: 'Upload' }
      },
      {
        path: 'cache',
        name: 'SystemConfigCache',
        component: () => import('@/views/system-config/cache/index.vue'),
        meta: { title: '缓存配置', icon: 'Coin' }
      },
      {
        path: 'rate-limit',
        name: 'SystemConfigRateLimit',
        component: () => import('@/views/system-config/rate-limit/index.vue'),
        meta: { title: '接口限流配置', icon: 'Timer' }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/error/404.vue'),
    meta: { title: '404', hidden: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  if (to.path !== '/login' && !token) {
    next('/login')
  } else {
    next()
  }
})

export default router
