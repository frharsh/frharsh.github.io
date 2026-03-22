// --- CUSTOM CURSOR & MAGNETIC EFFECTS ---
const cursor = document.querySelector('.cursor');
const follower = document.querySelector('.cursor-follower');

let followerX = 0, followerY = 0;
let cursorX = 0, cursorY = 0;

window.addEventListener('mousemove', (e) => {
    cursorX = e.clientX;
    cursorY = e.clientY;
    
    if (cursor) {
        cursor.style.left = cursorX + 'px';
        cursor.style.top = cursorY + 'px';
    }
});

function animateFollower() {
    followerX += (cursorX - followerX) * 0.15;
    followerY += (cursorY - followerY) * 0.15;
    
    if (follower) {
        follower.style.left = followerX + 'px';
        follower.style.top = followerY + 'px';
    }
    requestAnimationFrame(animateFollower);
}
animateFollower();

const hoverElements = document.querySelectorAll('a, .btn, .hover-glow, img, i, input, textarea');
hoverElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
        if (cursor) cursor.classList.add('hovered');
        if (follower) {
            follower.style.width = '0px'; 
            follower.style.height = '0px';
        }
    });
    el.addEventListener('mouseleave', () => {
        if (cursor) cursor.classList.remove('hovered');
        if (follower) {
            follower.style.width = '8px'; 
            follower.style.height = '8px';
        }
    });
});

const magneticElements = document.querySelectorAll('.magnetic');
magneticElements.forEach(elem => {
    elem.addEventListener('mousemove', (e) => {
        const rect = elem.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        elem.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px) scale(1.1)`;
    });
    elem.addEventListener('mouseleave', () => {
        elem.style.transform = `translate(0px, 0px) scale(1)`;
    });
});

const glowCards = document.querySelectorAll('.hover-glow');
glowCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--x', (e.clientX - rect.left) + 'px');
        card.style.setProperty('--y', (e.clientY - rect.top) + 'px');
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((e.clientY - rect.top - centerY) / centerY) * -10; 
        const rotateY = ((e.clientX - rect.left - centerX) / centerX) * 10;
        
        card.style.transition = 'none';
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transition = 'transform 0.5s ease, box-shadow 0.5s ease, border-color 0.5s ease, background 0.5s ease';
        card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
    });
});

// --- ANTIGRAVITY NETWORK PARTICLES ---
const canvas = document.getElementById("particles-bg");
if (canvas) {
    const ctx = canvas.getContext("2d");
    
    let scrollDeltaY = 0;
    let lastScroll = window.scrollY;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    
    let particlesArray = [];
    
    window.addEventListener('resize', () => {
        resizeCanvas();
        initParticles();
    });
    
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = Math.random() * 0.6 - 0.3;
            this.speedY = Math.random() * 0.6 - 0.3;
            this.opacity = Math.random() * 0.5 + 0.1;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            // Parallax drift based on scroll
            this.y -= scrollDeltaY * 0.15;
    
            if(this.x > canvas.width) this.x = 0;
            if(this.x < 0) this.x = canvas.width;
            if(this.y > canvas.height) this.y = 0;
            if(this.y < 0) this.y = canvas.height;

            let dx = cursorX - this.x;
            let dy = cursorY - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 120) {
                // gentle push
                this.x -= dx * 0.02;
                this.y -= dy * 0.02;
            }
        }
        draw() {
            ctx.fillStyle = `rgba(183, 75, 75, ${this.opacity})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    function initParticles() {
        particlesArray = [];
        const numberOfParticles = Math.min((canvas.width * canvas.height) / 8000, 150);
        for (let i = 0; i < numberOfParticles; i++) {
            particlesArray.push(new Particle());
        }
    }
    
    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
            particlesArray[i].draw();
            
            for (let j = i; j < particlesArray.length; j++) {
                let dx = particlesArray[i].x - particlesArray[j].x;
                let dy = particlesArray[i].y - particlesArray[j].y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < 120) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(183, 75, 75, ${0.15 - distance/800})`;
                    ctx.lineWidth = 1;
                    ctx.moveTo(particlesArray[i].x, particlesArray[i].y);
                    ctx.lineTo(particlesArray[j].x, particlesArray[j].y);
                    ctx.stroke();
                    ctx.closePath();
                }
            }
            
            let dxMouse = cursorX - particlesArray[i].x;
            let dyMouse = cursorY - particlesArray[i].y;
            let distanceMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
            if (distanceMouse < 150) {
                ctx.beginPath();
                ctx.strokeStyle = `rgba(183, 75, 75, ${0.1 - distanceMouse/1500})`;
                ctx.lineWidth = 1;
                ctx.moveTo(particlesArray[i].x, particlesArray[i].y);
                ctx.lineTo(cursorX, cursorY);
                ctx.stroke();
                ctx.closePath();
            }
        }

        scrollDeltaY *= 0.9; // Decay
        requestAnimationFrame(animateParticles);
    }
    
    initParticles();
    animateParticles();

    // Log scroll for parallax
    window.addEventListener('scroll', () => {
        let currentScroll = window.scrollY;
        scrollDeltaY = currentScroll - lastScroll;
        lastScroll = currentScroll;
    });
}

// --- GLOBAL PARALLAX & NAVBAR LOGIC ---
let sections = document.querySelectorAll('section');
let navLinks = document.querySelectorAll('header nav a');
const parallaxContents = document.querySelectorAll('.parallax-content');

window.addEventListener('scroll', () => {
    let top = window.scrollY;

    // Apply global parallax translation to sections
    parallaxContents.forEach(content => {
        const rect = content.getBoundingClientRect();
        const elementCenter = rect.top + rect.height / 2;
        const viewportCenter = window.innerHeight / 2;
        const distance = elementCenter - viewportCenter;
        
        // translateY slowly pulls it up vs standard scroll
        content.style.transform = `translateY(${distance * 0.1}px)`;
    });

    sections.forEach(sec => {
        let offset = sec.offsetTop - 150;
        let height = sec.offsetHeight;
        let id = sec.getAttribute('id');

        if(top >= offset && top < offset + height) {
            navLinks.forEach(links => {
                links.classList.remove('active');
                let activeLink = document.querySelector('header nav a[href*=' + id + ']');
                if (activeLink) activeLink.classList.add('active');
            });
        }
    });

    let header = document.querySelector('header');
    if(header) header.classList.toggle('sticky', top > 100);
});
