import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const Warehouse3D = ({ stockData }) => {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const controlsRef = useRef(null);
  const goodsRef = useRef([]);

  useEffect(() => {
    if (!containerRef.current) return;

    // 初始化场景
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f0f0);
    sceneRef.current = scene;

    // 初始化相机
    const camera = new THREE.PerspectiveCamera(
      75,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(20, 20, 20);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // 初始化渲染器
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 添加轨道控制器
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controlsRef.current = controls;

    // 添加光照
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 50;
    directionalLight.shadow.camera.left = -20;
    directionalLight.shadow.camera.right = 20;
    directionalLight.shadow.camera.top = 20;
    directionalLight.shadow.camera.bottom = -20;
    scene.add(directionalLight);

    // 添加仓库地板
    const floorGeometry = new THREE.PlaneGeometry(40, 40);
    const floorMaterial = new THREE.MeshStandardMaterial({ color: 0xcccccc });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // 添加仓库墙壁
    const wallGeometry = new THREE.BoxGeometry(40, 10, 0.2);
    const wallMaterial = new THREE.MeshStandardMaterial({ color: 0xaaaaaa });

    // 后墙
    const backWall = new THREE.Mesh(wallGeometry, wallMaterial);
    backWall.position.set(0, 5, -20);
    backWall.receiveShadow = true;
    scene.add(backWall);

    // 左墙
    const leftWall = new THREE.Mesh(wallGeometry, wallMaterial);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-20, 5, 0);
    leftWall.receiveShadow = true;
    scene.add(leftWall);

    // 右墙
    const rightWall = new THREE.Mesh(wallGeometry, wallMaterial);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(20, 5, 0);
    rightWall.receiveShadow = true;
    scene.add(rightWall);

    // 添加网格线
    const gridHelper = new THREE.GridHelper(40, 40, 0x444444, 0x444444);
    scene.add(gridHelper);

    // 动画循环
    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // 处理窗口大小变化
    const handleResize = () => {
      if (!containerRef.current) return;
      camera.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // 清理函数
    return () => {
      window.removeEventListener('resize', handleResize);
      containerRef.current.removeChild(renderer.domElement);
      renderer.dispose();
      controls.dispose();
    };
  }, []);

  // 更新货物模型
  useEffect(() => {
    if (!sceneRef.current || !stockData) return;

    // 清除旧的货物模型
    goodsRef.current.forEach(good => {
      sceneRef.current.remove(good);
      good.geometry.dispose();
      good.material.dispose();
    });
    goodsRef.current = [];

    // 根据库存数据创建新的货物模型
    stockData.forEach((item, index) => {
      // 计算货物位置
      const x = (index % 8 - 3.5) * 4;
      const z = Math.floor(index / 8 - 1.5) * 4;
      const y = 0.5;

      // 随机颜色
      const color = new THREE.Color(Math.random() * 0xffffff);

      // 创建货物模型
      const geometry = new THREE.BoxGeometry(1.5, 1, 1.5);
      const material = new THREE.MeshStandardMaterial({ color });
      const good = new THREE.Mesh(geometry, material);
      good.position.set(x, y, z);
      good.castShadow = true;
      good.receiveShadow = true;

      // 添加标签
      const labelCanvas = document.createElement('canvas');
      const labelContext = labelCanvas.getContext('2d');
      labelCanvas.width = 256;
      labelCanvas.height = 64;
      labelContext.fillStyle = 'rgba(0, 0, 0, 0.8)';
      labelContext.fillRect(0, 0, labelCanvas.width, labelCanvas.height);
      labelContext.fillStyle = 'white';
      labelContext.font = '24px Arial';
      labelContext.textAlign = 'center';
      labelContext.fillText(item.name, labelCanvas.width / 2, labelCanvas.height / 2 + 8);

      const labelTexture = new THREE.CanvasTexture(labelCanvas);
      const labelMaterial = new THREE.SpriteMaterial({ map: labelTexture, transparent: true });
      const label = new THREE.Sprite(labelMaterial);
      label.position.set(x, y + 1, z);
      label.scale.set(3, 0.75, 1);

      sceneRef.current.add(good);
      sceneRef.current.add(label);
      goodsRef.current.push(good);
      goodsRef.current.push(label);
    });
  }, [stockData]);

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: '100%' }}
    />
  );
};

export default Warehouse3D;