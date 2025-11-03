import Mock from 'mockjs';

// 生成随机库存数据
const stockData = Mock.mock({
  'items|30': [{
    'id|+1': 1,
    'name': '@ctitle(5, 10)',
    'category': '@pick(["电子产品", "服装", "食品", "家居", "办公用品"])',
    'quantity|10-1000': 100,
    'unit': '@pick(["件", "个", "台", "套", "箱"])',
    'price|10-1000.2': 100,
    'location': '@pick(["A区", "B区", "C区", "D区", "E区"])@pick(["1号库", "2号库", "3号库"])@pick(["1层", "2层", "3层"])@pick(["1列", "2列", "3列", "4列", "5列"])',
    'supplier': '@ctitle(5, 10)',
    'inDate': '@date("yyyy-MM-dd")',
    'status': '@pick(["正常", "预警", "缺货"])',
  }]
});

// 模拟API接口
Mock.mock('/api/stock/list', 'get', () => {
  return {
    code: 200,
    message: 'success',
    data: stockData.items,
    total: stockData.items.length
  };
});

Mock.mock('/api/stock/out', 'post', (options) => {
  const { id, quantity } = JSON.parse(options.body);
  return {
    code: 200,
    message: '出库成功',
    data: {
      id,
      quantity,
      outDate: new Date().toISOString().split('T')[0]
    }
  };
});

Mock.mock('/api/stock/in', 'post', (options) => {
  const { name, category, quantity, unit, price, location, supplier } = JSON.parse(options.body);
  return {
    code: 200,
    message: '入库成功',
    data: {
      id: Date.now(),
      name,
      category,
      quantity,
      unit,
      price,
      location,
      supplier,
      inDate: new Date().toISOString().split('T')[0],
      status: '正常'
    }
  };
});

export default Mock;