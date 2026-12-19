    (function () {
      const PRODUCTS = [
        {id: 'ninja-pen-holder', name: 'Ninja Pen Holder', "desc": "A crouching ninja balances your pen across both hands.", "photo": "media/ninja-pen-holder.png", "category": "3d-models"},
        {id: 'grim-reaper-pen-holder', name: 'Grim Reaper Pen Holder', "desc": "A hooded figure with skeletal hands holds your favourite pen.", "photo": "media/grim-reaper-pen-holder.png", "category": "3d-models"},
        {id: 'batman-display-mask', name: 'Batman Display Mask', "desc": "A black bat cowl with pointed ears and a sculpted brow.", "photo": "media/batman-display-mask.png", "category": "3d-models"},
        {id: 'mjolnir-display-hammer', name: 'Mjolnir Display Hammer', "desc": "Thor’s hammer with a silver-toned head, patterned edges and a wrapped handle.", "photo": "media/mjolnir-display-hammer.png", "category": "3d-models"},
        {id: 'iron-man-display-helmet', name: 'Iron Man Display Helmet', "desc": "A red and gold helmet with a sculpted faceplate for your display shelf.", "photo": "media/iron-man-display-helmet.png", "category": "3d-models"},
        {id: 'digital-sundial', name: 'Digital Sundial', "desc": "A slotted cylinder that projects the time in dots of sunlight.", "photo": "media/digital-sundial.png", "category": "3d-models"},
        {id: 'ballerina-jewellery-stand', name: 'Ballerina Jewellery Stand', "desc": "Hang necklaces, bracelets and rings from a dancer’s outstretched arms and raised leg.", "photo": "media/ballerina-jewellery-stand.png", "category": "3d-models"},
        {id: 'puppy-cable-protector', name: 'Puppy Cable Protector', "desc": "A little orange dog that hugs the end of a charging cable.", "photo": "media/puppy-cable-protector.png", "category": "3d-models"},
        {
          id: 'lithophane-frame',
          name: 'Custom 3D Photo Lithophane',
          category: '3d-models',

          availability: 'Made to order',
          shape: 'lithophane',
          has3d: true,
          desc: 'Backlit 3D-printed relief frame sculpted from your favorite portrait photo with a warm-glow stand.'
        },
        {
          id: 'pip-mini-bot',
          name: 'Pip Assistive Mini Bot',
          category: 'mini-bots',
          photo: 'media/pip.png',
          availability: 'Made to order',
          shape: 'pip',
          has3d: true,
          desc: 'A pocket-sized desk companion with a white shell and expressive blue eyes.'
        },
        {
          id: 'initial-keychain',
          name: 'Initial & Name Keychain',
          category: 'keychains',
          photo: 'media/initial-keychain.png',
          availability: 'Made to order',
          desc: 'Your name in raised white script across a bold initial.'
        },
        {
          id: 'snowflake-keychain',
          name: 'Snowflake Name Keychain',
          category: 'keychains',
          photo: 'media/snowflake-keychain.png',
          availability: 'Made to order',
          desc: 'A bow and two snowflakes frame your name in a circular cutout.'
        },
        {
          id: 'hex-planter',
          name: 'Faceted Desk Planter 3D',
          category: '3d-models',

          availability: 'Made to order',
          shape: 'planter',
          has3d: true,
          desc: 'Geometric succulent planter with hidden drip tray, printed in matte PLA.'
        },
      ];

      let activeCategory = 'all';
      let searchQuery = '';
      let sortOrder = 'featured';
      let cart = [];
      let activeProduct = null;
      const defaultFinish = document.querySelector('.color-opt').dataset;
      let selectedColor = { name: defaultFinish.colorName, hex: defaultFinish.colorHex };
      const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Safe storage helpers
      try {
        const saved = sessionStorage.getItem('kuyavan_cart');
        if (saved) cart = JSON.parse(saved);
      } catch (e) {}

      function saveCart() {
        try {
          sessionStorage.setItem('kuyavan_cart', JSON.stringify(cart));
        } catch (e) {}
      }

      // -------------------------------------------------------------------
      // 1. CURTAIN OPENING INTRO
      // -------------------------------------------------------------------
      const introEl = document.getElementById('curtain-intro');
      const skipIntroBtn = document.getElementById('skip-intro-btn');

      const opening = introEl.querySelector('video');
      let timer;
      function finish(){
        if (!introEl.open) return;
        clearTimeout(timer);
        opening.pause();
        introEl.classList.add('leaving');
        setTimeout(() => {
          introEl.close();

        }, 420);
      }
      function startIntro(){

        introEl.classList.remove('leaving');
        introEl.showModal();
        opening.currentTime = 0;
        timer = setTimeout(finish, 9500);
        opening.play().catch(finish);
      }
      opening.onended = opening.onerror = skipIntroBtn.onclick = finish;
      introEl.oncancel = e => { e.preventDefault(); finish(); };
      if (!prefersReducedMotion) startIntro();
      const previews = [];

      function buildMeshForShape(shape, hexColor) {
        const group = new THREE.Group();
        const mat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(hexColor),
          roughness: 0.35,
          metalness: 0.15
        });
        const darkMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#382E2A'),
          roughness: 0.5,
          metalness: 0.2
        });

        if (shape === 'pip') {
          const screen = new THREE.MeshStandardMaterial({color:0x06080e,roughness:.24});
          const cyan = new THREE.MeshBasicMaterial({color:0x00eaff});
          const hinge = new THREE.MeshStandardMaterial({color:0x58585b,metalness:.62});
          mat.roughness=.72;
          mat.metalness=0;
          function block(x,y,z,w,h,d,r,material=mat,angle=0){
            const geo=new THREE.BoxGeometry(w,h,d,12,12,8);
            const {position,normal}=geo.attributes;
            const limit=new THREE.Vector3(w/2-r,h/2-r,d/2-r);
            const low=limit.clone().negate();
            const v=new THREE.Vector3(), core=new THREE.Vector3();
            for(let i=0;i<position.count;i++){
              v.fromBufferAttribute(position,i);
              core.copy(v).clamp(low,limit);
              v.sub(core).normalize();
              normal.setXYZ(i,v.x,v.y,v.z);
              v.multiplyScalar(r).add(core);
              position.setXYZ(i,v.x,v.y,v.z);
            }
            const mesh=new THREE.Mesh(geo,material);
            mesh.position.set(x,y,z);
            mesh.rotation.z=angle;
            group.add(mesh);
          }
          // Pip's display and chin share a single square enclosure.
          block(0,.34,0,1.56,1.56,.78,.095);
          block(0,.43,.391,1.12,.92,.06,.029,screen);
          block(0,.43,.42,1.01,.79,.016,.007,new THREE.MeshBasicMaterial({color:0x050c18}));
          for(const side of [-1,1]){
            block(side*.242,.44,.378,.166,.254,.14,.057,cyan);
            block(side*.814,.24,0,.16,.35,.36,.065);
            block(side*.35,-.51,0,.18,.19,.21,.035,hinge);
            block(side*.35,-.77,0,.215,.55,.26,.044);
            block(side*.35,-1.045,.092,.38,.19,.52,.047);
          }
          const mouth=new THREE.Mesh(new THREE.TorusGeometry(.092,.023,12,32,Math.PI),cyan);
          mouth.rotation.z=Math.PI;
          mouth.position.set(0,.365,.444);
          group.add(mouth);
          for(let i=0;i<3;i++) block(.27+i*.108,-.216,.4,.072,.045,.046,.018);
          // Raised hand beside the screen and a relaxed opposite arm.
          block(-.98,.058,.08,.19,.53,.22,.047,mat,-.63);
          block(-.96,.055,.237,.18,.52,.185,.044,mat,-.72);
          block(-.785,.294,.31,.215,.245,.21,.052);
          block(-.701,.406,.36,.235,.092,.133,.037);
          block(-.687,.267,.36,.164,.079,.123,.036);
          block(.945,-.005,.035,.194,.61,.22,.049,mat,.39);
          block(1.042,-.337,.089,.225,.204,.223,.045,mat,.3);
          for(let i=0;i<3;i++) block(.98+i*.079,-.451,.108,.057,.133,.105,.025,mat,.3);
          group.rotation.set(.03,-.23,.075);
        } else if (shape === 'bot') {
          const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 0.9), mat);
          body.position.y = -0.2;
          const head = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.8), mat);
          head.position.y = 0.72;
          const visor = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.32, 0.08), darkMat);
          visor.position.set(0, 0.72, 0.41);
          const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.35, 12), darkMat);
          antenna.position.y = 1.2;
          group.add(body, head, visor, antenna);
        } else if (shape === 'keychain') {
          const plate = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.75, 0.22), mat);
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 12, 24), darkMat);
          ring.position.set(-1.05, 0, 0);
          group.add(plate, ring);
        } else if (shape === 'planter') {
          const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.62, 1.15, 6), mat);
          const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.85, 0.12, 6), mat);
          rim.position.y = 0.6;
          group.add(cup, rim);
        } else if (shape === 'lithophane') {
          const frame = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.65, 0.16), darkMat);
          const plate = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.45, 0.18), mat);
          const stand = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.55), darkMat);
          stand.position.y = -0.82;
          group.add(frame, plate, stand);
        } else {
          const base = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.35, 0.85), mat);
          const slot1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.45, 0.3), darkMat);
          slot1.position.set(-0.4, 0.25, 0);
          const slot2 = slot1.clone();
          slot2.position.set(0.4, 0.25, 0);
          group.add(base, slot1, slot2);
        }
        const bounds = new THREE.Box3().setFromObject(group);
        const center = bounds.getCenter(new THREE.Vector3());
        group.children.forEach(part => part.position.sub(center));
        group.scale.setScalar((shape === "pip" ? 2.5 : 1.85) / bounds.getSize(new THREE.Vector3()).length());
        return group;
      }

      function mountThreePreview(canvas, shape, hexColor, interactive) {
        if (typeof THREE === 'undefined' || !canvas) return null;
        try {
          const width = canvas.clientWidth || 300;
          const height = canvas.clientHeight || 220;
          const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
          renderer.setSize(width, height, false);
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

          const scene = new THREE.Scene();
          const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
          camera.position.set(0, 0.6, 3.6);
          camera.lookAt(0, 0.1, 0);

          const amb = new THREE.AmbientLight(0xffffff, 0.7);
          const key = new THREE.DirectionalLight(0xffffff, 0.9);
          key.position.set(3, 5, 4);
          const rim = new THREE.DirectionalLight(shape === 'planter' ? 0xffffff : 0xff5722, 0.45);
          rim.position.set(-3, 2, -3);
          scene.add(amb, key, rim);

          let mesh = buildMeshForShape(shape, hexColor);
          scene.add(mesh);

          const resize = new ResizeObserver(() => {
            if (!canvas.clientHeight) return;
            const aspect = canvas.clientWidth / canvas.clientHeight;
            camera.aspect = aspect;
            camera.fov = 2 * Math.atan(Math.tan(Math.PI / 9) / Math.min(1, aspect)) * 180 / Math.PI;
            camera.updateProjectionMatrix();
            renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
          });
          resize.observe(canvas);
          let isDragging = false;
          let prevX = 0;
          let prevY = 0;

          if (interactive) {
            canvas.onpointerdown = (e) => { canvas.setPointerCapture(e.pointerId);
              isDragging = true;
              prevX = e.clientX;
              prevY = e.clientY;
            };
            canvas.onlostpointercapture = () => { isDragging = false; };
            canvas.onpointermove = (e) => {
              if (!visible) return;
            if (!isDragging) return;
              const dx = e.clientX - prevX;
              const dy = e.clientY - prevY;
              prevX = e.clientX;
              prevY = e.clientY;
              mesh.rotation.y += dx * 0.01;
              mesh.rotation.x += dy * 0.01;
            };
          }

          let rafId = null;
          let visible = true;
          const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
          observer.observe(canvas);
          function animate() {
            rafId = requestAnimationFrame(animate);
            if (!visible) return;
            if (!isDragging && !prefersReducedMotion) {
              if(shape==='pip') mesh.rotation.y += .0015*Math.cos(performance.now()*.00075);
              else mesh.rotation.y += 0.005;
            }
            renderer.render(scene, camera);
          }
          animate();

          return {
            setColor(newHex) {
              const orientation = mesh.rotation.clone();
              scene.remove(mesh);
              mesh.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
              mesh = buildMeshForShape(shape, newHex);
              mesh.rotation.copy(orientation);
              scene.add(mesh);
            },
            rotate(delta) { mesh.rotation.y += delta; },
            zoom(delta) { camera.position.z = Math.max(2.0, Math.min(6.0, camera.position.z + delta)); },
            reset() { camera.position.set(0, 0.6, 3.6); mesh.rotation.set(0, 0, 0); },
            destroy() { observer.disconnect(); resize.disconnect(); if (rafId) cancelAnimationFrame(rafId); scene.traverse(o => {o.geometry?.dispose(); o.material?.dispose();}); renderer.dispose(); }
          };
        } catch (err) {
          return null;
        }
      }

      // -------------------------------------------------------------------
      // 4. CATALOG RENDERING & FILTERING
      // -------------------------------------------------------------------
      const productGrid = document.getElementById('product-grid');
      const catalogEmpty = document.getElementById('catalog-empty');
      const catalogCount = document.getElementById('catalog-count');

      function quoteURL(details) {
        return 'https://wa.me/919043183087?text=' + encodeURIComponent('Hi Kuyavan Labs, could I get a quote for the following?\n' + details);
      }

      function renderCatalog() {
        let list = PRODUCTS.filter((p) => {
          const matchCat = activeCategory === 'all' || p.category === activeCategory;
          const q = searchQuery.trim().toLowerCase();
          const matchSearch = !q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q);
          return matchCat && matchSearch;
        });

        if (sortOrder !== 'featured') list.sort((a,b) => a.name.localeCompare(b.name) * (sortOrder === 'az' ? 1 : -1));




        catalogCount.textContent = `Showing ${list.length} item${list.length === 1 ? '' : 's'}`;
        previews.splice(0).forEach(view => view?.destroy());
        productGrid.innerHTML = '';

        if (list.length === 0) {
          catalogEmpty.hidden = false;
          return;
        }
        catalogEmpty.hidden = true;

        list.forEach((product) => {
          const isFeatured = product.id === 'lithophane-frame' || product.id === 'pip-mini-bot';
          const cardBg = isFeatured ? 'bg-light-primary-container' : 'bg-warm-white';
          const card = document.createElement('article');
          card.setAttribute('data-component-id', 'card-action');
          card.setAttribute('data-component-type', 'card');
          card.setAttribute('data-component-variant', 'action');
          card.className = `h-full flex flex-col justify-between gap-gutter-md p-gutter-lg rounded-lg ${cardBg} text-light-on-surface border border-outline-warm`;

          const quote = quoteURL(product.name);
          if (product.photo) {


            card.innerHTML = `
              <button class="photo-preview" aria-label="Enlarge ${product.name}">
                <img loading="lazy" src="${product.photo}" alt="${product.name}">
                <span aria-hidden="true">↗</span>
              </button>
              <h3 class="font-headline text-title-lg">${product.name}</h3>
              <p class="font-body text-body-md">${product.desc}</p>
              <a class="quote-link" href="${quote}" target="_blank" rel="noopener">Get a quote on WhatsApp ↗</a>`;
            card.querySelector('button').onclick = () => {
              const viewer = document.querySelector('#photo-viewer');
              viewer.querySelector('img').src = product.photo;
              viewer.querySelector('img').alt = product.name;
              viewer.querySelector('h3').textContent = product.name;
              viewer.querySelector('a').href = quote;
              viewer.showModal();
            };
            if(product.has3d){
              const inspect = document.createElement('button');
              inspect.dataset.openProduct = product.id;
              inspect.textContent = 'Customize & inspect 3D';
              card.querySelector('a').before(inspect);
            }
            productGrid.appendChild(card);
            if(product.shape==='pip'){
              const photo=card.querySelector('.photo-preview');
              const stage=document.createElement('div');
              stage.className='pip-stage';
              stage.innerHTML='<canvas aria-label="Pip in 3D. Drag to rotate."></canvas><span>Drag to rotate</span>';
              card.prepend(stage);
              const preview=mountThreePreview(stage.querySelector('canvas'),'pip','#FAFAF8',true);
              if(preview){
                previews.push(preview);
                photo.className='pip-photo';
                photo.querySelector('span').textContent='View original photo ↗';
              } else stage.remove();
            }
            return;
          }

          card.innerHTML = `
            <div class="flex flex-col gap-gutter-md">
              <div class="relative w-full h-48 rounded-md bg-warm-cream overflow-hidden border border-outline-warm">
                <canvas data-product-canvas="${product.id}" class="w-full h-full block cursor-grab active:cursor-grabbing"></canvas>
                <span class="absolute top-2.5 left-2.5 px-gutter-sm py-gutter-xs rounded-full bg-workshop-lime text-on-workshop-lime font-mono text-label-sm border border-outline-warm">${product.availability}</span>
                <span class="absolute bottom-2.5 right-2.5 px-gutter-sm py-gutter-xs rounded-full bg-light-surface/95 text-cyan-ink font-mono text-label-sm border border-outline-warm">3D Preview</span>
              </div>
              <header class="flex items-start justify-between gap-gutter-sm">
                <h3 class="font-headline text-title-lg text-light-on-surface">${product.name}</h3>

              </header>
              <p class="font-body text-body-md text-light-on-surface-variant">${product.desc}</p>
            </div>
            <footer class="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-warm">
              <button
                type="button"
                data-open-product="${product.id}"
                class="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-ink"
              >
                <span class="material-symbols-outlined text-title-md" aria-hidden="true">3d_rotation</span>
                <span>Customize &amp; inspect 3D</span>
              </button>
            </footer>
            <a class="quote-link" href="${quote}" target="_blank" rel="noopener">Get a quote on WhatsApp ↗</a>
          `;
          productGrid.appendChild(card);

          const canvas = card.querySelector(`canvas[data-product-canvas="${product.id}"]`);
          previews.push(mountThreePreview(canvas, product.shape, defaultFinish.colorHex, true));
        });
      }

      const enquiry = document.querySelector('#enquiry');
      const choices = enquiry.querySelector('fieldset');
      for (const product of PRODUCTS) {
        const label = document.createElement('label');
        const option = document.createElement('input');
        option.type = 'checkbox';
        option.name = 'product';
        option.value = product.id;
        label.append(option, product.name);
        choices.append(label);
      }
      let lastRequest, enquiryId;
      enquiry.onsubmit = async event => {
        event.preventDefault();
        const data = new FormData(enquiry);
        const status = enquiry.querySelector('[role=status]');
        const products = data.getAll('product');
        const customer = data.get('customer').trim();
        const city = data.get('city').trim();
        const phone = data.get('phone').replace(/[ ()-]/g, '');
        if (!products.length) {
          status.textContent = 'Select at least one product.';
          choices.querySelector('input').focus();
          return;
        }
        if (!customer || !city || !/^\+?[0-9]{10,15}$/.test(phone)) {
          status.textContent = 'Check your name, city and phone number (10–15 digits).';
          return;
        }
        const details = {customer, phone, city, products, notes:data.get('notes')};
        const request = JSON.stringify(details);
        if (request !== lastRequest) {
          enquiryId = Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2,'0')).join('');
          lastRequest = request;
        }
        status.textContent = 'Sending your enquiry…';
        enquiry.querySelector('button').disabled = true;
        try {
          const result = await fetch('/api/enquiries', {
            method:'POST', headers:{'Content-Type':'application/json'},
            body:JSON.stringify({...details, reference:enquiryId}), signal:AbortSignal.timeout(15000)
          });
          if (!result.ok || (await result.json()).reference !== enquiryId) throw Error();
          status.textContent = 'Thanks, ' + customer + '. We received your enquiry and will contact you about your quote.';
          enquiry.reset();
          lastRequest = null;
        } catch {
          status.textContent = 'We couldn’t confirm your enquiry. Please retry or contact us on WhatsApp.';
        } finally {
          enquiry.querySelector('button').disabled = false;
        }
      };

      // Category tabs & buttons
      function setCategory(cat) {
        activeCategory = cat;
        document.querySelectorAll('.cat-tab').forEach((btn) => {
          const isActive = btn.getAttribute('data-cat-tab') === cat;
          btn.className = isActive
            ? 'cat-tab px-gutter-md py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change'
            : 'cat-tab px-gutter-md py-gutter-sm rounded-full border border-outline-warm bg-warm-white text-light-on-surface font-label text-label-lg hover:border-cyan-ink transition-colors duration-state-change';
        });
        renderCatalog();
      }

      document.querySelectorAll('.cat-tab').forEach((btn) => {
        btn.addEventListener('click', () => setCategory(btn.getAttribute('data-cat-tab')));
      });

      document.querySelectorAll('[data-filter-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          setCategory(btn.getAttribute('data-filter-cat'));
          document.getElementById('shop').scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
      });

      document.getElementById('catalog-search').addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderCatalog();
      });

      document.getElementById('catalog-sort').addEventListener('change', (e) => {
        sortOrder = e.target.value;
        renderCatalog();
      });

      document.getElementById('reset-filters-btn').addEventListener('click', () => {
        searchQuery = '';
        document.getElementById('catalog-search').value = '';
        setCategory('all');
      });

      // -------------------------------------------------------------------
      // 5. PRODUCT DETAIL & 3D CUSTOMIZER MODAL
      // -------------------------------------------------------------------
      const modal = document.getElementById('product-modal');
      const customTextWrap = document.getElementById('modal-custom-text-wrap');
      const customTextInput = document.getElementById('modal-custom-text');
      const keychainBadge = document.getElementById('modal-keychain-preview');
      let modalViewer = null;

      function usesFixedFinish(product) {
        return product.shape === 'lithophane' || product.shape === 'pip';
      }

      function updateQuote(){
        if(!activeProduct) return;
        const text = customTextInput.value.trim();
        document.querySelector('#modal-quote').href = quoteURL(activeProduct.name + (usesFixedFinish(activeProduct) ? '' : ' • ' + selectedColor.name) + (text ? ' • Text: ' + text : ''));
      }
      customTextInput.addEventListener('input',updateQuote);
      document.querySelector('#modal-color-options').addEventListener('click',updateQuote);
      function openProductModal(productId) {
        activeProduct = PRODUCTS.find((p) => p.id === productId);
        if (!activeProduct) return;

        document.getElementById('modal-product-title').textContent = activeProduct.name;

        document.getElementById('modal-product-desc').textContent = activeProduct.desc;
        document.getElementById('modal-availability').textContent = activeProduct.availability;

        const fixedFinish = usesFixedFinish(activeProduct);
        document.getElementById('modal-finish').hidden = fixedFinish;
        document.getElementById('modal-note-wrap').hidden = fixedFinish;
        const isKeychain = activeProduct.category === 'keychains';
        customTextWrap.hidden = !isKeychain;
        keychainBadge.hidden = !isKeychain;
        customTextInput.value = isKeychain ? 'KUYAVAN' : '';
        keychainBadge.textContent = isKeychain ? 'TAG: KUYAVAN' : '';
        updateQuote();

        modal.hidden = false;
        if (modalViewer) { modalViewer.destroy(); modalViewer=null; }
        document.getElementById('modal-3d-canvas-wrap').classList.toggle('pip-view', activeProduct.shape === 'pip');
        modalViewer = mountThreePreview(
          document.getElementById('modal-3d-canvas'),
          activeProduct.shape,
          fixedFinish ? '#FAFAF8' : selectedColor.hex,
          true
        );
      }

      document.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-open-product]');
        if (btn) openProductModal(btn.getAttribute('data-open-product'));
      });

      document.getElementById('close-modal-btn').addEventListener('click', () => {
        modal.hidden = true;
        if (modalViewer) { modalViewer.destroy(); modalViewer = null; }
      });

      document.querySelectorAll('.color-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedColor = {
            name: btn.getAttribute('data-color-name'),
            hex: btn.getAttribute('data-color-hex')
          };
          document.querySelectorAll('.color-opt').forEach((b) => {
            const active = b === btn;
            b.className = active
              ? 'color-opt px-gutter-md py-gutter-xs rounded-full border border-cyan-ink bg-light-primary-container text-light-on-primary-container font-label text-label-lg'
              : 'color-opt px-gutter-md py-gutter-xs rounded-full border border-outline-warm bg-warm-cream text-light-on-surface font-label text-label-lg';
          });
          if (modalViewer) modalViewer.setColor(selectedColor.hex);
        });
      });

      customTextInput.addEventListener('input', (e) => {
        keychainBadge.textContent = `TAG: ${e.target.value.trim() || 'NONE'}`;
      });

      document.getElementById('modal-rot-left').addEventListener('click', () => modalViewer && modalViewer.rotate(-0.4));
      document.getElementById('modal-rot-right').addEventListener('click', () => modalViewer && modalViewer.rotate(0.4));
      document.getElementById('modal-zoom-in').addEventListener('click', () => modalViewer && modalViewer.zoom(-0.4));
      document.getElementById('modal-zoom-out').addEventListener('click', () => modalViewer && modalViewer.zoom(0.4));
      document.getElementById('modal-reset-cam').addEventListener('click', () => modalViewer && modalViewer.reset());

      // 6. CART DRAWER & CHECKOUT HANDOFF
      // -------------------------------------------------------------------
      const cartDrawer = document.getElementById('cart-drawer');
      const cartItemsEl = document.getElementById('cart-items');
      const cartCountBadge = document.getElementById('cart-count-badge');

      const checkoutBox = document.getElementById('checkout-handoff-box');

      function renderCart() {
        document.getElementById('receipt').textContent = '';
        checkoutBox.hidden = true;
        document.getElementById('start-checkout-btn').hidden = !cart.length;
        const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
        const link = document.querySelector('#cart-quote');
        link.hidden = !cart.length;
        link.href = quoteURL(cart.map(i => i.qty + ' × ' + i.name + ' • ' + i.color + (i.customText ? ' • Text: ' + i.customText : '')).join('\n'));
        cartCountBadge.querySelector('span').textContent = String(totalItems);

        document.getElementById('start-checkout-btn').disabled = totalItems === 0;

        if (cart.length === 0) {
          cartItemsEl.innerHTML = '<p class="font-body text-body-md text-light-on-surface-variant">Your cart is empty. Pick a 3D model, keychain, or mini bot to get started.</p>';
          checkoutBox.hidden = true;
          return;
        }

        cartItemsEl.innerHTML = '';
        cart.forEach((item, idx) => {
          const row = document.createElement('div');
          row.className = 'p-gutter-md rounded-md bg-warm-white border border-outline-warm flex flex-col gap-gutter-sm';
          row.innerHTML = `
            <div class="flex items-start justify-between gap-gutter-sm">
              <div>
                <h3 class="font-title text-title-md text-light-on-surface">${item.name}</h3>
                <p class="font-mono text-label-sm text-light-on-surface-variant">${item.color}${item.customText ? ' • Text: ' + item.customText.replaceAll('&','&amp;').replaceAll('<','&lt;') : ''}</p>
              </div>
              <button type="button" data-remove-idx="${idx}" aria-label="Remove item" class="text-light-on-surface-variant hover:text-error">
                <span class="material-symbols-outlined text-title-md" aria-hidden="true">delete</span>
              </button>
            </div>
            <div class="flex items-center justify-between">
              <div class="inline-flex items-center gap-gutter-xs">
                <button type="button" data-qty-delta="-1" data-qty-idx="${idx}" aria-label="Decrease quantity" class="w-8 h-8 rounded-full border border-outline-warm bg-light-surface text-light-on-surface">-</button>
                <span class="w-8 text-center font-mono text-mono-md tabular-nums">${item.qty}</span>
                <button type="button" data-qty-delta="1" data-qty-idx="${idx}" aria-label="Increase quantity" class="w-8 h-8 rounded-full border border-outline-warm bg-light-surface text-light-on-surface">+</button>
              </div>

            </div>
          `;
          cartItemsEl.appendChild(row);
        });
      }

      document.getElementById('modal-add-to-cart').addEventListener('click', () => {
        if (!activeProduct) return;
        const customText = activeProduct.category === 'keychains' ? customTextInput.value.trim() : '';
        const existing = cart.find((i) => i.id === activeProduct.id && i.color === selectedColor.name && i.customText === customText);
        if (existing) {
          existing.qty += 1;
        } else {
          cart.push({
            id: activeProduct.id,
            name: activeProduct.name,

            color: selectedColor.name,
            customText,
            qty: 1
          });
        }
        saveCart();
        renderCart();
        modal.hidden = true;
        if (modalViewer) { modalViewer.destroy(); modalViewer = null; }
        cartDrawer.hidden = false;
      });

      cartItemsEl.addEventListener('click', (e) => {
        const rem = e.target.closest('[data-remove-idx]');
        if (rem) {
          cart.splice(Number(rem.getAttribute('data-remove-idx')), 1);
          saveCart();
          renderCart();
          return;
        }
        const qtyBtn = e.target.closest('[data-qty-idx]');
        if (qtyBtn) {
          const idx = Number(qtyBtn.getAttribute('data-qty-idx'));
          const delta = Number(qtyBtn.getAttribute('data-qty-delta'));
          cart[idx].qty += delta;
          if (cart[idx].qty <= 0) cart.splice(idx, 1);
          saveCart();
          renderCart();
        }
      });

      document.getElementById('open-cart-btn').addEventListener('click', () => { cartDrawer.hidden = false; });
      document.getElementById('close-cart-btn').addEventListener('click', () => { cartDrawer.hidden = true; });
      const bookButton = document.getElementById('start-checkout-btn');
      bookButton.onclick = () => {
        bookButton.hidden = true;
        checkoutBox.hidden = false;
        checkoutBox.elements.customer.focus();
      };
      let previous, reference;
      checkoutBox.onsubmit = async event => {
        event.preventDefault();
        const info = Object.fromEntries(new FormData(checkoutBox));
        const error = checkoutBox.querySelector('[role=alert]');
        info.phone = info.phone.replaceAll(' ', '');
        if (!/^\+?\d{10,15}$/.test(info.phone) || !info.customer.trim() || !info.city.trim()) {
          error.textContent = 'Check your name, city and phone number (10–15 digits).';
          return;
        }
        const payload = JSON.stringify({ ...info, items:cart });
        if (payload !== previous) {
          reference = crypto.randomUUID().replaceAll('-', '');
          previous = payload;
        }
        error.textContent = 'Saving your booking…';
        cartDrawer.inert = true;
        try {
          const response = await fetch('/api/bookings', { method:'POST', headers:{'Content-Type':'application/json'},
            body:JSON.stringify({...info, items:cart, reference}), signal:AbortSignal.timeout(15000) });
          if (!response.ok || (await response.json()).reference !== reference) throw Error();
          cart = [];
          saveCart();
          renderCart();
          checkoutBox.reset();
          error.textContent = '';
          cartItemsEl.textContent = 'Booking received. We’ll contact you to confirm the details.';
          document.getElementById('receipt').textContent = 'Booking ID: ' + reference;
          previous = null;
        } catch {
          error.textContent = 'Booking unconfirmed. Retry or contact us on WhatsApp.';
        } finally { cartDrawer.inert = false; }
      };

      // Mobile menu toggle
      document.querySelectorAll('#mobile-menu a').forEach(link => link.onclick = () => {mobileMenu.hidden=true; mobileMenuBtn.setAttribute('aria-expanded','false');});
      const mobileMenuBtn = document.getElementById('mobile-menu-btn');
      const mobileMenu = document.getElementById('mobile-menu');
      mobileMenuBtn.addEventListener('click', () => {
        const open = mobileMenu.hidden;
        mobileMenu.hidden = !open;
        mobileMenuBtn.setAttribute('aria-expanded', String(open));
      });

      renderCatalog();
      renderCart();
    })();
  
