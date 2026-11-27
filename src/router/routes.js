const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('pages/LoginPage.vue')
  },
  {
    path: '/p/:username',
    name: 'public-portfolio',
    component: () => import('pages/PublicPortfolioPage.vue')
  },
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: '/bookmarks' },
      {
        path: 'bookmarks',
        name: 'bookmarks',
        component: () => import('pages/BookmarksPage.vue')
      },
      {
        path: 'bookmarks/add',
        name: 'add-bookmark',
        component: () => import('pages/AddBookmarkPage.vue')
      },
      {
        path: 'bookmarks/edit/:id',
        name: 'edit-bookmark',
        component: () => import('pages/EditBookmarkPage.vue')
      }
    ]
  },
  {
    path: '/:catchAll(.*)*',
    redirect: '/bookmarks'
  }
]

export default routes
