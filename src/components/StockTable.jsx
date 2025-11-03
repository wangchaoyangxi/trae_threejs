import React, { useState, useEffect } from 'react';
import { List, SearchBar, Button, Toast } from 'antd-mobile';
import { DeleteOutline } from 'antd-mobile-icons';
import axios from 'axios';

const StockTable = () => {
  const [stockData, setStockData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchValue, setSearchValue] = useState('');
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // 加载库存数据
  const loadStockData = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/stock/list');
      if (response.data.code === 200) {
        setStockData(response.data.data);
        setFilteredData(response.data.data);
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

  // 搜索过滤
  useEffect(() => {
    if (!searchValue) {
      setFilteredData(stockData);
      setCurrentPage(1);
      return;
    }
    const filtered = stockData.filter(item =>
      item.name.includes(searchValue) ||
      item.category.includes(searchValue) ||
      item.location.includes(searchValue) ||
      item.supplier.includes(searchValue)
    );
    setFilteredData(filtered);
    setCurrentPage(1);
  }, [searchValue, stockData]);

  // 分页数据
  const currentPageData = filteredData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // 处理出库
  const handleOutStock = async (item) => {
    try {
      const quantity = prompt('请输入出库数量：', '1');
      if (!quantity || isNaN(quantity) || parseInt(quantity) <= 0) {
        Toast.show({ content: '请输入有效的出库数量', type: 'warning' });
        return;
      }
      const response = await axios.post('/api/stock/out', {
        id: item.id,
        quantity: parseInt(quantity)
      });
      if (response.data.code === 200) {
        Toast.show({ content: '出库成功', type: 'success' });
        loadStockData();
      }
    } catch (error) {
      Toast.show({ content: '出库失败', type: 'fail' });
    }
  };

  // 处理入库
  const handleInStock = async () => {
    try {
      const name = prompt('请输入商品名称：');
      const category = prompt('请输入商品类别：');
      const quantity = prompt('请输入入库数量：');
      const unit = prompt('请输入单位：');
      const price = prompt('请输入单价：');
      const location = prompt('请输入存储位置：');
      const supplier = prompt('请输入供应商：');

      if (!name || !category || !quantity || !unit || !price || !location || !supplier) {
        Toast.show({ content: '请填写完整信息', type: 'warning' });
        return;
      }

      const response = await axios.post('/api/stock/in', {
        name,
        category,
        quantity: parseInt(quantity),
        unit,
        price: parseFloat(price),
        location,
        supplier
      });
      if (response.data.code === 200) {
        Toast.show({ content: '入库成功', type: 'success' });
        loadStockData();
      }
    } catch (error) {
      Toast.show({ content: '入库失败', type: 'fail' });
    }
  };

  // 表头配置
  const headers = [
    { label: 'ID', width: '8%' },
    { label: '商品名称', width: '15%' },
    { label: '类别', width: '10%' },
    { label: '数量', width: '10%' },
    { label: '单位', width: '8%' },
    { label: '单价', width: '10%' },
    { label: '存储位置', width: '15%' },
    { label: '供应商', width: '15%' },
    { label: '入库日期', width: '12%' },
    { label: '状态', width: '10%' },
    { label: '操作', width: '12%' },
  ];

  return (
    <div className="table-container">
      <div className="table-toolbar">
        <h2 style={{ margin: 0 }}>库存管理</h2>
        <Button type='primary' onClick={handleInStock}>+
          入库
        </Button>
      </div>
      <SearchBar
        placeholder='搜索商品名称、类别、位置或供应商'
        value={searchValue}
        onChange={setSearchValue}
        style={{ marginBottom: '16px', width: '100%' }}
      />
      {loading ? (
        <div style={{ textAlign: 'center', padding: '20px' }}>加载中...</div>
      ) : (
        <>          
          {/* 表头 */}
          <div className="table-header">
            {headers.map((header, index) => (
              <div key={index} style={{ width: header.width }}>
                {header.label}
              </div>
            ))}
          </div>
          
          {/* 数据列表 */}
          <List
            dataSource={currentPageData}
            renderItem={(item) => (
              <List.Item key={item.id} className="table-row">
                <div style={{ display: 'flex', width: '100%' }}>
                  <div style={{ width: '8%' }}>{item.id}</div>
                  <div style={{ width: '15%' }}>{item.name}</div>
                  <div style={{ width: '10%' }}>{item.category}</div>
                  <div style={{ width: '10%', color: item.status === '缺货' ? 'red' : item.status === '预警' ? 'orange' : 'green' }}>{item.quantity}</div>
                  <div style={{ width: '8%' }}>{item.unit}</div>
                  <div style={{ width: '10%' }}>¥{item.price.toFixed(2)}</div>
                  <div style={{ width: '15%' }}>{item.location}</div>
                  <div style={{ width: '15%' }}>{item.supplier}</div>
                  <div style={{ width: '12%' }}>{item.inDate}</div>
                  <div style={{ width: '10%' }}>
                    <span style={{ 
                      padding: '2px 6px', 
                      borderRadius: '4px',
                      color: 'white',
                      backgroundColor: item.status === '正常' ? 'green' : item.status === '预警' ? 'orange' : 'red'
                    }}>
                      {item.status}
                    </span>
                  </div>
                  <div style={{ width: '12%' }}>
                    <Button
                      size='small'
                      className="action-button"
                      onClick={() => handleOutStock(item)}
                    >
                      出库
                    </Button>
                  </div>
                </div>
              </List.Item>
            )}
          />
          
          {/* 分页 */}
          {filteredData.length > pageSize && (
            <div style={{ marginTop: '16px', textAlign: 'center', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <Button
                size='small'
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
                style={{ marginRight: '8px' }}
              >
                上一页
              </Button>
              <span>
                第 {currentPage} / {Math.ceil(filteredData.length / pageSize)} 页
              </span>
              <Button
                size='small'
                disabled={currentPage === Math.ceil(filteredData.length / pageSize)}
                onClick={() => setCurrentPage(currentPage + 1)}
                style={{ marginLeft: '8px' }}
              >
                下一页
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default StockTable;