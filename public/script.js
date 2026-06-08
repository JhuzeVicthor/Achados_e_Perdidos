const API_URL = 'http://localhost:3000/api/itens';
let idItemEditando = null;
let idItemContato = null;
let uploadedImageSrc = null;
let editModeCard = null;


function toggleAuthMode() {
    const login = document.getElementById('form-login');
    const register = document.getElementById('form-register');
    login.style.display = login.style.display === 'none' ? 'block' : 'none';
    register.style.display = register.style.display === 'none' ? 'block' : 'none';
}

function showView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById(viewId).classList.add('active');
    document.getElementById('user-menu').style.display = viewId === 'view-auth' ? 'none' : 'flex';
}

async function login() { 
    showView('view-dashboard'); 
    await carregarItens(); // Faz o sistema esperar os itens chegarem
    switchTab('todos'); 
}
function logout() { showView('view-auth'); }
function simulateRegister() { alert('Cadastro realizado com sucesso!'); toggleAuthMode(); }

function switchTab(type) {
    document.querySelectorAll('.tab-link').forEach(btn => btn.classList.remove('active'));
    document.getElementById('tab-' + (type === 'todos' ? 'todos' : type === 'perdido' ? 'perdidos' : type === 'achado' ? 'encontrados' : 'meus')).classList.add('active');

    const allCards = document.querySelectorAll('.item-card');
    allCards.forEach(c => {
        if (type === 'todos') c.style.display = 'flex';
        else if (type === 'meus') c.style.display = c.classList.contains('item-owner-me') ? 'flex' : 'none';
        else c.style.display = c.classList.contains('item-type-' + type) ? 'flex' : 'none';
    });
}

// --- INTERAÇÕES DE CONTATO (CHAT) ---
function abrirContato(id, titulo) {
    idItemContato = id;
    document.getElementById('contato-item-nome').innerText = titulo;
    document.getElementById('msg-texto').value = '';
    document.getElementById('modal-contato').style.display = 'flex';
}

function fecharContato() { document.getElementById('modal-contato').style.display = 'none'; }

async function enviarMensagem() {
    const texto = document.getElementById('msg-texto').value;
    if(!texto) { alert('Digite uma mensagem primeiro.'); return; }

    try {
        const resposta = await fetch('http://localhost:3000/api/mensagens', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ itemId: idItemContato, texto: texto })
        });

        if (resposta.ok) {
            alert('Mensagem enviada com sucesso! O dono do item será notificado.');
            fecharContato();
        }
    } catch (erro) {
        alert('Erro ao enviar mensagem.');
    }
}

// --- FUNÇÕES DE EXCLUIR E EDITAR ---
async function excluirItem(id) {
    if (!confirm("Tem certeza que deseja excluir este registro permanentemente?")) return;
    
    try {
        const resposta = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        
        if (resposta.ok) {
            alert('Item excluído com sucesso!');
            await carregarItens(); // Recarrega a tela atualizada do servidor
        } else {
            alert(`Erro no servidor: Código ${resposta.status}`);
        }
    } catch (erro) {
        alert("Ops, erro de conexão ao tentar excluir: " + erro.message);
        console.error('Erro ao excluir:', erro);
    }
}

async function prepararEdicao(id) {
    try {
        // Busca os dados do item específico para preencher o formulário
        const resposta = await fetch(API_URL);
        const itens = await resposta.json();
        const item = itens.find(i => i.id === id);

        if (item) {
            idItemEditando = id; // Avisa o sistema que estamos no modo Edição
            
            // Preenche o formulário com os dados antigos
            document.getElementById('reg-tipo').value = item.tipo;
            document.getElementById('reg-titulo').value = item.titulo;
            document.getElementById('reg-desc').value = item.descricao;
            document.getElementById('reg-local').value = item.local;
            document.getElementById('reg-data').value = item.data;

            // Muda o título do formulário
            document.getElementById('form-main-title').innerText = "Editar Item Publicado";
            document.getElementById('btn-finalizar-registro').innerHTML = '<i class="fa-solid fa-save"></i> Salvar Alterações';
            
            goToStep(1);
            showView('view-register-item');
        }
    } catch (e) {
        console.error("Erro ao buscar item para edição:", e);
    }
}

// --- MARCAR COMO RESOLVIDO/DEVOLVIDO ---
async function marcarResolvido(id) {
    if (!confirm("Deseja marcar este item como resolvido (Devolvido/Recuperado)? Ele não receberá mais mensagens.")) return;
    
    try {
        // Aproveitamos a rota PUT que já criamos para atualizar apenas o status
        const resposta = await fetch(`${API_URL}/${id}`, { 
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ resolvido: true })
        });
        
        if (resposta.ok) {
            await carregarItens();
        }
    } catch (erro) {
        console.error('Erro ao resolver:', erro);
    }
}

function removeImage() {
    document.getElementById('upload-input').value = ""; document.getElementById('image-preview').style.display = 'none';
    uploadedImageSrc = null; document.getElementById('upload-icon').style.display = 'inline-block';
    document.getElementById('upload-text').style.display = 'block'; document.getElementById('btn-remove-image').style.display = 'none';
}

function goToStep(stepNumber) {
    document.querySelectorAll('.step-content').forEach(s => s.classList.remove('active'));
    for(let i=1; i<=3; i++) {
        let ind = document.getElementById('ind-'+i);
        if(i < stepNumber) { ind.classList.add('completed'); ind.classList.remove('active'); } 
        else if(i === stepNumber) { ind.classList.add('active'); ind.classList.remove('completed'); } 
        else { ind.classList.remove('active', 'completed'); }
    }
    document.getElementById('step-'+stepNumber).classList.add('active');
}

function iniciarCadastro() {
    editModeCard = null; 
    document.getElementById('form-main-title').innerText = "Registrar Novo Item";
    document.getElementById('btn-finalizar-registro').innerHTML = '<i class="fa-solid fa-check"></i> Publicar Item';
    document.getElementById('reg-tipo').value = 'perdido'; document.getElementById('reg-titulo').value = '';
    document.getElementById('reg-desc').value = ''; document.getElementById('reg-local').value = ''; document.getElementById('reg-data').value = '';
    removeImage(); goToStep(1); showView('view-register-item');
}

// 1. Função que busca os itens do servidor (GET)
async function carregarItens() {
    try {
        const resposta = await fetch(API_URL);
        const itens = await resposta.json();
        
        const container = document.getElementById('container-itens');
        
        // Limpa a tela antes de desenhar os itens atualizados
        if (container) {
            container.innerHTML = ''; 
            
            // Desenha cada item que veio do servidor
            itens.forEach(item => {
                renderizarItemNaTela(item);
            });
        }
    } catch (erro) {
        console.error('Erro ao buscar itens:', erro);
    }
}

// 2. Função auxiliar que cria o HTML do card e joga na tela
function renderizarItemNaTela(item) {
    let dataFormatada = 'Data não informada';
    if(item.data) { const p = item.data.split('-'); dataFormatada = `${p[2]}/${p[1]}/${p[0]}`; }
    
    // Regras de negócio
    const ehMeuItem = item.usuario_id === 1; // Verifica se fui eu que postei
    const estaResolvido = item.resolvido === true;
    
    let badgeClass = item.tipo === 'perdido' ? 'badge-perdido' : 'badge-achado';
    let badgeText = item.tipo === 'perdido' ? 'PERDIDO' : 'ENCONTRADO';
    if (estaResolvido) {
        badgeClass = 'badge-resolvido';
        badgeText = 'RESOLVIDO';
    }
    
    const iconClass = item.tipo === 'perdido' ? 'fa-solid fa-search' : 'fa-solid fa-box';

    // Se estiver resolvido, adiciona a classe CSS que deixa o card cinza/transparente
    const cardClass = estaResolvido ? 'resolvido' : '';
    
    const card = document.createElement('div');
    card.className = `item-card item-type-${item.tipo} ${ehMeuItem ? 'item-owner-me' : ''} ${cardClass}`;
    
    // Constrói os botões com base no dono
    let areaBotoes = '';
    
    if (ehMeuItem) {
        // Sou o dono: Posso Resolver, Editar e Excluir (Não posso entrar em contato comigo mesmo)
        areaBotoes = `
            <div class="item-actions" style="display: flex;">
                ${!estaResolvido ? `<button class="btn btn-success" style="flex: 1.5; font-size: 0.8rem;" onclick="marcarResolvido(${item.id})"><i class="fa-solid fa-check-double"></i> Devolvido</button>` : ''}
                <button class="btn btn-outline" style="flex: 1;" onclick="prepararEdicao(${item.id})"><i class="fa-solid fa-pen"></i></button>
                <button class="btn btn-danger-outline" style="flex: 1;" onclick="excluirItem(${item.id})"><i class="fa-solid fa-trash"></i></button>
            </div>
        `;
    } else {
        // Não sou o dono: Posso apenas entrar em contato (se não estiver resolvido)
        if (!estaResolvido) {
            areaBotoes = `
                <div class="item-public-actions" style="margin-top: 1rem; border-top: 1px dashed var(--border); padding-top: 1rem;">
                    <button class="btn btn-primary" style="width: 100%;" onclick="abrirContato(${item.id}, '${item.titulo}')">
                        <i class="fa-solid fa-comment-dots"></i> Entrar em Contato
                    </button>
                </div>
            `;
        } else {
            // Item de outro usuário já resolvido não tem botões
            areaBotoes = `<div style="margin-top: 1rem; color: var(--success); font-weight: bold; text-align: center;"><i class="fa-solid fa-hands-clapping"></i> Item recuperado!</div>`;
        }
    }

    // Se o item tiver imagem, coloca como plano de fundo. Se não tiver, não faz nada.
    const estiloFundo = item.imagem ? `style="background-image: url('${item.imagem}');"` : '';
    // Se tiver imagem, esconde o ícone gigante do meio. Se não tiver, mostra o ícone.
    const iconeDoMeio = item.imagem ? '' : `<i class="${iconClass}"></i>`;
    card.innerHTML = `
        <div class="item-image" ${estiloFundo}>
            ${iconeDoMeio}
            <span class="badge ${badgeClass}">${badgeText}</span>
        </div>
        <div class="item-content">
            <h3 class="item-title">${item.titulo}</h3>
            <p class="item-desc">${item.descricao}</p>
            <div class="item-meta"><i class="fa-solid fa-calendar-day"></i> ${dataFormatada}</div>
            <div class="item-meta"><i class="fa-solid fa-location-dot"></i> ${item.local}</div>
            ${!ehMeuItem ? areaBotoes : ''}
        </div>
        ${ehMeuItem ? areaBotoes : ''}
    `;
    
    document.getElementById('container-itens').insertBefore(card, document.getElementById('container-itens').firstChild);
}

async function finishRegistration() {
    // 1. Coleta os dados digitados
    const novoItem = {
        usuario_id: 1, // Nosso usuário logado falso
        resolvido: false, // Começa sempre como não resolvido
        tipo: document.getElementById('reg-tipo').value,
        titulo: document.getElementById('reg-titulo').value || 'Item Sem Título',
        descricao: document.getElementById('reg-desc').value || 'Sem descrição.',
        local: document.getElementById('reg-local').value || 'Não informado',
        data: document.getElementById('reg-data').value
    };

    // Pega o botão para dar feedback visual de carregamento
    const btnSalvar = document.getElementById('btn-finalizar-registro');

    // Substitua APENAS o bloco try/catch dentro do seu finishRegistration atual por este:

    try {
        btnSalvar.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Salvando...';
        btnSalvar.disabled = true;

        // Se idItemEditando tiver um número, usamos PUT e a URL com o ID. Se for nulo, POST normal.
        const metodo = idItemEditando ? 'PUT' : 'POST';
        const urlFinal = idItemEditando ? `${API_URL}/${idItemEditando}` : API_URL;

        const resposta = await fetch(urlFinal, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(novoItem)
        });

        btnSalvar.disabled = false;

        if (resposta.ok) {
            alert(idItemEditando ? 'Item editado com sucesso!' : 'Item publicado com sucesso!');
            idItemEditando = null; // Reseta o estado
            showView('view-dashboard');
            await carregarItens(); 
            switchTab('todos'); 
        } else {
            alert('Erro no servidor ao tentar salvar o item.');
        }

    } catch (erro) {
        alert("Ops, o erro real é: " + erro.message);
        btnSalvar.disabled = false;
    }
}