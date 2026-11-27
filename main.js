let scene, camera, renderer, controls, snowParticles;
let house, tree, fire, santa, deer, rabbit;
let garlandLights = [];
let mixer, clock;
let music;
let fireColor = 0xff6600;

function init() {
    // Сцена
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a2e);
    scene.fog = new THREE.Fog(0x1a1a2e, 20, 100);

    // Камера
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(10, 8, 15);
    camera.lookAt(0, 2, 0);

    // Рендерер
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.body.appendChild(renderer.domElement);

    // Управление камерой (OrbitControls)
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 5;
    controls.maxDistance = 50;
    controls.maxPolarAngle = Math.PI / 2;

    clock = new THREE.Clock();

    // Освещение
    const ambientLight = new THREE.AmbientLight(0x404060, 0.3);
    scene.add(ambientLight);

    const moonLight = new THREE.DirectionalLight(0xadd8e6, 0.5);
    moonLight.position.set(10, 20, 10);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.width = 2048;
    moonLight.shadow.mapSize.height = 2048;
    scene.add(moonLight);

    // Земля (снег)
    const groundGeometry = new THREE.PlaneGeometry(100, 100);
    const groundMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xffffff,
        roughness: 0.8,
        metalness: 0.2
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Создание объектов
    createHouse();
    createTree();
    createSanta();
    createDeer();
    createFire();
    createSnow();

    // Загрузка кролика из вашей модели
    loadRabbitModel();

    // Музыка
    setupMusic();

    // Управление
    setupControls();

    // Обработчик изменения размера окна
    window.addEventListener('resize', onWindowResize, false);

    // Скрыть загрузку через 2 секунды
    setTimeout(() => {
        document.getElementById('loading').style.display = 'none';
    }, 2000);

    animate();
}

function createHouse() {
    const houseGroup = new THREE.Group();

    // Основание дома
    const wallsGeometry = new THREE.BoxGeometry(4, 3, 4);
    const wallsMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
    const walls = new THREE.Mesh(wallsGeometry, wallsMaterial);
    walls.position.y = 1.5;
    walls.castShadow = true;
    walls.receiveShadow = true;
    houseGroup.add(walls);

    // Крыша
    const roofGeometry = new THREE.ConeGeometry(3, 2, 4);
    const roofMaterial = new THREE.MeshStandardMaterial({ color: 0x8B0000 });
    const roof = new THREE.Mesh(roofGeometry, roofMaterial);
    roof.position.y = 4;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    houseGroup.add(roof);

    // Окна с светом
    const windowGeometry = new THREE.PlaneGeometry(0.8, 0.8);
    const windowMaterial = new THREE.MeshBasicMaterial({ color: 0xffff00 });
    
    const window1 = new THREE.Mesh(windowGeometry, windowMaterial);
    window1.position.set(-0.8, 2, 2.01);
    houseGroup.add(window1);

    const window2 = new THREE.Mesh(windowGeometry, windowMaterial);
    window2.position.set(0.8, 2, 2.01);
    houseGroup.add(window2);

    // Свет из окон
    const windowLight = new THREE.PointLight(0xffff00, 1, 10);
    windowLight.position.set(0, 2, 2.5);
    houseGroup.add(windowLight);

    // Дверь
    const doorGeometry = new THREE.BoxGeometry(1, 1.8, 0.1);
    const doorMaterial = new THREE.MeshStandardMaterial({ color: 0x654321 });
    const door = new THREE.Mesh(doorGeometry, doorMaterial);
    door.position.set(0, 0.9, 2.05);
    houseGroup.add(door);

    houseGroup.position.set(-5, 0, -3);
    scene.add(houseGroup);
    house = houseGroup;
}

function createTree() {
    const treeGroup = new THREE.Group();

    // Ствол
    const trunkGeometry = new THREE.CylinderGeometry(0.2, 0.3, 1, 8);
    const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x4a3728 });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.y = 0.5;
    trunk.castShadow = true;
    treeGroup.add(trunk);

    // Ярусы ёлки
    const coneGeometry1 = new THREE.ConeGeometry(1.5, 2, 8);
    const coneGeometry2 = new THREE.ConeGeometry(1.2, 1.8, 8);
    const coneGeometry3 = new THREE.ConeGeometry(0.9, 1.5, 8);
    const treeMaterial = new THREE.MeshStandardMaterial({ color: 0x0d5c0d });

    const cone1 = new THREE.Mesh(coneGeometry1, treeMaterial);
    cone1.position.y = 2;
    cone1.castShadow = true;
    treeGroup.add(cone1);

    const cone2 = new THREE.Mesh(coneGeometry2, treeMaterial);
    cone2.position.y = 3.2;
    cone2.castShadow = true;
    treeGroup.add(cone2);

    const cone3 = new THREE.Mesh(coneGeometry3, treeMaterial);
    cone3.position.y = 4.2;
    cone3.castShadow = true;
    treeGroup.add(cone3);

    // Гирлянда
    for (let i = 0; i < 15; i++) {
        const lightGeometry = new THREE.SphereGeometry(0.1, 8, 8);
        const lightMaterial = new THREE.MeshBasicMaterial({ 
            color: Math.random() > 0.5 ? 0xff0000 : 0x00ff00 
        });
        const light = new THREE.Mesh(lightGeometry, lightMaterial);
        
        const angle = (i / 15) * Math.PI * 4;
        const height = 1.5 + i * 0.2;
        const radius = 1.5 - i * 0.08;
        
        light.position.set(
            Math.cos(angle) * radius,
            height,
            Math.sin(angle) * radius
        );
        
        treeGroup.add(light);
        garlandLights.push(light);
    }

    treeGroup.position.set(3, 0, -2);
    scene.add(treeGroup);
    tree = treeGroup;
}

function createSanta() {
    const santaGroup = new THREE.Group();

    // Тело
    const bodyGeometry = new THREE.CylinderGeometry(0.6, 0.7, 1.5, 8);
    const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0xcc0000 });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 1.5;
    body.castShadow = true;
    santaGroup.add(body);

    // Голова
    const headGeometry = new THREE.SphereGeometry(0.4, 16, 16);
    const headMaterial = new THREE.MeshStandardMaterial({ color: 0xffd4a3 });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 2.6;
    head.castShadow = true;
    santaGroup.add(head);

    // Шапка
    const hatGeometry = new THREE.ConeGeometry(0.45, 0.7, 8);
    const hatMaterial = new THREE.MeshStandardMaterial({ color: 0xcc0000 });
    const hat = new THREE.Mesh(hatGeometry, hatMaterial);
    hat.position.y = 3.2;
    hat.castShadow = true;
    santaGroup.add(hat);

    // Помпон
    const pomponGeometry = new THREE.SphereGeometry(0.15, 8, 8);
    const pomponMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const pompon = new THREE.Mesh(pomponGeometry, pomponMaterial);
    pompon.position.y = 3.6;
    santaGroup.add(pompon);

    // Борода
    const beardGeometry = new THREE.SphereGeometry(0.35, 8, 8);
    const beardMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const beard = new THREE.Mesh(beardGeometry, beardMaterial);
    beard.position.set(0, 2.4, 0.2);
    beard.scale.y = 0.8;
    santaGroup.add(beard);

    santaGroup.position.set(-2, 0, 2);
    santaGroup.rotation.y = Math.PI / 4;
    scene.add(santaGroup);
    santa = santaGroup;
}

function createDeer() {
    const deerGroup = new THREE.Group();

    // Тело
    const bodyGeometry = new THREE.BoxGeometry(0.8, 0.6, 1.2);
    const deerMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
    const body = new THREE.Mesh(bodyGeometry, deerMaterial);
    body.position.y = 1.2;
    body.castShadow = true;
    deerGroup.add(body);

    // Ноги
    const legGeometry = new THREE.CylinderGeometry(0.08, 0.08, 0.8, 8);
    const positions = [[-0.3, 0.4, -0.4], [-0.3, 0.4, 0.4], [0.3, 0.4, -0.4], [0.3, 0.4, 0.4]];
    
    positions.forEach(pos => {
        const leg = new THREE.Mesh(legGeometry, deerMaterial);
        leg.position.set(pos[0], pos[1], pos[2]);
        leg.castShadow = true;
        deerGroup.add(leg);
    });

    // Шея и голова
    const neckGeometry = new THREE.CylinderGeometry(0.15, 0.2, 0.6, 8);
    const neck = new THREE.Mesh(neckGeometry, deerMaterial);
    neck.position.set(0, 1.6, -0.5);
    neck.rotation.x = -0.3;
    neck.castShadow = true;
    deerGroup.add(neck);

    const headGeometry = new THREE.BoxGeometry(0.3, 0.4, 0.4);
    const head = new THREE.Mesh(headGeometry, deerMaterial);
    head.position.set(0, 2.1, -0.7);
    head.castShadow = true;
    deerGroup.add(head);

    // Рога
    const antlerGeometry = new THREE.CylinderGeometry(0.03, 0.05, 0.5, 6);
    const antlerMaterial = new THREE.MeshStandardMaterial({ color: 0xd2b48c });
    
    const antler1 = new THREE.Mesh(antlerGeometry, antlerMaterial);
    antler1.position.set(-0.15, 2.5, -0.7);
    antler1.rotation.z = -0.3;
    deerGroup.add(antler1);

    const antler2 = new THREE.Mesh(antlerGeometry, antlerMaterial);
    antler2.position.set(0.15, 2.5, -0.7);
    antler2.rotation.z = 0.3;
    deerGroup.add(antler2);

    // Красный нос
    const noseGeometry = new THREE.SphereGeometry(0.08, 8, 8);
    const noseMaterial = new THREE.MeshBasicMaterial({ color: 0xff0000 });
    const nose = new THREE.Mesh(noseGeometry, noseMaterial);
    nose.position.set(0, 2.1, -0.9);
    deerGroup.add(nose);

    deerGroup.position.set(-3.5, 0, 3);
    deerGroup.rotation.y = -Math.PI / 6;
    scene.add(deerGroup);
    deer = deerGroup;
}

function createFire() {
    const fireGroup = new THREE.Group();

    // Поленья
    const logGeometry = new THREE.CylinderGeometry(0.15, 0.15, 1, 8);
    const logMaterial = new THREE.MeshStandardMaterial({ color: 0x3d2817 });
    
    for (let i = 0; i < 4; i++) {
        const log = new THREE.Mesh(logGeometry, logMaterial);
        log.rotation.z = Math.PI / 2;
        log.rotation.y = (Math.PI / 2) * i;
        log.position.y = 0.15;
        log.castShadow = true;
        fireGroup.add(log);
    }

    // Огонь
    const flameGeometry = new THREE.ConeGeometry(0.4, 1.2, 6);
    const flameMaterial = new THREE.MeshBasicMaterial({ 
        color: fireColor,
        transparent: true,
        opacity: 0.8
    });
    const flame = new THREE.Mesh(flameGeometry, flameMaterial);
    flame.position.y = 0.8;
    fireGroup.add(flame);

    // Свет от огня
    const fireLight = new THREE.PointLight(fireColor, 2, 8);
    fireLight.position.y = 1;
    fireGroup.add(fireLight);

    fireGroup.position.set(0, 0, 4);
    scene.add(fireGroup);
    fire = fireGroup;
}

function createSnow() {
    const particleCount = 5000;
    const particles = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
        positions[i] = Math.random() * 80 - 40;
        positions[i + 1] = Math.random() * 50;
        positions[i + 2] = Math.random() * 80 - 40;
    }

    particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const particleMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.1,
        transparent: true,
        opacity: 0.8
    });

    snowParticles = new THREE.Points(particles, particleMaterial);
    scene.add(snowParticles);
}

function loadRabbitModel() {
    // Загрузка вашей модели кролика из папки rabbit_demo
    const loader = new THREE.GLTFLoader();
    
    // Попытка загрузить модель
    loader.load(
        'rabbit_demo/scene.gltf', // или rabbit_demo/scene.glb
        function(gltf) {
            rabbit = gltf.scene;
            rabbit.position.set(5, 0, 1);
            rabbit.scale.set(1, 1, 1); // Масштаб можно настроить
            
            // Включаем тени
            rabbit.traverse(function(node) {
                if (node.isMesh) {
                    node.castShadow = true;
                    node.receiveShadow = true;
                }
            });
            
            scene.add(rabbit);
            
            // Если есть анимации в модели
            if (gltf.animations && gltf.animations.length > 0) {
                mixer = new THREE.AnimationMixer(rabbit);
                gltf.animations.forEach((clip) => {
                    mixer.clipAction(clip).play();
                });
            }
            
            console.log('Кролик загружен успешно!');
        },
        function(xhr) {
            console.log((xhr.loaded / xhr.total * 100) + '% загружено');
        },
        function(error) {
            console.error('Ошибка загрузки модели кролика:', error);
            // Если не загрузилась модель, создаём простого кролика
            createSimpleRabbit();
        }
    );
}

function createSimpleRabbit() {
    // Запасной вариант если модель не загрузится
    const rabbitGroup = new THREE.Group();

    const bodyGeometry = new THREE.SphereGeometry(0.4, 16, 16);
    const rabbitMaterial = new THREE.MeshStandardMaterial({ color: 0xeeeeee });
    const body = new THREE.Mesh(bodyGeometry, rabbitMaterial);
    body.scale.set(1, 1.2, 1);
    body.position.y = 0.5;
    body.castShadow = true;
    rabbitGroup.add(body);

    const headGeometry = new THREE.SphereGeometry(0.3, 16, 16);
    const head = new THREE.Mesh(headGeometry, rabbitMaterial);
    head.position.set(0, 1, 0.2);
    head.castShadow = true;
    rabbitGroup.add(head);

    const earGeometry = new THREE.SphereGeometry(0.15, 8, 8);
    const ear1 = new THREE.Mesh(earGeometry, rabbitMaterial);
    ear1.scale.set(0.5, 2, 0.5);
    ear1.position.set(-0.15, 1.5, 0.1);
    rabbitGroup.add(ear1);

    const ear2 = new THREE.Mesh(earGeometry, rabbitMaterial);
    ear2.scale.set(0.5, 2, 0.5);
    ear2.position.set(0.15, 1.5, 0.1);
    rabbitGroup.add(ear2);

    const noseGeometry = new THREE.SphereGeometry(0.05, 8, 8);
    const noseMaterial = new THREE.MeshBasicMaterial({ color: 0xff69b4 });
    const nose = new THREE.Mesh(noseGeometry, noseMaterial);
    nose.position.set(0, 1, 0.5);
    rabbitGroup.add(nose);

    const tailGeometry = new THREE.SphereGeometry(0.12, 8, 8);
    const tail = new THREE.Mesh(tailGeometry, rabbitMaterial);
    tail.position.set(0, 0.5, -0.4);
    rabbitGroup.add(tail);

    rabbitGroup.position.set(5, 0, 1);
    scene.add(rabbitGroup);
    rabbit = rabbitGroup;
}

function setupMusic() {
    const audioPath = 'Bobby Helms — Jingle Bell Rock (www.lightaudio.ru).mp3';
    music = new Audio(audioPath);
    music.loop = true;
    music.volume = 0.3;
    
    // Автовоспроизведение при первом клике
    document.addEventListener('click', () => {
        if (music.paused) {
            music.play().catch(e => console.log('Ошибка воспроизведения музыки:', e));
        }
    }, { once: true });
}

function setupControls() {
    const fireColorPicker = document.getElementById('fireColor');
    fireColorPicker.addEventListener('input', (e) => {
        fireColor = parseInt(e.target.value.replace('#', '0x'));
        if (fire && fire.children) {
            fire.children.forEach(child => {
                if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshBasicMaterial) {
                    child.material.color.setHex(fireColor);
                }
                if (child instanceof THREE.PointLight) {
                    child.color.setHex(fireColor);
                }
            });
        }
    });

    const musicToggle = document.getElementById('musicToggle');
    musicToggle.addEventListener('click', () => {
        if (music.paused) {
            music.play();
            musicToggle.textContent = '🔊 Музыка: ВКЛ';
        } else {
            music.pause();
            musicToggle.textContent = '🔇 Музыка: ВЫКЛ';
        }
    });
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();

    // Обновление OrbitControls
    controls.update();

    // Обновление анимации кролика (если есть mixer)
    if (mixer) {
        mixer.update(delta);
    }

    // Анимация снега
    if (snowParticles) {
        const positions = snowParticles.geometry.attributes.position.array;
        for (let i = 1; i < positions.length; i += 3) {
            positions[i] -= 0.02;
            if (positions[i] < 0) {
                positions[i] = 50;
            }
        }
        snowParticles.geometry.attributes.position.needsUpdate = true;
    }

    // Анимация гирлянды
    garlandLights.forEach((light, i) => {
        const time = Date.now() * 0.001;
        light.material.opacity = 0.5 + Math.sin(time * 3 + i) * 0.5;
    });

    // Анимация огня
    if (fire) {
        fire.children.forEach(child => {
            if (child instanceof THREE.Mesh && child.geometry instanceof THREE.ConeGeometry) {
                child.scale.y = 1 + Math.sin(Date.now() * 0.01) * 0.1;
                child.position.y = 0.8 + Math.sin(Date.now() * 0.01) * 0.05;
            }
        });
    }

    // Простая анимация кролика (прыжки) если это не GLTF модель
    if (rabbit && !mixer) {
        rabbit.position.y = Math.abs(Math.sin(Date.now() * 0.003)) * 0.3;
        rabbit.rotation.y += 0.01;
    }

    renderer.render(scene, camera);
}

// Запуск
init();