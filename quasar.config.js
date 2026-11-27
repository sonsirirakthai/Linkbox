const { configure } = require('quasar/wrappers')

module.exports = configure(function () {
  return {
    boot: [
      'pinia','axios'
    ],
    css: [
      'app.css'
    ],
    extras: [
      'roboto-font',
      'material-icons'
    ],
    build: {
      target: {
        browser: ['es2019', 'edge88', 'firefox78', 'chrome87', 'safari13.1'],
        node: 'node18'
      },
      vueRouterMode: 'history'
    },
    devServer: {
      open: true
    },
    framework: {
      config: {},
      plugins: [
        'Notify',
        'Dialog',
        'LocalStorage',
        'Dark'
      ]
    }
  }
})
