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
    path: '/store',
    component: Layout,
    redirect: '/store/info',
    meta: { title: '店铺管理', icon: 'Shop' },
    children: [
      {
        path: 'info',
        name: 'StoreInfo',
        component: () => import('@/views/store/info/index.vue'),
        meta: { title: '信息配置', icon: 'InfoFilled' }
      },
      {
        path: 'qualification',
        name: 'StoreQualification',
        component: () => import('@/views/store/qualification/index.vue'),
        meta: { title: '资质管理', icon: 'Certificate' }
      },
      {
        path: 'status',
        name: 'StoreStatus',
        component: () => import('@/views/store/status/index.vue'),
        meta: { title: '店铺状态', icon: 'Switch' }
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
        meta: { title: '商品列表' }
      },
      {
        path: 'publish',
        name: 'ProductPublish',
        component: () => import('@/views/product/publish/index.vue'),
        meta: { title: '发布商品' }
      },
      {
        path: 'edit/:id',
        name: 'ProductEdit',
        component: () => import('@/views/product/publish/index.vue'),
        meta: { title: '编辑商品', hidden: true }
      },
      {
        path: 'category',
        name: 'ProductCategory',
        component: () => import('@/views/product/category/index.vue'),
        meta: { title: '商品类目' }
      }
    ]
  },
  {
    path: '/review',
    component: Layout,
    redirect: '/review/list',
    meta: { title: '评价管理', icon: 'ChatDotRound' },
    children: [
      {
        path: 'list',
        name: 'ReviewList',
        component: () => import('@/views/review/list/index.vue'),
        meta: { title: '评价列表' }
      }
    ]
  },
  {
    path: '/order',
    component: Layout,
    redirect: '/order/list',
    meta: { title: '订单管理', icon: 'Document' },
    children: [
      {
    path: 'list',
    name: 'OrderList',
    component: () => import('@/views/order/list/index.vue'),
    meta: { title: '订单列表' }
  },
  {
    path: 'verify',
    name: 'OrderVerify',
    component: () => import('@/views/order/verify/index.vue'),
    meta: { title: '订单核销' }
  },
  {
    path: 'booking',
    name: 'BookingList',
    component: () => import('@/views/order/booking/index.vue'),
    meta: { title: '预约管理' }
  },
  {
    path: 'booking/:id',
    name: 'BookingDetail',
    component: () => import('@/views/order/booking/detail.vue'),
    meta: { title: '预约详情', hidden: true }
  },
      {
        path: 'export',
        name: 'OrderExport',
        component: () => import('@/views/order/export/index.vue'),
        meta: { title: '导出与打印' }
      }
    ]
  },
  {
    path: '/marketing',
    component: Layout,
    redirect: '/marketing/group-buying/list',
    meta: { title: '营销管理', icon: 'Present' },
    children: [
      {
        path: 'group-buying/create',
        name: 'GroupBuyingCreate',
        component: () => import('@/views/marketing/group-buying/create.vue'),
        meta: { title: '拼团创建' }
      },
      {
        path: 'group-buying/list',
        name: 'GroupBuyingList',
        component: () => import('@/views/marketing/group-buying/list.vue'),
        meta: { title: '拼团列表' }
      },
      {
        path: 'group-buying/order',
        name: 'GroupBuyingOrder',
        component: () => import('@/views/marketing/group-buying/order.vue'),
        meta: { title: '拼团订单' }
      },
      {
        path: 'flash-sale/create',
        name: 'FlashSaleCreate',
        component: () => import('@/views/marketing/flash-sale/create.vue'),
        meta: { title: '秒杀创建' }
      },
      {
        path: 'flash-sale/list',
        name: 'FlashSaleList',
        component: () => import('@/views/marketing/flash-sale/list.vue'),
        meta: { title: '秒杀管理' }
      },
      {
        path: 'coupon/create',
        name: 'CouponCreate',
        component: () => import('@/views/marketing/coupon/create.vue'),
        meta: { title: '优惠券创建' }
      },
      {
        path: 'coupon/distribute',
        name: 'CouponDistribute',
        component: () => import('@/views/marketing/coupon/distribute.vue'),
        meta: { title: '优惠券发放' }
      },
      {
        path: 'tools',
        name: 'MarketingTools',
        component: () => import('@/views/marketing/tools/index.vue'),
        meta: { title: '其他营销工具' }
      }
    ]
  },
  {
    path: '/promotion',
    component: Layout,
    redirect: '/promotion/product',
    meta: { title: '推广管理', icon: 'TrendCharts' },
    children: [
      {
        path: 'product',
        name: 'PromotionProduct',
        component: () => import('@/views/promotion/product/index.vue'),
        meta: { title: '推广商品' }
      },
      {
        path: 'order',
        name: 'PromotionOrder',
        component: () => import('@/views/promotion/order/index.vue'),
        meta: { title: '推广订单' }
      },
      {
        path: 'commission',
        name: 'CommissionRecord',
        component: () => import('@/views/promotion/commission/index.vue'),
        meta: { title: '佣金记录' }
      }
    ]
  },
  {
    path: '/after-sale',
    component: Layout,
    redirect: '/after-sale/list',
    meta: { title: '售后管理', icon: 'Service' },
    children: [
      {
        path: 'list',
        name: 'AfterSaleList',
        component: () => import('@/views/after-sale/list/index.vue'),
        meta: { title: '售后申请处理' }
      },
      {
        path: 'record',
        name: 'AfterSaleRecord',
        component: () => import('@/views/after-sale/record/index.vue'),
        meta: { title: '售后记录与统计' }
      },
      {
        path: 'settings',
        name: 'AfterSaleSettings',
        component: () => import('@/views/after-sale/settings/index.vue'),
        meta: { title: '售后设置' }
      }
    ]
  },
  {
    path: '/finance',
    component: Layout,
    redirect: '/finance/overview',
    meta: { title: '财务中心', icon: 'Money' },
    children: [
      {
        path: 'overview',
        name: 'FinanceOverview',
        component: () => import('@/views/finance/overview/index.vue'),
        meta: { title: '资金概况' }
      },
      {
        path: 'income',
        name: 'FinanceIncome',
        component: () => import('@/views/finance/income/index.vue'),
        meta: { title: '收入明细' }
      },
      {
        path: 'withdraw',
        name: 'FinanceWithdraw',
        component: () => import('@/views/finance/withdraw/index.vue'),
        meta: { title: '提现明细' }
      },
      {
        path: 'report',
        name: 'FinanceReport',
        component: () => import('@/views/finance/report/index.vue'),
        meta: { title: '财务报表' }
      }
    ]
  },
  {
    path: '/decoration',
    component: Layout,
    redirect: '/decoration/home-template',
    meta: { title: '店铺装修', icon: 'Shop' },
    children: [
      {
        path: 'home-template',
        name: 'HomeTemplate',
        component: () => import('@/views/decoration/home-template/index.vue'),
        meta: { title: '首页模板' }
      },
      {
        path: 'banner',
        name: 'BannerConfig',
        component: () => import('@/views/decoration/banner/index.vue'),
        meta: { title: '轮播图配置' }
      },
      {
        path: 'nav-bar',
        name: 'NavBarConfig',
        component: () => import('@/views/decoration/nav-bar/index.vue'),
        meta: { title: '导航栏配置' }
      },
      {
        path: 'product-recommend',
        name: 'ProductRecommend',
        component: () => import('@/views/decoration/product-recommend/index.vue'),
        meta: { title: '商品推荐' }
      },
      {
        path: 'custom-category',
        name: 'CustomCategory',
        component: () => import('@/views/decoration/custom-category/index.vue'),
        meta: { title: '自定义分类' }
      },
      {
        path: 'category-bind/:id',
        name: 'CategoryBind',
        component: () => import('@/views/decoration/custom-category/bind.vue'),
        meta: { title: '分类关联', hidden: true }
      }
    ]
  },
  {
    path: '/permission',
    component: Layout,
    redirect: '/permission/sub-account',
    meta: { title: '权限管理', icon: 'Lock' },
    children: [
      {
        path: 'sub-account',
        name: 'SubAccount',
        component: () => import('@/views/permission/sub-account/index.vue'),
        meta: { title: '子账号管理' }
      },
      {
        path: 'operation-log',
        name: 'OperationLog',
        component: () => import('@/views/permission/operation-log/index.vue'),
        meta: { title: '操作日志' }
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
  const token = localStorage.getItem('merchant_token')
  if (to.path !== '/login' && !token) {
    next('/login')
  } else {
    next()
  }
})

export default router
