export default defineAppConfig({
  pages: [
    'pages/events/index',
    'pages/subscribe/index',
    'pages/collaboration/index',
    'pages/profile/index',
    'pages/event-detail/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#1E3A8A',
    navigationBarTitleText: '海外舆情预警',
    navigationBarTextStyle: 'white'
  },
  tabBar: {
    color: '#94A3B8',
    selectedColor: '#1E3A8A',
    backgroundColor: '#FFFFFF',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/events/index',
        text: '事件看板'
      },
      {
        pagePath: 'pages/subscribe/index',
        text: '预警订阅'
      },
      {
        pagePath: 'pages/collaboration/index',
        text: '协同中心'
      },
      {
        pagePath: 'pages/profile/index',
        text: '我的'
      }
    ]
  }
})
