import React, { useState, useEffect } from 'react';
import { TabBar, Toast } from 'antd-mobile';
import { HomeOutline, TableOutline, ReceiptOutline } from 'antd-mobile-icons';
import Warehouse3D from './components/Warehouse3D';
import StockTable from './components/StockTable';
import StockInOut from './components/StockInOut';
import './mock';
import axios from 'axios';
import './App.css';

const App = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [stockData, setStockData] = useState([]);
  const [loading, setLoading] = useState(true);

  // 加载库存数据
  const loadStockData = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/stock/list');
      if (response.data.code === 200) {
        setStockData(response.data.data);
      }
    } catch (error) {
      Toast.show({ content: '加载数据失败', type: 'fail' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStockData();
  }, []);

  // 渲染当前页面
  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <div className="warehouse-container">
            <div className="stats-card">
              <h1 style={{ margin: '0 0 8px 0' }}>3D仓库管理系统</h1>
              <p style={{ margin: 0, color: '#666' }}>实时监控仓库库存状态</p>
              <div className="stats-grid">
                <div className="stat-item" style={{ backgroundColor: '#e6f7ff', color: '#1890ff' }}>
                  <div className="label">总商品数</div>
                  <div className="value">{stockData.length}</div>
                </div>
                <div className="stat-item" style={{ backgroundColor: '#fffbe6', color: '#faad14' }}>
                  <div className="label">正常库存</div>
                  <div className="value">
                    {stockData.filter(item => item.status === '正常').length}
                  </div>
                </div>
                <div className="stat-item" style={{ backgroundColor: '#fff2f0', color: '#f5222d' }}>
                  <div className="label">预警商品</div>
                  <div className="value">
                    {stockData.filter(item => item.status === '预警').length}
                  </div>
                </div>
                <div className="stat-item" style={{ backgroundColor: '#f6ffed', color: '#52c41a' }}>
                  <div className="label">缺货商品</div>
                  <div className="value">
                    {stockData.filter(item => item.status === '缺货').length}
                  </div>
                </div>
              </div>
            </div>
            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 'calc(100% - 120px)' }}>
                加载中...
              </div>
            ) : (
              <Warehouse3D stockData={stockData} />
            )}
          </div>
        );
      case 'table':
        return <StockTable />;
      case 'inout':
        return <StockInOut />;
      default:
        return null;
    }
  };

  return (
    <div className='App'>
      {renderContent()}
      <TabBar activeKey={activeTab} onChange={setActiveTab}>
        <TabBar.Item
          key='home'
          title='首页'
          icon={<HomeOutline />}
        />
        <TabBar.Item
          key='table'
          title='库存表'
          icon={<TableOutline />}
        />
        <TabBar.Item
          key='inout'
          title='出入库'
          icon={<ReceiptOutline />}
        />
      </TabBar>
    </div>
  );
};

export default App;
