/*


*/

// JavaScript Document

        // Coverflow functionality
        const items = document.querySelectorAll('.coverflow-item');
        const dotsContainer = document.getElementById('dots');
        const currentTitle = document.getElementById('current-title');
        const currentDescription = document.getElementById('current-description');
        const container = document.querySelector('.coverflow-container');
        const menuToggle = document.getElementById('menuToggle');
        const mainMenu = document.getElementById('mainMenu');
        let currentIndex = 3;
        let isAnimating = false;

        // Mobile menu toggle
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            mainMenu.classList.toggle('active');
        });

        // Close mobile menu when clicking on menu items (except external links)
        document.querySelectorAll('.menu-item:not(.external)').forEach(item => {
            item.addEventListener('click', (e) => {
                menuToggle.classList.remove('active');
                mainMenu.classList.remove('active');
            });
        });

        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!menuToggle.contains(e.target) && !mainMenu.contains(e.target)) {
                menuToggle.classList.remove('active');
                mainMenu.classList.remove('active');
            }
        });

        // Image data with titles and descriptions
        const imageData = [
            {
                title: "Sea Lore of King James His Era",
                comingSoon: true,
                description: "The 1609 shipwreck, Warwick's pirates, death of Sir Thomas Dale at sea, _____."
            },
            {
                title: "Four Jamestown Founders",
                comingSoon: true,
                description: "The complete, annotated writings of captains Gosnold, Archer, Percy, and Wingfield."
            },
            {
                title: "Putting Jamestown in Business",
                comingSoon: true,
                description: "Annotated writings of John Rolf, Thomas Dale, Ralph Hamor, and their colonial colleagues."
            },
            {
                title: "Frontiers of the Lower James River, Part One",
                comingSoon: false,
                description: "Frontiers preceding Jamestown, from the ice age until 1606."
            },
            {
                title: "Frontiers of the Lower James River, Part Two",
                comingSoon: true,
                description: "The frontiers of Jamestown's founding until 1619."
            },
            {
                title: "Four Elizabethan Seafaring Plays",
                comingSoon: true,
                description: "A collection of seafaring plays involving sailors, pirates, shipwrecks, and foreign lands, first performed in London during the Elizabethan era until as late as 1605."
            },
            {
                title: "Smith's Map of Virginia, Annotated",
                comingSoon: true,
                description: "A modern reprint of Captain John Smith's 1612 description and map of Virginia, annotated with new maps and diagrams."
            },
            {
                title: "Prehistoric Discoveries in Wayne County, Michigan",
                comingSoon: true,
                description: "Reprint of a rare and otherwise out-of-print work from 1911 about the discovery of Michigan tablets, along with related material pertaining to the mysterious Midwestern mounds and their contents."
            },
        ];

        // Create dots
        items.forEach((_, index) => {
            const dot = document.createElement('div');
            dot.className = 'dot';
            dot.onclick = () => goToIndex(index);
            dotsContainer.appendChild(dot);
        });

        const dots = document.querySelectorAll('.dot');
        let autoplayInterval = null;
        let isPlaying = true;
        const playIcon = document.querySelector('.play-icon');
        const pauseIcon = document.querySelector('.pause-icon');

        function updateCoverflow() {
            if (isAnimating) return;
            isAnimating = true;

            items.forEach((item, index) => {
                let offset = index - currentIndex;
                
                if (offset > items.length / 2) {
                    offset = offset - items.length;
                }
                else if (offset < -items.length / 2) {
                    offset = offset + items.length;
                }
                
                const absOffset = Math.abs(offset);
                const sign = Math.sign(offset);
                
                let translateX = offset * 220;
                let translateZ = -absOffset * 200;
                let rotateY = -sign * Math.min(absOffset * 40, 40);
                let opacity = 1 - (absOffset * 0.2);
                let scale = 1 - (absOffset * 0.1);

                if (absOffset > 3) {
                    opacity = 0;

                    translateX = sign * 800;
                }

                item.style.transform = `
                    translateX(${translateX}px) 
                    translateZ(${translateZ}px) 
                    rotateY(${rotateY}deg)
                    scale(${scale})
                `;
                item.style.opacity = opacity;
                item.style.zIndex = 100 - absOffset;

                item.classList.toggle('active', index === currentIndex);

                // "Coming Soon" ribbon on unreleased covers (flag set in imageData)
                const cover = item.querySelector('.cover');
                const wantsRibbon = !!(imageData[index] && imageData[index].comingSoon);
                let ribbon = cover.querySelector('.coming-soon-ribbon');
                if (wantsRibbon && !ribbon) {
                    ribbon = document.createElement('span');
                    ribbon.className = 'coming-soon-ribbon';
                    ribbon.setAttribute('aria-label', 'Coming soon');
                    ribbon.textContent = 'Coming Soon';
                    cover.appendChild(ribbon);
                } else if (!wantsRibbon && ribbon) {
                    ribbon.remove();
                }
            });

            dots.forEach((dot, index) => {
                dot.classList.toggle('active', index === currentIndex);
            });

            const currentData = imageData[currentIndex];
            currentTitle.textContent = currentData.title;
            currentDescription.textContent = currentData.description;
            
            currentTitle.style.animation = 'none';
            currentDescription.style.animation = 'none';
            setTimeout(() => {
                currentTitle.style.animation = 'fadeIn 0.6s forwards';
                currentDescription.style.animation = 'fadeIn 0.6s forwards';
            }, 10);

            setTimeout(() => {
                isAnimating = false;
            }, 600);
        }

        function navigate(direction) {
            if (isAnimating) return;
            
            currentIndex = currentIndex + direction;
            
            if (currentIndex < 0) {
                currentIndex = items.length - 1;
            } else if (currentIndex >= items.length) {
                currentIndex = 0;
            }
            
            updateCoverflow();
        }

        function goToIndex(index) {
            if (isAnimating || index === currentIndex) return;
            currentIndex = index;
            updateCoverflow();
        }

        // Keyboard navigation
        container.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') navigate(-1);
            if (e.key === 'ArrowRight') navigate(1);
        });

        // Click on items to select
        items.forEach((item, index) => {
            item.addEventListener('click', () => goToIndex(index));
        });

        // Touch/swipe support
        let touchStartX = 0;
        let touchEndX = 0;
        let touchStartY = 0;
        let touchEndY = 0;
        let isSwiping = false;

        container.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            touchStartY = e.changedTouches[0].screenY;
            isSwiping = true;
        }, { passive: true });

        container.addEventListener('touchmove', (e) => {
            if (!isSwiping) return;
            
            const currentX = e.changedTouches[0].screenX;
            const diff = currentX - touchStartX;
            
            if (Math.abs(diff) > 10) {
                e.preventDefault();
            }
        }, { passive: false });

        container.addEventListener('touchend', (e) => {
            if (!isSwiping) return;
            
            touchEndX = e.changedTouches[0].screenX;
            touchEndY = e.changedTouches[0].screenY;
            handleSwipe();
            isSwiping = false;
        }, { passive: true });

        function handleSwipe() {
            const swipeThreshold = 30;
            const diffX = touchStartX - touchEndX;
            const diffY = touchStartY - touchEndY;
            
            if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > swipeThreshold) {
                handleUserInteraction();
                
                if (diffX > 0) {
                    navigate(1);
                } else {
                    navigate(-1);
                }
            }
        }

        // Initialize images and reflections
        items.forEach((item, index) => {
            const img = item.querySelector('img');
            const reflection = item.querySelector('.reflection');
            
            img.onload = function() {

                this.parentElement.classList.remove('image-loading');
                reflection.style.setProperty('--bg-image', `url(${this.src})`);
                reflection.style.backgroundImage = `url(${this.src})`;
                reflection.style.backgroundSize = 'cover';
                reflection.style.backgroundPosition = 'center';
            };
            
            img.onerror = function() {
                this.parentElement.classList.add('image-loading');
            };
        });

        // Autoplay functionality
        function startAutoplay() {
            autoplayInterval = setInterval(() => {
                currentIndex = (currentIndex + 1) % items.length;
                updateCoverflow();
            }, 4000);
            isPlaying = true;
            playIcon.style.display = 'none';
            pauseIcon.style.display = 'block';
        }

        function stopAutoplay() {
            if (autoplayInterval) {
                clearInterval(autoplayInterval);
                autoplayInterval = null;
            }
            isPlaying = false;
            playIcon.style.display = 'block';
            pauseIcon.style.display = 'none';
        }

        function toggleAutoplay() {
            if (isPlaying) {
                stopAutoplay();
            } else {
                startAutoplay();
            }
        }

        function handleUserInteraction() {
            stopAutoplay();
        }

        // Add event listeners to stop autoplay on manual navigation
        items.forEach((item) => {
            item.addEventListener('click', handleUserInteraction);
        });

        document.querySelector('.nav-button.prev').addEventListener('click', handleUserInteraction);
        document.querySelector('.nav-button.next').addEventListener('click', handleUserInteraction);
        
        dots.forEach((dot) => {
            dot.addEventListener('click', handleUserInteraction);
        });

        container.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                handleUserInteraction();
            }
        });

        // Smooth scrolling and active menu item
        const sections = document.querySelectorAll('.section');
        const menuItems = document.querySelectorAll('.menu-item');
        const header = document.getElementById('header');
        const scrollToTopBtn = document.getElementById('scrollToTop');

        // Update active menu item on scroll
        function updateActiveMenuItem() {
            const scrollPosition = window.scrollY + 100;

            sections.forEach((section, index) => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.clientHeight;

                if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                    menuItems.forEach(item => {
                        if (!item.classList.contains('external')) {
                            item.classList.remove('active');
                        }
                    });
                    if (menuItems[index] && !menuItems[index].classList.contains('external')) {
                        menuItems[index].classList.add('active');
                    }
                }
            });

            // Header background on scroll
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }

            // Show/hide scroll to top button
            if (window.scrollY > 500) {
                scrollToTopBtn.classList.add('visible');
            } else {
                scrollToTopBtn.classList.remove('visible');
            }
        }

        window.addEventListener('scroll', updateActiveMenuItem);

        // Smooth scroll to section
        menuItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const targetId = item.getAttribute('href');
                
                // Check if it's an internal link (starts with #)
                if (targetId && targetId.startsWith('#')) {
                    e.preventDefault();
                    const targetSection = document.querySelector(targetId);
                    
                    if (targetSection) {
                        targetSection.scrollIntoView({ behavior: 'smooth' });
                    }
                }
                // External links will open normally in new tab
            });
        });

        // Logo click to scroll to top
        document.querySelector('.logo-container').addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });

        // Scroll to top button
        scrollToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });

        // Form submission: open the visitor's email app with the message
        // addressed to Greater Barrington Press (mailto).
        const CONTACT_EMAIL = 'bbray@newrivergenealogy.org';

        function handleSubmit(event) {
            event.preventDefault();
            const form = event.target;
            const name = form.elements['name'].value.trim();
            const email = form.elements['email'].value.trim();
            const subjectField = form.elements['subject'].value.trim();
            const message = form.elements['message'].value.trim();

            const subject = subjectField || ('Website message from ' + (name || 'a visitor'));
            const body = message + '\n\n--\n' + 'Name: ' + name + '\n' + 'Email: ' + email;
            const mailto = 'mailto:' + CONTACT_EMAIL
                + '?subject=' + encodeURIComponent(subject)
                + '&body=' + encodeURIComponent(body);

            const status = document.getElementById('formStatus');
            if (status) {
                status.textContent = 'Your email app should now open with your message addressed to ';
                const link = document.createElement('a');
                link.href = 'mailto:' + CONTACT_EMAIL;
                link.textContent = CONTACT_EMAIL;
                status.appendChild(link);
                status.appendChild(document.createTextNode('. If nothing opened, please email us directly at that address.'));
                status.hidden = false;
            }

            window.location.href = mailto;
        }

        // On This Day in History widget (data from on-this-day-data.js)
        (function initOnThisDay() {
            const heading = document.getElementById('otdHeading');
            const note = document.getElementById('otdNote');
            const entriesBox = document.getElementById('otdEntries');
            if (!heading || !entriesBox || typeof ON_THIS_DAY_ENTRIES === 'undefined') return;

            const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'];
            const DAYS_BEFORE = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
            const dayOfYear = (m, d) => DAYS_BEFORE[m - 1] + d; // leap day ignored; fine for nearest-date search

            // Group entries by month/day, in calendar order
            const byDate = new Map();
            ON_THIS_DAY_ENTRIES.forEach(e => {
                const key = e.month * 100 + e.day;
                if (!byDate.has(key)) byDate.set(key, { month: e.month, day: e.day, texts: [] });
                byDate.get(key).texts.push(e.text);
            });
            const dates = Array.from(byDate.values()).sort((a, b) => (a.month - b.month) || (a.day - b.day));
            if (!dates.length) return;

            const today = new Date();
            const todayMonth = today.getMonth() + 1;
            const todayDay = today.getDate();
            const todayLabel = MONTHS[todayMonth - 1] + ' ' + todayDay;
            const todayDoy = dayOfYear(todayMonth, todayDay);

            let index = dates.findIndex(d => d.month === todayMonth && d.day === todayDay);
            const exact = index !== -1;
            if (!exact) {
                let best = Infinity;
                dates.forEach((d, i) => {
                    const doy = dayOfYear(d.month, d.day);
                    const diff = Math.abs(doy - todayDoy);
                    const dist = Math.min(diff, 365 - diff);
                    const upcoming = doy >= todayDoy;
                    // nearest date; on a tie, prefer the upcoming one
                    if (dist < best || (dist === best && upcoming && index !== -1 && dayOfYear(dates[index].month, dates[index].day) < todayDoy)) {
                        best = dist;
                        index = i;
                    }
                });
            }
            const initialIndex = index;

            function render() {
                const d = dates[index];
                const label = MONTHS[d.month - 1] + ' ' + d.day;
                const isToday = d.month === todayMonth && d.day === todayDay;
                heading.textContent = (isToday ? 'On This Day \u2014 ' : 'From the Archive \u2014 ') + label;
                if (!exact && index === initialIndex && !isToday) {
                    note.textContent = 'No entry for ' + todayLabel + ' yet \u2014 showing the nearest date in the archive.';
                    note.hidden = false;
                } else {
                    note.hidden = true;
                }
                entriesBox.textContent = '';
                d.texts.forEach(t => {
                    const para = document.createElement('p');
                    para.className = 'otd-entry';
                    para.textContent = t;
                    entriesBox.appendChild(para);
                });
            }

            document.getElementById('otdPrev').addEventListener('click', () => {
                index = (index - 1 + dates.length) % dates.length;
                render();
            });
            document.getElementById('otdNext').addEventListener('click', () => {
                index = (index + 1) % dates.length;
                render();
            });
            const randomBtn = document.getElementById('otdRandom');
            if (randomBtn) randomBtn.addEventListener('click', () => {
                if (dates.length < 2) return;
                let next = index;
                while (next === index) next = Math.floor(Math.random() * dates.length);
                index = next;
                render();
            });

            render();
        })();


        // Initialize
        updateCoverflow();
        // (no autofocus on load, so no focus outline is drawn around the carousel)
        startAutoplay();
