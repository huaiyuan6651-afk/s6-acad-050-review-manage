import { ConfigProvider } from 'tdesign-react';
import zhCN from 'tdesign-react/es/locale/zh_CN';
import ReviewManagePage from './pages/ReviewManage';

export default function App() {
  return (
    <ConfigProvider globalConfig={zhCN}>
      <ReviewManagePage />
    </ConfigProvider>
  );
}
