if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      console.log('Registro do SW falhou (normal em dev).');
    });
  });
}


const btnGeo = document.getElementById('localizacao');
const btnMostrar = document.getElementById('mostrarMapa');
const btnSalvar = document.getElementById('salvarLocal');
const latSpan = document.getElementById('latitude');
const lonSpan = document.getElementById('longitude');
const latManual = document.getElementById('latManual');
const lonManual = document.getElementById('lonManual');
const mapaDiv = document.getElementById('mapa');
const nomeLocalInput = document.getElementById('nomeLocal');
const listaLocais = document.getElementById('listaLocais');


let db;
const req = indexedDB.open('roteiroDB', 1);

req.onupgradeneeded = (e) => {
  db = e.target.result;
  if (!db.objectStoreNames.contains('locais')) {
    db.createObjectStore('locais', { keyPath: 'id', autoIncrement: true });
  }
};

req.onsuccess = (e) => {
  db = e.target.result;
  listarLocais();
};

req.onerror = (e) => {
  console.error('Erro IndexedDB:', e);
  alert('Erro ao abrir IndexedDB. Veja console.');
};

//  funções DB 
//SALVAR
function salvarNoDB(obj) {
  if (!db) return;
  const tx = db.transaction('locais', 'readwrite');
  tx.objectStore('locais').add(obj);
  tx.oncomplete = () => listarLocais();
  tx.onerror = (ev) => console.error('Erro salvar DB:', ev);
}
//LISTAR
function listarLocais() {
  listaLocais.innerHTML = '';
  if (!db) return;
  const tx = db.transaction('locais', 'readonly');
  const store = tx.objectStore('locais');
  store.openCursor().onsuccess = (e) => {
    const cursor = e.target.result;
    if (cursor) {
      const item = cursor.value;
      const li = document.createElement('li');
      li.innerHTML = `
        <div class="conteudo">
          <p><strong>${escapeHtml(item.nome)}</strong></p>
          <p>Lat: ${Number(item.lat).toFixed(6)} | Lon: ${Number(item.lon).toFixed(6)}</p>
          <iframe width="100%" height="200" style="border:0; border-radius:10px;"
            src="https://www.google.com/maps?q=${item.lat},${item.lon}&z=15&output=embed"></iframe>
          <button class="botao" style="margin-top:8px;" data-id="${item.id}">Remover</button>
        </div>
      `;
 // REMOVER
      li.querySelector('button').addEventListener('click', (ev) => {
        remover(Number(ev.target.dataset.id));
      });
      listaLocais.appendChild(li);
      cursor.continue();
    }
  };
}

function remover(id) {
  if (!db) return;
  const tx = db.transaction('locais', 'readwrite');
  tx.objectStore('locais').delete(id);
  tx.oncomplete = () => listarLocais();
}

// util simples para escapar HTML
function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/[&<>"']/g, function (m) {
    return ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[m];
  });
}

// mostrar mapa 
function mostrarMapa(lat, lon) {
  mapaDiv.innerHTML = `<iframe width="100%" height="350" style="border:0;border-radius:8px;"
    src="https://www.google.com/maps?q=${lat},${lon}&z=15&output=embed" loading="lazy"></iframe>`;
}

// eventos
btnGeo.addEventListener('click', () => {
  if (!navigator.geolocation) {
    alert('Geolocalização não suportada neste navegador.');
    return;
  }
  navigator.geolocation.getCurrentPosition((pos) => {
    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;
    latSpan.textContent = lat.toFixed(6);
    lonSpan.textContent = lon.toFixed(6);
    mostrarMapa(lat, lon);
  }, (err) => {
    alert('Erro ao obter localização: ' + (err.message || err.code));
  }, { enableHighAccuracy: true, timeout: 10000 });
});

btnMostrar.addEventListener('click', () => {
  const lat = parseFloat(latManual.value);
  const lon = parseFloat(lonManual.value);
  if (isNaN(lat) || isNaN(lon)) {
    alert('Insira lat/lon válidos.');
    return;
  }
  latSpan.textContent = lat.toFixed(6);
  lonSpan.textContent = lon.toFixed(6);
  mostrarMapa(lat, lon);
});

btnSalvar.addEventListener('click', () => {
  const nome = nomeLocalInput.value.trim();
  const lat = parseFloat(latSpan.textContent);
  const lon = parseFloat(lonSpan.textContent);
  if (!nome) { alert('Digite o nome do local.'); return; }
  if (isNaN(lat) || isNaN(lon)) { alert('Capture ou informe coordenadas antes de salvar.'); return; }
  salvarNoDB({ nome, lat, lon, created: new Date().toISOString() });
  nomeLocalInput.value = '';
});
