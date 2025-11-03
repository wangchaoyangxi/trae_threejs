import React, { useState, useEffect } from 'react';
import { Tabs, Form, Button, Input, Select, Toast, Table } from 'antd-mobile';
import { InboxOutline, OutboxOutline } from 'antd-mobile-icons';
import axios from 'axios';

const { Option } = Select;

const StockInOut = () => {
  const [activeTab, setActiveTab] = useState('in');
  const [form] = Form.useForm();
  const [stockData, setStockData] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(false);

  // 加载库存数据
  const loadStockData = async () => {
    try {
      const response = await axios.get('/api/stock/list');
      if (response.data.code === 200) {
        setStockData(response.data.data);
      }
    } catch (error) {
      Toast.show({ content: '加载数据失败', type: 'fail' });
    }
  };

  useEffect(() => {
    loadStockData();
  }, []);

  // 处理入库提交
  const handleInSubmit = async (values) => {
    try {
      setLoading(true);
      const response = await axios.post('/api/stock/in', values);
      if (response.data.code === 200) {
        Toast.show({ content: '入库成功', type: 'success' });
        form.resetFields();
        loadStockData();
      }
    } catch (error) {
      Toast.show({ content: '入库失败', type: 'fail' });
    } finally {
      setLoading(false);
    }
  };

  // 处理出库提交
  const handleOutSubmit = async (values) => {
    try {
      if (!selectedItem) {
        Toast.show({ content: '请选择要出库的商品', type: 'warning' });
        return;
      }
      if (values.quantity > selectedItem.quantity) {
        Toast.show({ content: '出库数量不能超过库存数量', type: 'warning' });
        return;
      }
      setLoading(true);
      const response = await axios.post('/api/stock/out', {
        id: selectedItem.id,
        quantity: values.quantity
      });
      if (response.data.code === 200) {
        Toast.show({ content: '出库成功', type: 'success' });
        form.resetFields();
        setSelectedItem(null);
        loadStockData();
      }
    } catch (error) {
      Toast.show({ content: '出库失败', type: 'fail' });
    } finally {
      setLoading(false);
    }
  };

  // 选择商品
  const handleSelectItem = (item) => {
    setSelectedItem(item);
    form.setFieldsValue({ 
      itemName: item.name, 
      category: item.category, 
      unit: item.unit, 
      location: item.location 
    });
  };

  // 入库表单
  const inFormItems = [
    {
      name: 'name',
      label: '商品名称',
      rules: [{ required: true, message: '请输入商品名称' }],
      component: <Input placeholder='请输入商品名称' />
    },
    {
      name: 'category',
      label: '商品类别',
      rules: [{ required: true, message: '请输入商品类别' }],
      component: (
        <Select placeholder='请选择商品类别'>
          <Option value='电子产品'>电子产品</Option>
          <Option value='服装'>服装</Option>
          <Option value='食品'>食品</Option>
          <Option value='家居'>家居</Option>
          <Option value='办公用品'>办公用品</Option>
        </Select>
      )
    },
    {
      name: 'quantity',
      label: '入库数量',
      rules: [
        { required: true, message: '请输入入库数量' },
        { type: 'number', min: 1, message: '入库数量不能小于1' }
      ],
      component: <Input type='number' placeholder='请输入入库数量' />
    },
    {
      name: 'unit',
      label: '单位',
      rules: [{ required: true, message: '请输入单位' }],
      component: (
        <Select placeholder='请选择单位'>
          <Option value='件'>件</Option>
          <Option value='个'>个</Option>
          <Option value='台'>台</Option>
          <Option value='套'>套</Option>
          <Option value='箱'>箱</Option>
        </Select>
      )
    },
    {
      name: 'price',
      label: '单价',
      rules: [
        { required: true, message: '请输入单价' },
        { type: 'number', min: 0.01, message: '单价不能小于0.01' }
      ],
      component: <Input type='number' placeholder='请输入单价' />
    },
    {
      name: 'location',
      label: '存储位置',
      rules: [{ required: true, message: '请输入存储位置' }],
      component: (
        <Select placeholder='请选择存储位置'>
          <Option value='A区1号库1层1列'>A区1号库1层1列</Option>
          <Option value='A区1号库1层2列'>A区1号库1层2列</Option>
          <Option value='B区2号库2层3列'>B区2号库2层3列</Option>
          <Option value='C区3号库3层4列'>C区3号库3层4列</Option>
          <Option value='D区1号库2层5列'>D区1号库2层5列</Option>
        </Select>
      )
    },
    {
      name: 'supplier',
      label: '供应商',
      rules: [{ required: true, message: '请输入供应商' }],
      component: <Input placeholder='请输入供应商' />
    }
  ];

  // 出库表单
  const outFormItems = [
    {
      name: 'itemName',
      label: '商品名称',
      rules: [{ required: true, message: '请选择商品' }],
      component: (
        <Select placeholder='请选择商品' onChange={(value) => {
          const item = stockData.find(i => i.name === value);
          if (item) handleSelectItem(item);
        }}>
          {stockData.map(item => (
            <Option key={item.id} value={item.name}>
              {item.name} (库存: {item.quantity}{item.unit})
            </Option>
          ))}
        </Select>
      )
    },
    {
      name: 'category',
      label: '商品类别',
      component: <Input disabled />
    },
    {
      name: 'unit',
      label: '单位',
      component: <Input disabled />
    },
    {
      name: 'location',
      label: '存储位置',
      component: <Input disabled />
    },
    {
      name: 'currentStock',
      label: '当前库存',
      component: (
        <Input 
          disabled 
          value={selectedItem ? `${selectedItem.quantity}${selectedItem.unit}` : ''}
        />
      )
    },
    {
      name: 'quantity',
      label: '出库数量',
      rules: [
        { required: true, message: '请输入出库数量' },
        { type: 'number', min: 1, message: '出库数量不能小于1' }
      ],
      component: <Input type='number' placeholder='请输入出库数量' />
    }
  ];

  // 最近记录列
  const recordColumns = [
    {
      title: '商品名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '操作类型',
      dataIndex: 'type',
      key: 'type',
      render: (text) => (
        <span style={{ 
          color: text === '入库' ? 'green' : 'red',
          fontWeight: 'bold'
        }}>
          {text}
        </span>
      ),
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
    },
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
    },
  ];

  // 模拟最近记录
  const recentRecords = [
    { id: 1, name: '手机', type: '入库', quantity: '50台', date: '2025-11-03' },
    { id: 2, name: '电脑', type: '出库', quantity: '20台', date: '2025-11-03' },
    { id: 3, name: '衣服', type: '入库', quantity: '100件', date: '2025-11-02' },
    { id: 4, name: '鞋子', type: '出库', quantity: '30双', date: '2025-11-02' },
    { id: 5, name: '食品', type: '入库', quantity: '50箱', date: '2025-11-01' },
  ];

  return (
    <div className="inout-container">
      <h2 style={{ margin: '0 0 16px 0' }}>出入库管理</h2>
      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <Tabs.Tab key='in' title={<div><InboxOutline /> 商品入库</div>}>
          <Form form={form} onFinish={handleInSubmit} layout='horizontal' columns={2}>
            {inFormItems.map(item => (
              <Form.Item
                key={item.name}
                name={item.name}
                label={item.label}
                rules={item.rules}
              >
                {item.component}
              </Form.Item>
            ))}
            <Form.Item span={2} style={{ marginTop: '16px' }}>
              <Button type='primary' htmlType='submit' loading={loading} block>
                确认入库
              </Button>
            </Form.Item>
          </Form>
        </Tabs.Tab>
        <Tabs.Tab key='out' title={<div><OutboxOutline /> 商品出库</div>}>
          <Form form={form} onFinish={handleOutSubmit} layout='horizontal' columns={2}>
            {outFormItems.map(item => (
              <Form.Item
                key={item.name}
                name={item.name}
                label={item.label}
                rules={item.rules}
              >
                {item.component}
              </Form.Item>
            ))}
            <Form.Item span={2} style={{ marginTop: '16px' }}>
              <Button type='primary' htmlType='submit' loading={loading} block>
                确认出库
              </Button>
            </Form.Item>
          </Form>
        </Tabs.Tab>
      </Tabs>
      <div style={{ marginTop: '24px' }}>
        <h3 style={{ margin: '0 0 12px 0' }}>最近出入库记录</h3>
        <Table
          dataSource={recentRecords}
          columns={recordColumns}
          keyExtractor={(item) => item.id}
          pagination={{ pageSize: 5 }}
          bordered
        />
      </div>
    </div>
  );
};

export default StockInOut;