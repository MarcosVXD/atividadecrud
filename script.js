
let favoritos = JSON.parse(localStorage.getItem('meusFavoritos')) || [];
let filmeAtual = ""; 
let indexEditando = null; 

// Mostra os favoritos assim que a página abre
document.addEventListener('DOMContentLoaded', atualizarListaFavoritos);

async function buscarFilmes(event) {
    if (event) event.preventDefault();

    const termo = document.getElementById('movie-input').value.trim();
    const grid = document.getElementById('movie-grid');

    if (!termo) {
        grid.innerHTML = '<p class="no-results">Digite um nome de filme para buscar.</p>';
        return;
    }

    try {
        const url = `http://localhost:3000/filmes?s=${encodeURIComponent(termo)}`;
        const response = await fetch(url);
        const filmes = await response.json();

        if (!Array.isArray(filmes) || filmes.length === 0) {
            grid.innerHTML = `<p class="no-results">Nenhum filme encontrado para "${termo}".</p>`;
            return;
        }

        grid.innerHTML = filmes.map(f => `
            <div class="movie-card">
                <img src="${f.poster}" alt="${f.titulo}">
                <div class="info">
                    <h3>${f.titulo}</h3>
                    <p><strong>Gênero:</strong> ${f.genero}</p>
                    <p class="synopsis">${f.sinopse}</p>
                    <button class="btn-add-fav" onclick="abrirModal('${f.titulo.replace(/'/g, "\\'")}')">
                        <i class="fa-solid fa-heart"></i> Favoritar
                    </button>
                </div>
            </div>
        `).join('');
    } catch (e) {
        grid.innerHTML = '<p class="no-results">Erro ao conectar com o servidor.</p>';
    }
}

// --- FUNÇÕES DO MODAL ---

function abrirModal(titulo, index = null) {
    filmeAtual = titulo;
    indexEditando = index; 
    
    document.getElementById('modal-title').innerText = index !== null ? `Editar: ${titulo}` : `Avaliar: ${titulo}`;
    
    
    if (index !== null) {
        document.getElementById('rating').value = favoritos[index].nota;
        document.getElementById('review').value = favoritos[index].resenha;
    } else {
        document.getElementById('rating').value = '';
        document.getElementById('review').value = '';
    }

    document.getElementById('modal').style.display = 'flex';
}

function fecharModal() {
    document.getElementById('modal').style.display = 'none';
    indexEditando = null;
}

function salvarNosFavoritos() {
    const nota = document.getElementById('rating').value;
    const resenha = document.getElementById('review').value;

    if (!nota) {
        alert("Por favor, introduz uma nota.");
        return;
    }

    const dadosFilme = {
        titulo: filmeAtual,
        nota: nota,
        resenha: resenha
    };

    if (indexEditando !== null) {
        
        favoritos[indexEditando] = dadosFilme;
    } else {
        
        favoritos.push(dadosFilme);
    }

    
    localStorage.setItem('meusFavoritos', JSON.stringify(favoritos));

    atualizarListaFavoritos();
    fecharModal();
}



function removerFavorito(index) {
    if (confirm("Tens a certeza que queres eliminar este favorito?")) {
        favoritos.splice(index, 1); // Remove 1 item na posição index
        localStorage.setItem('meusFavoritos', JSON.stringify(favoritos));
        atualizarListaFavoritos();
    }
}

function atualizarListaFavoritos() {
    const lista = document.getElementById('fav-list');
    
    if (favoritos.length === 0) {
        lista.innerHTML = '<p style="padding: 15px; color: gray;">Nenhum favorito.</p>';
        return;
    }

    
    lista.innerHTML = favoritos.map((f, index) => `
        <div class="fav-item" style="border-bottom: 1px solid #eee; padding: 10px; margin-bottom: 10px;">
            <h4 style="margin: 0;">${f.titulo}</h4>
            <p style="margin: 5px 0;">⭐ <strong>${f.nota}/10</strong></p>
            <p style="font-size: 13px; color: #666; font-style: italic;">"${f.resenha}"</p>
            <div style="display: flex; gap: 10px;">
                <button onclick="abrirModal('${f.titulo.replace(/'/g, "\\'")}', ${index})" 
                        style="background: #3498db; color: white; border: none; padding: 5px 10px; cursor: pointer; border-radius: 4px;">
                    Editar
                </button>
                <button onclick="removerFavorito(${index})" 
                        style="background: #e74c3c; color: white; border: none; padding: 5px 10px; cursor: pointer; border-radius: 4px;">
                    Excluir
                </button>
            </div>
        </div>
    `).join('');
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('active');
}


document.getElementById('search-btn').addEventListener('click', buscarFilmes);
document.getElementById('movie-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') buscarFilmes(e);
});