
// --- Initialization Functions ---

function initThreeJS() {
    const container = document.getElementById('threejs-container');
    if (!container) return;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(0, 1.2, 4);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 2);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 3.5);
    directionalLight.position.set(5, 10, 7.5);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    // Central rotating group
    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // Neon Material Factory
    const createNeonMaterial = (color) => {
        return new THREE.MeshStandardMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 2,
            metalness: 0.1,
            roughness: 0.3,
        });
    };

    // Geometries
    const mainGeom = new THREE.TorusKnotGeometry(0.8, 0.28, 150, 20);
    const mainObject = new THREE.Mesh(mainGeom, createNeonMaterial(0x00f2ff));
    mainObject.castShadow = true;
    mainObject.position.y = 1;
    mainGroup.add(mainObject);

    const orbitingGroup = new THREE.Group();
    scene.add(orbitingGroup);

    const orb1_geom = new THREE.IcosahedronGeometry(0.3, 0);
    const orb1 = new THREE.Mesh(orb1_geom, createNeonMaterial(0xff00c1));
    orb1.castShadow = true;
    orbitingGroup.add(orb1);

    const orb2_geom = new THREE.BoxGeometry(0.4, 0.4, 0.4);
    const orb2 = new THREE.Mesh(orb2_geom, createNeonMaterial(0x9d00ff));
    orb2.castShadow = true;
    orbitingGroup.add(orb2);

    // Motion state
    const motion = {
        rotationSpeed: 0.5, 
        orbitSpeed: 0.8
    };

    // Scroll-based animation speed control
    ScrollTrigger.create({
        trigger: "body",
        start: "top top",
        end: "bottom bottom",
        onUpdate: self => {
            const velocity = Math.abs(self.getVelocity() / 1500); // Normalized velocity
            const speedBoost = Math.min(velocity, 1) * 4; // Cap boost
            
            // Use GSAP to smoothly update the speed
            gsap.to(motion, {
                rotationSpeed: 0.5 + speedBoost,
                orbitSpeed: 0.8 + speedBoost * 1.2,
                duration: 0.5,
                ease: 'power2.out'
            });

            // Subtle camera zoom
            gsap.to(camera.position, { z: 4 - Math.min(velocity, 0.5), duration: 0.5 });
        }
    });

    // Animation Loop
    const clock = new THREE.Clock();
    function animate() {
        requestAnimationFrame(animate);
        const delta = clock.getDelta();
        const elapsedTime = clock.getElapsedTime();

        // Main object rotation
        mainGroup.rotation.y += motion.rotationSpeed * delta;
        mainGroup.rotation.x += motion.rotationSpeed * 0.5 * delta;

        // Orbiting objects
        orb1.position.x = Math.cos(elapsedTime * motion.orbitSpeed) * 2.5;
        orb1.position.z = Math.sin(elapsedTime * motion.orbitSpeed) * 2.5;
        orb1.position.y = 1 + Math.sin(elapsedTime * motion.orbitSpeed * 1.5) * 0.5;
        orb1.rotation.y += 0.01;

        orb2.position.x = Math.cos(elapsedTime * 0.7 * motion.orbitSpeed + Math.PI) * 3;
        orb2.position.z = Math.sin(elapsedTime * 0.7 * motion.orbitSpeed + Math.PI) * 3;
        orb2.position.y = 1 + Math.cos(elapsedTime * motion.orbitSpeed * 1.2) * 0.3;
        orb2.rotation.x += 0.01;
        orb2.rotation.z += 0.01;

        renderer.render(scene, camera);
    }
    animate();

    // Handle Resize
    window.addEventListener('resize', () => {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });
}

function initMobileNav() {
    const hamburger = document.querySelector('.hamburger-icon');
    const mobileNav = document.querySelector('.mobile-nav');
    const mobileNavLinks = document.querySelectorAll('.mobile-nav a');

    if (hamburger && mobileNav) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            mobileNav.classList.toggle('active');
        });

        mobileNavLinks.forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                mobileNav.classList.remove('active');
            });
        });
    }
}

function initParallax() {
    const titles = gsap.utils.toArray('section h2');
    titles.forEach(title => {
        gsap.to(title, {
            y: -50,
            ease: 'none',
            scrollTrigger: {
                trigger: title.parentElement,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true
            }
        });
    });
}

function initMagneticHover() {
    const magneticElements = document.querySelectorAll('.desktop-nav a, .cta-button, .filter-btn, .social-links a, .logo, .hamburger-icon');

    magneticElements.forEach(elem => {
        const strength = 50; // How far the element moves

        elem.addEventListener('mousemove', (e) => {
            const rect = elem.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            gsap.to(elem, {
                x: (x / rect.width) * strength,
                y: (y / rect.height) * strength,
                duration: 0.8,
                ease: 'power4.out'
            });
        });

        elem.addEventListener('mouseleave', () => {
            gsap.to(elem, {
                x: 0,
                y: 0,
                duration: 1,
                ease: 'elastic.out(1, 0.3)'
            });
        });
    });
}

function initTimelineAnimations() {
    const timelineContainer = document.querySelector('.timeline-container');
    if (!timelineContainer) return;

    const timelineBar = timelineContainer.querySelector('.timeline-bar');

    if (timelineBar) {
        gsap.from(timelineBar, {
            scrollTrigger: {
                trigger: timelineContainer,
                start: 'top center',
                end: 'bottom bottom',
                scrub: 1,
            },
            scaleY: 0,
            ease: 'none'
        });
    }

    const events = gsap.utils.toArray('.timeline-event');
    events.forEach((event, index) => {
        // On desktop, odd items are on the left, even on the right.
        // index is 0-based, so index 0 is the 1st item (odd).
        const xValue = (index % 2 === 0) ? -100 : 100;

        gsap.from(event.querySelector('.timeline-content'), {
            scrollTrigger: {
                trigger: event,
                start: 'top 85%',
                toggleActions: 'play none none reverse',
            },
            opacity: 0,
            x: xValue,
            duration: 0.6,
            ease: 'power3.out',
        });
    });
}

function initScrollAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // --- Initial Load Animations ---
    gsap.from('header', { duration: 1, y: -100, opacity: 0, ease: 'power3.out' });
    gsap.from('.hero-content', { duration: 1, opacity: 0, y: 50, delay: 0.5, ease: 'power3.out' });

    // --- Title Flicker Animation ---
    const titles = gsap.utils.toArray('section h2');
    titles.forEach(title => {
        gsap.from(title, {
            scrollTrigger: {
                trigger: title,
                start: 'top 90%',
                toggleClass: 'title-anim-flicker',
                once: true
            }
        });
    });

    // --- Background Gradient Transition ---
    const root = document.documentElement;
    const sections = document.querySelectorAll('section[data-bg]');
    sections.forEach((section) => {
        const bg1 = section.dataset.bg;
        const bg2 = section.dataset.bg2;
        const bg3 = section.dataset.bg3;

        ScrollTrigger.create({
            trigger: section,
            start: 'top 50%',
            end: 'bottom 50%',
            onEnter: () => gsap.to(root, {
                '--bg1': bg1,
                '--bg2': bg2,
                '--bg3': bg3,
                duration: 1.0
            }),
            onEnterBack: () => gsap.to(root, {
                '--bg1': bg1,
                '--bg2': bg2,
                '--bg3': bg3,
                duration: 1.0
            })
        });
    });

    // --- Card Entrance Animation ---
    gsap.from('.card', {
        scrollTrigger: {
            trigger: '.showcase-grid',
            start: 'top 80%',
            toggleActions: 'play none none none',
        },
        opacity: 0,
        y: 100,
        rotation: -10,
        duration: 0.8,
        stagger: 0.2,
        ease: 'power3.out',
    });


    // --- Section Separator Morph ---
    gsap.utils.toArray('.section-separator').forEach((separator, i) => {
        const path = separator.querySelector('path');
        const startShape = path.getAttribute('d');
        const endShape = i % 2 === 0 
            ? "M0,50 C150,0 850,100 1000,50 L1000,100 L0,100 Z" 
            : "M0,50 C350,100 650,0 1000,50 L1000,100 L0,100 Z";

        gsap.fromTo(path, 
            { attr: { d: startShape } },
            {
                attr: { d: endShape },
                scrollTrigger: {
                    trigger: separator,
                    start: "top 90%",
                    end: "bottom 10%",
                    scrub: 0.8,
                },
                ease: "power1.inOut"
            }
        );
    });
}

function initCustomCursor() {
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorOutline = document.querySelector('.cursor-outline');

    // Smoother movement using a lerp-like effect
    const mouse = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    const speed = 0.1;

    const updatePosition = () => {
        const dx = mouse.x - pos.x;
        const dy = mouse.y - pos.y;

        pos.x += dx * speed;
        pos.y += dy * speed;

        // Use GSAP's set for performance
        gsap.set(cursorDot, { x: mouse.x, y: mouse.y }); // Dot is instant
        gsap.set(cursorOutline, { x: pos.x, y: pos.y }); // Outline is smoothed

        requestAnimationFrame(updatePosition);
    };
    updatePosition();

    window.addEventListener('mousemove', e => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    // Ripple and press effect on click
    window.addEventListener('mousedown', e => {
        gsap.to(cursorDot, { scale: 0.7, duration: 0.2 });
        const ripple = document.createElement('div');
        ripple.className = 'cursor-ripple';
        document.body.appendChild(ripple);

        gsap.fromTo(ripple, {
            x: e.clientX,
            y: e.clientY,
            width: 0,
            height: 0,
            opacity: 0.8
        }, {
            width: 80,
            height: 80,
            opacity: 0,
            duration: 0.8,
            ease: 'power4.out',
            onComplete: () => {
                if (document.body.contains(ripple)) {
                    document.body.removeChild(ripple);
                }
            }
        });
    });

    window.addEventListener('mouseup', () => {
        gsap.to(cursorDot, { scale: 1, duration: 0.2 });
    });

    // Hover effect
    const interactiveElements = document.querySelectorAll('a, button, .filter-btn, .card, .hamburger-icon');

    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursorOutline.classList.add('hover');
        });
        el.addEventListener('mouseleave', () => {
            cursorOutline.classList.remove('hover');
        });
    });
}

function initGlitchHover() {
    const titles = document.querySelectorAll('section h2');
    titles.forEach(title => {
        title.classList.add('glitch-hover-effect');
        title.setAttribute('data-text', title.textContent);
    });

    const cardImages = document.querySelectorAll('.card-image-wrapper');
    cardImages.forEach(wrapper => {
        wrapper.classList.add('glitch-hover-effect');
        // The image URL is inherited by the pseudo-elements via CSS
        const img = wrapper.querySelector('img');
        if (img) {
            wrapper.style.backgroundImage = `url(${img.src})`;
        }
    });
}


function initCardTilt() {
    if (typeof VanillaTilt !== 'undefined') {
        VanillaTilt.init(document.querySelectorAll(".card"), {
            max: 15,
            speed: 400,
            glare: true,
            "max-glare": 0.5,
            perspective: 1000,
            scale: 1.05
        });
    } else {
        console.error('VanillaTilt.js not loaded.');
    }
}

function initModal(characters) {
    const modal = document.getElementById('modal');
    if (!modal) return;

    const modalCloseBtn = modal.querySelector('.modal-close');
    const modalName = document.getElementById('modal-name');
    const modalDescription = document.getElementById('modal-description');
    const modalImage = modal.querySelector('.modal-image img');
    const modalStats = document.getElementById('modal-stats');

    const openModal = (index) => {
        const char = characters[index];
        if (!char) return;

        modalName.textContent = char.name;
        modalDescription.textContent = `A mysterious figure from the ${char.category} faction, known for their unparalleled skills in the cyber-realms. More lore and background details will be revealed soon.`;
        modalImage.src = char.image;
        modalImage.alt = char.name;

        modalStats.innerHTML = `
            <p><strong>Category:</strong> ${char.category.charAt(0).toUpperCase() + char.category.slice(1)}</p>
            <p><strong>Status:</strong> <span style="color: var(--primary-neon);">Online</span></p>
            <p><strong>Power:</strong> ${Math.floor(Math.random() * 30) + 70}%</p>
            <p><strong>Agility:</strong> ${Math.floor(Math.random() * 30) + 70}%</p>
            <p><strong>Intellect:</strong> ${Math.floor(Math.random() * 30) + 70}%</p>
            <p><strong>Affiliation:</strong> Sector 7-G</p>
        `;

        modal.classList.add('active');
    };

    const closeModal = () => {
        modal.classList.remove('active');
    };

    document.body.addEventListener('click', (e) => {
        if (e.target.classList.contains('view-details-btn')) {
            e.preventDefault();
            const index = e.target.dataset.index;
            openModal(index);
        }
    });

    modalCloseBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
}

// --- Main Execution on DOMContentLoaded ---

document.addEventListener('DOMContentLoaded', () => {
    console.log('Welcome to the Future!');

    const showcaseGrid = document.querySelector('.showcase-grid');
    if (!showcaseGrid) {
        console.error('Showcase grid not found! Cards cannot be rendered.');
        return;
    }

    const characters = [
        { name: 'Cyber Enforcer', image: 'assets/images/cyber-enforcer.jpeg', category: 'robot' },
        { name: 'Void Runner', image: 'assets/images/void-runner.jpeg', category: 'human' },
        { name: 'Chrono Warden', image: 'assets/images/chrono-warden.jpeg', category: 'alien' },
        { name: 'Synth Samurai', image: 'assets/images/synth-samurai.jpeg', category: 'robot' },
        { name: 'Mecha Ghost', image: 'assets/images/mecha-ghost.jpeg', category: 'alien' },
        { name: 'Data Angel', image: 'assets/images/data-angel.jpeg', category: 'human' },
    ];

    characters.forEach((char, i) => {
        const card = document.createElement('div');
        card.className = `card ${char.category}`;
        card.innerHTML = `
            <div class="card-image-wrapper">
                <img src="${char.image}" alt="${char.name}" onerror="console.error('Failed to load image:', '${char.image}')">
            </div>
            <h3>${char.name}</h3>
            <p>Category: ${char.category.charAt(0).toUpperCase() + char.category.slice(1)}</p>
            <a href="#" class="cta-button view-details-btn" data-index="${i}">View Details</a>
        `;
        showcaseGrid.appendChild(card);
    });

    initCardTilt();

    const filterButtons = document.querySelectorAll('.filter-btn');
    const cards = showcaseGrid.children;
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            const filter = button.dataset.filter;
            gsap.to(cards, {
                duration: 0.4,
                opacity: 0,
                scale: 0.8,
                stagger: 0.05,
                onComplete: () => {
                    Array.from(cards).forEach(card => {
                        const shouldShow = filter === 'all' || card.classList.contains(filter);
                        card.style.display = shouldShow ? 'block' : 'none';
                    });
                    gsap.to(Array.from(cards).filter(card => card.style.display === 'block'), {
                        duration: 0.4,
                        opacity: 1,
                        scale: 1,
                        stagger: 0.05
                    });
                }
            });
        });
    });

    // Initialize all modules
    initThreeJS();
    initMobileNav();
    initCustomCursor();
    initModal(characters);
    initGlitchHover();
    initScrollAnimations();
    initTimelineAnimations();
    initMagneticHover();
    initParallax();
});
