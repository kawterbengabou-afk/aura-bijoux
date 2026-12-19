export const auraTheme = {
  token: {
    colorPrimary: '#C6A75E',
    colorPrimaryHover: '#B4944A',
    colorPrimaryActive: '#9E803D',
    colorBgBase: '#FAF8F5',
    colorBgContainer: '#FFFFFF',
    colorBgLayout: '#FAF8F5',
    colorTextBase: '#1F1F1F',
    colorText: '#1F1F1F',
    colorTextSecondary: '#6B655B',
    colorBorder: '#E6DEC9',
    colorBorderSecondary: '#EFEAE0',
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    borderRadius: 4,
    controlHeight: 42,
    boxShadow: '0 8px 30px rgba(31, 31, 31, 0.05)',
  },
  components: {
    Button: {
      fontWeight: 500,
      letterSpacing: '0.06em',
      controlHeight: 44,
      controlHeightLG: 48,
      borderRadius: 2,
      primaryShadow: 'none',
    },
    Input: {
      controlHeight: 44,
      borderRadius: 2,
      activeBorderColor: '#C6A75E',
      hoverBorderColor: '#C6A75E',
    },
    Select: {
      controlHeight: 44,
      borderRadius: 2,
    },
    Card: {
      borderRadiusLG: 4,
    },
    Drawer: {
      colorBgElevated: '#FAF8F5',
    },
    Tabs: {
      inkBarColor: '#C6A75E',
      itemActiveColor: '#1F1F1F',
      itemSelectedColor: '#1F1F1F',
      itemHoverColor: '#C6A75E',
    },
    Table: {
      headerBg: '#F4F0E8',
      headerColor: '#1F1F1F',
      borderColor: '#EAE4D7',
      rowHoverBg: '#FAF8F5',
    },
  },
};
